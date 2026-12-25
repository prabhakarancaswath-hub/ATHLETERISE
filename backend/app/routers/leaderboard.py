from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])

LEVEL_ORDER = {
    "village": 1,
    "school": 1,
    "college": 2,
    "taluk": 2,
    "district": 3,
    "regional": 4,
    "state": 5,
    "national": 6,
    "international": 7,
}

RECORD_TIERS = (
    "personal_best",
    "local_record",
    "district_record",
    "state_record",
    "national_record",
    "world_record",
    "olympic_record",
)


class SubmitResultRequest(BaseModel):
    competition_id: Optional[int] = None
    sport_slug: str
    event_discipline: str
    score_value: float
    score_display: Optional[str] = None
    unit: Optional[str] = None
    level: str = "village"
    district: Optional[str] = "Madurai"
    taluk: Optional[str] = ""
    village: Optional[str] = ""
    gender_category: str = "Open"
    age_category: str = "Open"
    season: str = "2026"
    record_tier: str = "personal_best"
    notes: Optional[str] = ""
    certificate_url: Optional[str] = None


@router.get("")
def get_leaderboard(
    sport: str = Query(default="athletics"),
    discipline: Optional[str] = Query(default=None),
    level: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    taluk: Optional[str] = Query(default=None),
    gender: Optional[str] = Query(default=None),
    age_category: Optional[str] = Query(default=None),
    season: Optional[str] = Query(default=None),
    record_tier: Optional[str] = Query(default=None),
    verification_tab: str = Query(default="verified", pattern="^(verified|unverified|all_separated)$"),
):
    with get_db() as conn:
        sport_row = conn.execute("SELECT * FROM sports WHERE slug = ?", (sport,)).fetchone()
        higher_is_better = bool(sport_row["higher_is_better"]) if sport_row else True
        official_url = sport_row["official_records_url"] if sport_row else None
        scoring_unit = sport_row["scoring_unit"] if sport_row else "pts"
        scoring_type = sport_row["scoring_type"] if sport_row else "points"

        # If discipline is distance/height/weight override direction smartly
        if discipline:
            dl = discipline.lower()
            if any(w in dl for w in ["jump", "put", "throw", "javelin", "snatch", "clean", "total"]):
                higher_is_better = True
            elif any(w in dl for w in ["sprint", "run", "freestyle", "stroke", "race", "trial"]):
                higher_is_better = False

        base_filters = " WHERE cr.sport_slug = ?"
        base_params: list = [sport]

        if discipline and discipline != "all":
            base_filters += " AND cr.event_discipline = ?"
            base_params.append(discipline)
        if level and level != "all":
            base_filters += " AND cr.level = ?"
            base_params.append(level)
        if district and district != "all":
            base_filters += " AND cr.district = ?"
            base_params.append(district)
        if taluk and taluk != "all":
            base_filters += " AND cr.taluk = ?"
            base_params.append(taluk)
        if gender and gender != "all":
            base_filters += " AND cr.gender_category = ?"
            base_params.append(gender)
        if age_category and age_category != "all":
            base_filters += " AND cr.age_category = ?"
            base_params.append(age_category)
        if season and season != "all":
            base_filters += " AND cr.season = ?"
            base_params.append(season)
        if record_tier and record_tier != "all":
            base_filters += " AND cr.record_tier = ?"
            base_params.append(record_tier)

        order_dir = "DESC" if higher_is_better else "ASC"
        select_clause = """
            SELECT cr.*, u.full_name AS athlete_name, u.avatar_url,
                   ap.share_slug, ap.is_rural, c.name AS competition_name
            FROM competition_results cr
            JOIN users u ON u.id = cr.athlete_id
            LEFT JOIN athlete_profiles ap ON ap.user_id = cr.athlete_id
            LEFT JOIN competitions c ON c.id = cr.competition_id
        """

        verified_rows = []
        if verification_tab in ("verified", "all_separated"):
            rows = conn.execute(
                select_clause + base_filters + f" AND cr.verification_status = 'verified' ORDER BY cr.score_value {order_dir}",
                base_params,
            ).fetchall()
            for idx, r in enumerate(rows, start=1):
                item = dict(r)
                item["rank"] = idx
                item["is_demo"] = bool(item["is_demo"])
                item["is_rural"] = bool(item.get("is_rural"))
                verified_rows.append(item)

        unverified_rows = []
        if verification_tab in ("unverified", "all_separated"):
            rows = conn.execute(
                select_clause + base_filters + f" AND cr.verification_status IN ('unverified','pending') ORDER BY cr.score_value {order_dir}",
                base_params,
            ).fetchall()
            for r in rows:
                item = dict(r)
                item["is_demo"] = bool(item["is_demo"])
                item["is_rural"] = bool(item.get("is_rural"))
                unverified_rows.append(item)

        # Available disciplines for this sport
        disciplines = [
            r["event_discipline"]
            for r in conn.execute(
                "SELECT DISTINCT event_discipline FROM competition_results WHERE sport_slug = ? ORDER BY event_discipline",
                (sport,),
            ).fetchall()
        ]
        # Data honesty notice for official national/world/olympic tiers
        official_notice = None
        if record_tier in ("national_record", "world_record", "olympic_record") and len(verified_rows) == 0:
            official_notice = (
                "No officially imported records are stored locally for this tier. "
                "ATHLETIX never fabricates National, World, or Olympic records. "
                "Consult the linked federation record portal below for verified marks."
            )

        return {
            "sport": sport,
            "scoring_type": scoring_type,
            "scoring_unit": scoring_unit,
            "higher_is_better": higher_is_better,
            "official_records_url": official_url,
            "official_notice": official_notice,
            "available_disciplines": disciplines,
            "verified_results": verified_rows,
            "unverified_submissions": unverified_rows,
        }


@router.post("/submit", status_code=201)
def submit_result(payload: SubmitResultRequest, user: dict = Depends(get_current_user)):
    if payload.record_tier not in RECORD_TIERS:
        raise HTTPException(status_code=400, detail="Invalid record tier.")
    # Athletes cannot self-claim National/World/Olympic records or verified status
    tier = payload.record_tier
    if user["role"] not in ("admin", "organizer") and tier in ("national_record", "world_record", "olympic_record", "state_record", "district_record"):
        tier = "personal_best"

    with get_db() as conn:
        sport_row = conn.execute("SELECT scoring_unit, higher_is_better FROM sports WHERE slug = ?", (payload.sport_slug,)).fetchone()
        unit = payload.unit or (sport_row["scoring_unit"] if sport_row else "pts")
        higher = sport_row["higher_is_better"] if sport_row else 1
        dl = payload.event_discipline.lower()
        if any(w in dl for w in ["jump", "put", "throw", "javelin", "snatch", "clean", "total"]):
            higher = 1
        elif any(w in dl for w in ["sprint", "run", "freestyle", "stroke", "race", "trial"]):
            higher = 0

        display = payload.score_display or f"{payload.score_value} {unit}"
        v_status = "pending" if payload.certificate_url else "unverified"
        verified_by = None
        if user["role"] in ("organizer", "admin") and payload.competition_id:
            v_status = "verified"
            verified_by = user["id"]

        cur = conn.execute(
            """
            INSERT INTO competition_results (
                competition_id, athlete_id, sport_slug, event_discipline,
                score_value, score_display, unit, higher_is_better, level,
                state, district, taluk, village, gender_category, age_category,
                season, record_tier, verification_status, verified_by, certificate_url, notes, is_demo
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            """,
            (
                payload.competition_id, user["id"], payload.sport_slug, payload.event_discipline,
                payload.score_value, display, unit, higher, payload.level,
                payload.district, payload.taluk, payload.village, payload.gender_category,
                payload.age_category, payload.season, tier, v_status, verified_by,
                payload.certificate_url, payload.notes,
            ),
        )
        return {"status": "ok", "id": cur.lastrowid, "verification_status": v_status}


@router.get("/pending")
def list_pending_results(user: dict = Depends(require_roles("organizer", "admin"))):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT cr.*, u.full_name AS athlete_name, c.name AS competition_name
            FROM competition_results cr
            JOIN users u ON u.id = cr.athlete_id
            LEFT JOIN competitions c ON c.id = cr.competition_id
            WHERE cr.verification_status IN ('pending', 'unverified')
            ORDER BY cr.recorded_at DESC
            """
        ).fetchall()
        return {"results": [dict(r) for r in rows]}


@router.post("/{result_id}/verify")
def verify_result(
    result_id: int,
    status: str = Query(..., pattern="^(verified|rejected)$"),
    record_tier: Optional[str] = Query(default=None),
    verifier: dict = Depends(require_roles("organizer", "admin")),
):
    with get_db() as conn:
        if record_tier and record_tier in RECORD_TIERS:
            cur = conn.execute(
                "UPDATE competition_results SET verification_status = ?, verified_by = ?, record_tier = ? WHERE id = ?",
                (status, verifier["id"], record_tier, result_id),
            )
        else:
            cur = conn.execute(
                "UPDATE competition_results SET verification_status = ?, verified_by = ? WHERE id = ?",
                (status, verifier["id"], result_id),
            )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Result not found.")
        return {"status": "ok", "verification_status": status}
