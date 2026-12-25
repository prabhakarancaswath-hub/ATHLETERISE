import secrets
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel

from ..config import MAX_UPLOAD_BYTES, UPLOAD_DIR
from ..database import get_db, jload
from ..security import get_current_user

router = APIRouter(tags=["meta"])

ALLOWED_IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CERT_EXT = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}


@router.get("/locations/tamil-nadu")
def get_tn_locations(district: Optional[str] = Query(default=None)):
    with get_db() as conn:
        if district:
            rows = conn.execute(
                "SELECT taluk, lat, lng, region FROM districts_taluks WHERE district = ? ORDER BY taluk",
                (district,),
            ).fetchall()
            return {"state": "Tamil Nadu", "district": district, "taluks": [dict(r) for r in rows]}
        rows = conn.execute(
            "SELECT district, taluk, lat, lng, region FROM districts_taluks ORDER BY district, taluk"
        ).fetchall()
        grouped: dict[str, dict] = {}
        for r in rows:
            d = r["district"]
            if d not in grouped:
                grouped[d] = {
                    "district": d,
                    "lat": r["lat"],
                    "lng": r["lng"],
                    "region": r["region"],
                    "taluks": [],
                }
            grouped[d]["taluks"].append(r["taluk"])
        return {
            "state": "Tamil Nadu",
            "district_count": len(grouped),
            "districts": list(grouped.values()),
        }


@router.get("/sports")
def list_sports(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    olympic_only: bool = Query(default=False),
):
    sql = "SELECT * FROM sports WHERE 1=1"
    params: list = []
    if category and category.lower() != "all":
        sql += " AND category = ?"
        params.append(category)
    if olympic_only:
        sql += " AND olympic_status LIKE '%Olympic%'"
    if q:
        sql += " AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(disciplines) LIKE ?)"
        like = f"%{q.lower()}%"
        params.extend([like, like, like])
    sql += " ORDER BY name"

    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
        cats = [r["category"] for r in conn.execute("SELECT DISTINCT category FROM sports ORDER BY category").fetchall()]
        items = []
        for r in rows:
            item = dict(r)
            item["higher_is_better"] = bool(item["higher_is_better"])
            item["disciplines"] = jload(item["disciplines"], [])
            item["equipment_needed"] = jload(item["equipment_needed"], [])
            items.append(item)
        return {"sports": items, "categories": cats}


@router.get("/sports/{slug}/opportunities")
def get_sport_opportunities(slug: str):
    with get_db() as conn:
        sport = conn.execute("SELECT * FROM sports WHERE slug = ?", (slug,)).fetchone()
        if not sport:
            raise HTTPException(status_code=404, detail="Sport not found")
        s_dict = dict(sport)
        s_dict["higher_is_better"] = bool(s_dict["higher_is_better"])
        s_dict["disciplines"] = jload(s_dict["disciplines"], [])
        s_dict["equipment_needed"] = jload(s_dict["equipment_needed"], [])

        facs = conn.execute(
            "SELECT id, name, facility_type, district, taluk, price_tier, is_free, is_govt_supported, is_demo FROM facilities WHERE sports LIKE ? ORDER BY is_free DESC, is_govt_supported DESC LIMIT 6",
            (f'%"{slug}"%',),
        ).fetchall()
        comps = conn.execute(
            "SELECT id, name, level, district, event_date, registration_deadline, fee_amount, is_demo FROM competitions WHERE sport_slug = ? AND status = 'upcoming' ORDER BY event_date ASC LIMIT 6",
            (slug,),
        ).fetchall()
        coaches = conn.execute(
            """
            SELECT u.id, u.full_name, u.avatar_url, u.is_verified, ap.district, ap.specialization, ap.primary_sport
            FROM users u
            LEFT JOIN athlete_profiles ap ON ap.user_id = u.id
            WHERE u.role IN ('coach', 'academy') AND (ap.preferred_sports LIKE ? OR ap.primary_sport = ?)
            LIMIT 6
            """,
            (f'%"{slug}"%', slug),
        ).fetchall()
        return {
            "sport": s_dict,
            "facilities": [dict(f) for f in facs],
            "competitions": [dict(c) for c in comps],
            "coaches": [dict(c) for c in coaches],
        }


@router.get("/coaches")
def list_coaches(district: Optional[str] = None, sport: Optional[str] = None):
    sql = """
        SELECT u.id, u.full_name, u.role, u.avatar_url, u.is_verified,
               ap.district, ap.taluk, ap.preferred_sports, ap.primary_sport, ap.bio, ap.specialization
        FROM users u
        LEFT JOIN athlete_profiles ap ON ap.user_id = u.id
        WHERE u.role IN ('coach', 'academy')
    """
    params: list = []
    if district:
        sql += " AND ap.district = ?"
        params.append(district)
    if sport:
        sql += " AND (ap.preferred_sports LIKE ? OR ap.primary_sport = ?)"
        params.extend([f'%"{sport}"%', sport])
    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
        items = []
        for r in rows:
            d = dict(r)
            d["preferred_sports"] = jload(d.get("preferred_sports"), [])
            items.append(d)
        return {"coaches": items}


class ConnectCoachRequest(BaseModel):
    coach_id: int
    sport_slug: Optional[str] = "athletics"
    message: Optional[str] = ""


@router.post("/coaches/connect")
def connect_coach(payload: ConnectCoachRequest, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        coach = conn.execute("SELECT id, role, full_name FROM users WHERE id = ?", (payload.coach_id,)).fetchone()
        if not coach or coach["role"] not in ("coach", "academy"):
            raise HTTPException(status_code=404, detail="Coach or academy not found.")
        if coach["role"] == "coach":
            conn.execute(
                """
                INSERT INTO coach_connections (athlete_id, coach_id, sport_slug, status, message)
                VALUES (?, ?, ?, 'pending', ?)
                ON CONFLICT(athlete_id, coach_id) DO UPDATE SET message = excluded.message, status = 'pending'
                """,
                (user["id"], payload.coach_id, payload.sport_slug, payload.message or ""),
            )
        else:
            conn.execute(
                """
                INSERT INTO academy_memberships (athlete_id, academy_id, sport_slug, status)
                VALUES (?, ?, ?, 'pending')
                ON CONFLICT(athlete_id, academy_id) DO UPDATE SET status = 'pending'
                """,
                (user["id"], payload.coach_id, payload.sport_slug),
            )
        return {"status": "ok", "message": f"Connection request sent to {coach['full_name']}."}


@router.get("/coaches/requests")
def get_coach_requests(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        if user["role"] == "coach":
            rows = conn.execute(
                """
                SELECT cc.*, u.full_name AS athlete_name, u.email AS athlete_email, ap.district, ap.primary_sport, ap.is_rural
                FROM coach_connections cc
                JOIN users u ON u.id = cc.athlete_id
                LEFT JOIN athlete_profiles ap ON ap.user_id = u.id
                WHERE cc.coach_id = ?
                ORDER BY cc.created_at DESC
                """,
                (user["id"],),
            ).fetchall()
            return {"requests": [dict(r) for r in rows]}
        if user["role"] == "academy":
            rows = conn.execute(
                """
                SELECT am.*, u.full_name AS athlete_name, u.email AS athlete_email, ap.district, ap.primary_sport, ap.is_rural
                FROM academy_memberships am
                JOIN users u ON u.id = am.athlete_id
                LEFT JOIN athlete_profiles ap ON ap.user_id = u.id
                WHERE am.academy_id = ?
                ORDER BY am.joined_at DESC
                """,
                (user["id"],),
            ).fetchall()
            return {"requests": [dict(r) for r in rows]}
        rows = conn.execute(
            """
            SELECT cc.*, u.full_name AS coach_name, ap.district, ap.specialization
            FROM coach_connections cc
            JOIN users u ON u.id = cc.coach_id
            LEFT JOIN athlete_profiles ap ON ap.user_id = u.id
            WHERE cc.athlete_id = ?
            ORDER BY cc.created_at DESC
            """,
            (user["id"],),
        ).fetchall()
        return {"requests": [dict(r) for r in rows]}


@router.post("/coaches/requests/{request_id}/decision")
def decide_coach_request(request_id: int, decision: str = Query(..., pattern="^(accepted|declined)$"), user: dict = Depends(get_current_user)):
    with get_db() as conn:
        if user["role"] == "coach":
            cur = conn.execute(
                "UPDATE coach_connections SET status = ? WHERE id = ? AND coach_id = ?",
                (decision, request_id, user["id"]),
            )
        elif user["role"] == "academy":
            status_val = "active" if decision == "accepted" else "declined"
            cur = conn.execute(
                "UPDATE academy_memberships SET status = ? WHERE id = ? AND academy_id = ?",
                (status_val, request_id, user["id"]),
            )
        else:
            raise HTTPException(status_code=403, detail="Only coaches or academies can respond to mentorship requests.")
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Request not found.")
        return {"status": "ok", "decision": decision}


@router.post("/uploads")
async def upload_file(
    category: str = Form("avatars"),
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    if category not in ("avatars", "certificates", "facilities"):
        raise HTTPException(status_code=400, detail="Invalid upload category.")
    original_name = file.filename or "upload"
    ext = Path(original_name).suffix.lower()
    allowed = ALLOWED_CERT_EXT if category == "certificates" else ALLOWED_IMAGE_EXT
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Allowed: {', '.join(sorted(allowed))}")

    data = await file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail=f"File exceeds max size of {MAX_UPLOAD_BYTES // (1024*1024)} MB.")

    safe_name = f"{user['id']}_{secrets.token_hex(8)}{ext}"
    dest = UPLOAD_DIR / category / safe_name
    dest.write_bytes(data)
    url = f"/uploads/{category}/{safe_name}"

    if category == "avatars":
        with get_db() as conn:
            conn.execute("UPDATE users SET avatar_url = ? WHERE id = ?", (url, user["id"]))

    return {"url": url, "filename": safe_name}
