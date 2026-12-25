from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import get_db, jdump, jload
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/profile", tags=["profile"])


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    age: Optional[int] = Field(default=None, ge=5, le=100)
    dob: Optional[str] = None
    gender: Optional[str] = None
    state: Optional[str] = "Tamil Nadu"
    district: Optional[str] = None
    taluk: Optional[str] = None
    village: Optional[str] = None
    is_rural: Optional[bool] = None
    economic_category: Optional[str] = None
    preferred_sports: Optional[list[str]] = None
    primary_sport: Optional[str] = None
    training_level: Optional[str] = None
    bio: Optional[str] = None
    school_or_club: Optional[str] = None
    height_cm: Optional[float] = Field(default=None, ge=50, le=260)
    weight_kg: Optional[float] = Field(default=None, ge=15, le=250)
    specialization: Optional[str] = None


class AchievementCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    sport_slug: Optional[str] = "athletics"
    event_name: Optional[str] = ""
    level: str = "district"
    date_achieved: Optional[str] = ""
    medal: Optional[str] = ""
    issuer: Optional[str] = ""
    certificate_url: Optional[str] = None


def _build_portfolio(conn, user_id: int) -> dict:
    user_row = conn.execute(
        "SELECT id, email, full_name, role, avatar_url, phone, is_verified, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    if not user_row:
        raise HTTPException(status_code=404, detail="Athlete not found.")
    user = dict(user_row)
    prof_row = conn.execute("SELECT * FROM athlete_profiles WHERE user_id = ?", (user_id,)).fetchone()
    profile = dict(prof_row) if prof_row else {}
    if profile:
        profile["preferred_sports"] = jload(profile.get("preferred_sports"), [])
        profile["is_rural"] = bool(profile.get("is_rural"))

    achievements = [
        dict(r)
        for r in conn.execute(
            "SELECT * FROM achievements WHERE athlete_id = ? ORDER BY created_at DESC", (user_id,)
        ).fetchall()
    ]
    results = [
        dict(r)
        for r in conn.execute(
            "SELECT * FROM competition_results WHERE athlete_id = ? ORDER BY verification_status = 'verified' DESC, recorded_at DESC",
            (user_id,),
        ).fetchall()
    ]
    sessions = [
        dict(r)
        for r in conn.execute(
            "SELECT * FROM training_sessions WHERE athlete_id = ? ORDER BY completed_date DESC LIMIT 20",
            (user_id,),
        ).fetchall()
    ]
    registrations = [
        dict(r)
        for r in conn.execute(
            """
            SELECT cr.*, c.name AS competition_name, c.sport_slug, c.level, c.district, c.event_date, c.is_demo
            FROM competition_registrations cr
            JOIN competitions c ON c.id = cr.competition_id
            WHERE cr.athlete_id = ?
            ORDER BY cr.registered_at DESC
            """,
            (user_id,),
        ).fetchall()
    ]
    total_minutes = conn.execute(
        "SELECT COALESCE(SUM(duration_minutes), 0) AS total FROM training_sessions WHERE athlete_id = ? AND status = 'completed'",
        (user_id,),
    ).fetchone()["total"]
    return {
        "user": user,
        "profile": profile,
        "achievements": achievements,
        "results": results,
        "training_sessions": sessions,
        "registrations": registrations,
        "stats": {
            "total_training_minutes": total_minutes,
            "completed_sessions": len([s for s in sessions if s["status"] == "completed"]),
            "verified_achievements": len([a for a in achievements if a["verification_status"] == "verified"]),
            "verified_results": len([r for r in results if r["verification_status"] == "verified"]),
            "competitions_entered": len(registrations),
        },
    }


@router.get("/me")
def get_my_portfolio(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        return _build_portfolio(conn, user["id"])


@router.put("/me")
def update_my_profile(payload: ProfileUpdateRequest, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        if payload.full_name:
            conn.execute("UPDATE users SET full_name = ? WHERE id = ?", (payload.full_name.strip(), user["id"]))
        if payload.phone is not None:
            conn.execute("UPDATE users SET phone = ? WHERE id = ?", (payload.phone.strip(), user["id"]))

        existing = conn.execute("SELECT * FROM athlete_profiles WHERE user_id = ?", (user["id"],)).fetchone()
        if not existing:
            conn.execute(
                "INSERT INTO athlete_profiles (user_id, state, preferred_sports, primary_sport, training_level, share_slug) VALUES (?, 'Tamil Nadu', '[]', 'athletics', 'beginner', ?)",
                (user["id"], f"athlete-{user['id']}"),
            )

        updates = []
        params = []
        fields = {
            "age": payload.age,
            "dob": payload.dob,
            "gender": payload.gender,
            "state": payload.state,
            "district": payload.district,
            "taluk": payload.taluk,
            "village": payload.village,
            "economic_category": payload.economic_category,
            "primary_sport": payload.primary_sport,
            "training_level": payload.training_level,
            "bio": payload.bio,
            "school_or_club": payload.school_or_club,
            "height_cm": payload.height_cm,
            "weight_kg": payload.weight_kg,
            "specialization": payload.specialization,
        }
        for col, val in fields.items():
            if val is not None:
                updates.append(f"{col} = ?")
                params.append(val)
        if payload.is_rural is not None:
            updates.append("is_rural = ?")
            params.append(1 if payload.is_rural else 0)
        if payload.preferred_sports is not None:
            updates.append("preferred_sports = ?")
            params.append(jdump(payload.preferred_sports))
        if updates:
            updates.append("updated_at = datetime('now')")
            params.append(user["id"])
            conn.execute(f"UPDATE athlete_profiles SET {', '.join(updates)} WHERE user_id = ?", params)

        return _build_portfolio(conn, user["id"])


@router.get("/public/{slug}")
def get_public_profile(slug: str):
    with get_db() as conn:
        row = conn.execute("SELECT user_id FROM athlete_profiles WHERE share_slug = ?", (slug,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Shared sports profile not found.")
        portfolio = _build_portfolio(conn, row["user_id"])
        # Remove private contact info from public view
        portfolio["user"].pop("email", None)
        portfolio["user"].pop("phone", None)
        return portfolio


@router.post("/achievements", status_code=201)
def add_achievement(payload: AchievementCreateRequest, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO achievements (athlete_id, title, sport_slug, event_name, level, date_achieved, medal, issuer, certificate_url, verification_status, is_demo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)
            """,
            (
                user["id"],
                payload.title.strip(),
                payload.sport_slug,
                payload.event_name,
                payload.level,
                payload.date_achieved,
                payload.medal,
                payload.issuer,
                payload.certificate_url,
            ),
        )
        row = conn.execute("SELECT * FROM achievements WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"achievement": dict(row)}


@router.post("/achievements/{ach_id}/verify")
def verify_achievement(
    ach_id: int,
    status: str = "verified",
    verifier: dict = Depends(require_roles("organizer", "admin")),
):
    if status not in ("verified", "rejected", "pending"):
        raise HTTPException(status_code=400, detail="Invalid verification status.")
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE achievements SET verification_status = ?, verified_by = ? WHERE id = ?",
            (status, verifier["id"], ach_id),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Achievement not found.")
        return {"status": "ok", "verification_status": status}
