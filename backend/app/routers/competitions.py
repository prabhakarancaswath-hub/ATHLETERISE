from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import get_current_user, get_optional_user, require_roles

router = APIRouter(prefix="/competitions", tags=["competitions"])

VALID_LEVELS = (
    "village",
    "school",
    "college",
    "taluk",
    "district",
    "regional",
    "state",
    "national",
    "international",
)


class CompetitionCreateRequest(BaseModel):
    name: str = Field(..., min_length=3, max_length=180)
    sport_slug: str
    level: str
    district: str
    taluk: Optional[str] = ""
    venue: str
    event_date: str
    registration_deadline: str
    eligibility: Optional[str] = "Open"
    age_category: str = "Open"
    gender_category: str = "Open"
    fee_amount: float = Field(default=0, ge=0)
    fee_notes: Optional[str] = ""
    contact_info: Optional[str] = ""
    description: Optional[str] = ""


class RegisterCompRequest(BaseModel):
    category: Optional[str] = ""
    notes: Optional[str] = ""


@router.get("")
def list_competitions(
    sport: Optional[str] = Query(default=None),
    level: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    free_only: bool = Query(default=False),
    q: Optional[str] = Query(default=None),
    user: Optional[dict] = Depends(get_optional_user),
):
    sql = """
        SELECT c.*,
               (SELECT COUNT(*) FROM competition_registrations cr WHERE cr.competition_id = c.id) AS registration_count
        FROM competitions c
        WHERE 1=1
    """
    params: list = []
    if sport and sport != "all":
        sql += " AND c.sport_slug = ?"
        params.append(sport)
    if level and level != "all":
        sql += " AND c.level = ?"
        params.append(level)
    if district and district != "all":
        sql += " AND c.district = ?"
        params.append(district)
    if free_only:
        sql += " AND c.fee_amount = 0"
    if q:
        like = f"%{q.lower()}%"
        sql += " AND (LOWER(c.name) LIKE ? OR LOWER(c.venue) LIKE ? OR LOWER(c.district) LIKE ?)"
        params.extend([like, like, like])
    sql += " ORDER BY c.event_date ASC"

    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
        my_regs = {}
        if user:
            for reg in conn.execute(
                "SELECT competition_id, status FROM competition_registrations WHERE athlete_id = ?",
                (user["id"],),
            ).fetchall():
                my_regs[reg["competition_id"]] = reg["status"]

        items = []
        for r in rows:
            d = dict(r)
            d["is_demo"] = bool(d["is_demo"])
            d["my_registration_status"] = my_regs.get(d["id"])
            items.append(d)
        return {"competitions": items}


@router.get("/my-registrations")
def get_my_registrations(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT cr.*, c.name AS competition_name, c.sport_slug, c.level, c.district,
                   c.venue, c.event_date, c.registration_deadline, c.fee_amount, c.is_demo
            FROM competition_registrations cr
            JOIN competitions c ON c.id = cr.competition_id
            WHERE cr.athlete_id = ?
            ORDER BY cr.registered_at DESC
            """,
            (user["id"],),
        ).fetchall()
        return {"registrations": [dict(r) for r in rows]}


@router.post("", status_code=201)
def create_competition(
    payload: CompetitionCreateRequest,
    user: dict = Depends(require_roles("organizer", "admin")),
):
    if payload.level not in VALID_LEVELS:
        raise HTTPException(status_code=400, detail="Invalid competition level.")
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO competitions (
                organizer_id, name, sport_slug, level, state, district, taluk, venue,
                event_date, registration_deadline, eligibility, age_category, gender_category,
                fee_amount, fee_notes, contact_info, description, status, is_demo
            ) VALUES (?, ?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming', 0)
            """,
            (
                user["id"], payload.name.strip(), payload.sport_slug, payload.level,
                payload.district, payload.taluk, payload.venue, payload.event_date,
                payload.registration_deadline, payload.eligibility, payload.age_category,
                payload.gender_category, payload.fee_amount, payload.fee_notes,
                payload.contact_info or user["email"], payload.description,
            ),
        )
        return {"status": "ok", "id": cur.lastrowid}


@router.post("/{comp_id}/register", status_code=201)
def register_for_competition(
    comp_id: int,
    payload: RegisterCompRequest,
    user: dict = Depends(get_current_user),
):
    with get_db() as conn:
        comp = conn.execute("SELECT id, name FROM competitions WHERE id = ?", (comp_id,)).fetchone()
        if not comp:
            raise HTTPException(status_code=404, detail="Competition not found.")
        conn.execute(
            """
            INSERT INTO competition_registrations (competition_id, athlete_id, status, category, notes)
            VALUES (?, ?, 'applied', ?, ?)
            ON CONFLICT(competition_id, athlete_id) DO UPDATE SET
                category = excluded.category, notes = excluded.notes, updated_at = datetime('now')
            """,
            (comp_id, user["id"], payload.category or "Open", payload.notes or ""),
        )
        return {"status": "ok", "registration_status": "applied", "competition": comp["name"]}


@router.get("/{comp_id}/registrations")
def get_competition_registrations(
    comp_id: int,
    user: dict = Depends(require_roles("organizer", "admin")),
):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT cr.*, u.full_name AS athlete_name, u.email, ap.district, ap.age, ap.gender, ap.is_rural
            FROM competition_registrations cr
            JOIN users u ON u.id = cr.athlete_id
            LEFT JOIN athlete_profiles ap ON ap.user_id = u.id
            WHERE cr.competition_id = ?
            ORDER BY cr.registered_at DESC
            """,
            (comp_id,),
        ).fetchall()
        return {"registrations": [dict(r) for r in rows]}


@router.post("/registrations/{reg_id}/status")
def update_registration_status(
    reg_id: int,
    status: str = Query(..., pattern="^(approved|waitlisted|rejected)$"),
    user: dict = Depends(require_roles("organizer", "admin")),
):
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE competition_registrations SET status = ?, updated_at = datetime('now') WHERE id = ?",
            (status, reg_id),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Registration not found.")
        return {"status": "ok", "registration_status": status}
