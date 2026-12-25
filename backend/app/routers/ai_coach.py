from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..ai_engine import generate_chatbot_reply, generate_training_plan_ai
from ..config import GEMINI_API_KEY, GEMINI_MODEL
from ..database import get_db, jdump, jload
from ..security import get_current_user

router = APIRouter(prefix="/ai", tags=["ai"])


class TrainingPlanRequest(BaseModel):
    sport_slug: str = "athletics"
    experience_level: str = "beginner"
    weekly_days: int = Field(default=4, ge=3, le=6)
    age: Optional[int] = Field(default=None, ge=5, le=100)
    available_equipment: str = "Minimal / bodyweight"
    goal: str = "Improve speed, stamina, and competition readiness"


class LogSessionRequest(BaseModel):
    plan_id: Optional[int] = None
    sport_slug: str = "athletics"
    drill_name: str = Field(..., min_length=2, max_length=160)
    duration_minutes: int = Field(default=30, ge=5, le=300)
    completed_date: Optional[str] = None
    rpe: int = Field(default=6, ge=1, le=10)
    notes: Optional[str] = ""
    status: str = "completed"


class VideoAnalysisSaveRequest(BaseModel):
    exercise_type: str
    rep_count: int = Field(default=0, ge=0)
    consistency_score: float = Field(default=0, ge=0, le=100)
    avg_angle_min: Optional[float] = None
    avg_angle_max: Optional[float] = None
    posture_feedback: list[str] = []
    technique_tips: list[str] = []
    source_type: str = "camera"
    duration_seconds: float = 0


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    language: str = "en"
    session_id: str = "default"


@router.get("/status")
def get_ai_status():
    return {
        "gemini_configured": bool(GEMINI_API_KEY),
        "mode": f"gemini:{GEMINI_MODEL}" if GEMINI_API_KEY else "smart_local_engine",
        "supported_languages": [
            {"code": "en", "label": "English"},
            {"code": "ta", "label": "தமிழ் (Tamil)"},
            {"code": "hi", "label": "हिन्दी (Hindi)"},
        ],
    }


@router.post("/training-plans")
async def create_training_plan(payload: TrainingPlanRequest, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        prof = conn.execute("SELECT age FROM athlete_profiles WHERE user_id = ?", (user["id"],)).fetchone()
        age = payload.age if payload.age is not None else (prof["age"] if prof else None)

    plan_data = await generate_training_plan_ai(
        sport_slug=payload.sport_slug,
        experience_level=payload.experience_level,
        weekly_days=payload.weekly_days,
        age=age,
        available_equipment=payload.available_equipment,
        goal=payload.goal,
    )
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO training_plans (
                athlete_id, sport_slug, experience_level, weekly_days,
                available_equipment, goal, title, schedule_json, safety_notes, generated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["id"],
                payload.sport_slug,
                payload.experience_level,
                payload.weekly_days,
                payload.available_equipment,
                plan_data["goal"],
                plan_data["title"],
                jdump(plan_data["schedule"]),
                plan_data["safety_notes"],
                plan_data["generated_by"],
            ),
        )
        return {
            "id": cur.lastrowid,
            "sport_slug": payload.sport_slug,
            "experience_level": payload.experience_level,
            "weekly_days": payload.weekly_days,
            **plan_data,
        }


@router.get("/training-plans")
def list_training_plans(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM training_plans WHERE athlete_id = ? ORDER BY created_at DESC LIMIT 10",
            (user["id"],),
        ).fetchall()
        plans = []
        for r in rows:
            item = dict(r)
            item["schedule"] = jload(item.pop("schedule_json"), [])
            plans.append(item)
        return {"plans": plans}


@router.post("/sessions", status_code=201)
def log_training_session(payload: LogSessionRequest, user: dict = Depends(get_current_user)):
    if payload.status not in ("planned", "completed", "skipped"):
        raise HTTPException(status_code=400, detail="Invalid status.")
    comp_date = payload.completed_date or date.today().isoformat()
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO training_sessions (athlete_id, plan_id, sport_slug, drill_name, duration_minutes, completed_date, rpe, notes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["id"], payload.plan_id, payload.sport_slug, payload.drill_name.strip(),
                payload.duration_minutes, comp_date, payload.rpe, payload.notes or "", payload.status,
            ),
        )
        row = conn.execute("SELECT * FROM training_sessions WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"session": dict(row)}


@router.get("/sessions")
def list_training_sessions(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM training_sessions WHERE athlete_id = ? ORDER BY completed_date DESC, id DESC LIMIT 40",
            (user["id"],),
        ).fetchall()
        total_min = sum(r["duration_minutes"] for r in rows if r["status"] == "completed")
        avg_rpe = round(
            sum(r["rpe"] or 0 for r in rows if r["status"] == "completed")
            / max(1, len([r for r in rows if r["status"] == "completed"])),
            1,
        )
        return {
            "sessions": [dict(r) for r in rows],
            "summary": {
                "completed_count": len([r for r in rows if r["status"] == "completed"]),
                "total_minutes": total_min,
                "avg_rpe": avg_rpe,
            },
        }


@router.post("/video-analysis", status_code=201)
def save_video_analysis(payload: VideoAnalysisSaveRequest, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO video_analyses (
                athlete_id, exercise_type, rep_count, consistency_score,
                avg_angle_min, avg_angle_max, posture_feedback, technique_tips,
                source_type, duration_seconds
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["id"], payload.exercise_type, payload.rep_count, payload.consistency_score,
                payload.avg_angle_min, payload.avg_angle_max, jdump(payload.posture_feedback),
                jdump(payload.technique_tips), payload.source_type, payload.duration_seconds,
            ),
        )
        return {"status": "ok", "id": cur.lastrowid}


@router.get("/video-analysis")
def list_video_analyses(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM video_analyses WHERE athlete_id = ? ORDER BY created_at DESC LIMIT 20",
            (user["id"],),
        ).fetchall()
        items = []
        for r in rows:
            d = dict(r)
            d["posture_feedback"] = jload(d["posture_feedback"], [])
            d["technique_tips"] = jload(d["technique_tips"], [])
            items.append(d)
        return {"analyses": items}


@router.get("/chat/history")
def get_chat_history(session_id: str = "default", user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, role, content, language, ai_mode, created_at FROM chat_messages WHERE user_id = ? AND session_id = ? ORDER BY id ASC LIMIT 50",
            (user["id"], session_id),
        ).fetchall()
        return {"messages": [dict(r) for r in rows]}


@router.post("/chat")
async def chat_with_coach(payload: ChatRequest, user: dict = Depends(get_current_user)):
    lang = payload.language if payload.language in ("en", "ta", "hi") else "en"
    with get_db() as conn:
        prof = conn.execute(
            "SELECT district, primary_sport, training_level FROM athlete_profiles WHERE user_id = ?",
            (user["id"],),
        ).fetchone()
        district = prof["district"] if prof and prof["district"] else "Madurai"
        primary_sport = prof["primary_sport"] if prof and prof["primary_sport"] else "athletics"
        training_level = prof["training_level"] if prof and prof["training_level"] else "beginner"

        fac_rows = conn.execute(
            "SELECT name, district, is_free FROM facilities WHERE district = ? OR is_free = 1 ORDER BY (district = ?) DESC, is_free DESC LIMIT 3",
            (district, district),
        ).fetchall()
        comp_rows = conn.execute(
            "SELECT name, level, district, event_date FROM competitions WHERE status = 'upcoming' ORDER BY event_date ASC LIMIT 3"
        ).fetchall()
        sch_rows = conn.execute(
            "SELECT title, source_url FROM scholarships ORDER BY rural_priority DESC LIMIT 3"
        ).fetchall()
        hist_rows = conn.execute(
            "SELECT role, content FROM chat_messages WHERE user_id = ? AND session_id = ? ORDER BY id DESC LIMIT 6",
            (user["id"], payload.session_id),
        ).fetchall()
        history = [dict(h) for h in reversed(hist_rows)]

        context = {
            "district": district,
            "primary_sport": primary_sport,
            "training_level": training_level,
            "facilities_summary": "\n".join(
                [f"• {f['name']} ({f['district']}) — {'Free' if f['is_free'] else 'Low-cost'}" for f in fac_rows]
            ),
            "competitions_summary": "\n".join(
                [f"• {c['name']} ({c['level'].title()}, {c['district']}, {c['event_date']})" for c in comp_rows]
            ),
            "scholarships_summary": "\n".join(
                [f"• {s['title']} ({s['source_url']})" for s in sch_rows]
            ),
        }

        conn.execute(
            "INSERT INTO chat_messages (user_id, session_id, role, content, language, ai_mode) VALUES (?, ?, 'user', ?, ?, 'user')",
            (user["id"], payload.session_id, payload.message.strip(), lang),
        )

    reply, ai_mode = await generate_chatbot_reply(payload.message.strip(), lang, context, history)

    with get_db() as conn:
        conn.execute(
            "INSERT INTO chat_messages (user_id, session_id, role, content, language, ai_mode) VALUES (?, ?, 'assistant', ?, ?, ?)",
            (user["id"], payload.session_id, reply, lang, ai_mode),
        )
    return {"reply": reply, "language": lang, "ai_mode": ai_mode}
