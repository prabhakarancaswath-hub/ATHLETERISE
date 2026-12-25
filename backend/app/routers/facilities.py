import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from ..database import get_db, jdump, jload
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/facilities", tags=["facilities"])


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


class FacilityCreateRequest(BaseModel):
    name: str = Field(..., min_length=3, max_length=160)
    facility_type: str
    district: str
    taluk: Optional[str] = ""
    address: str
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    sports: list[str] = []
    equipment_available: list[str] = []
    opening_hours: str
    contact_phone: Optional[str] = ""
    contact_email: Optional[str] = ""
    price_tier: str = "free"
    price_details: Optional[str] = ""
    is_free: bool = False
    is_govt_supported: bool = False
    accessibility_features: list[str] = []
    description: Optional[str] = ""


class ReviewRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = ""


@router.get("")
def list_facilities(
    sport: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    facility_type: Optional[str] = Query(default=None),
    free_only: bool = Query(default=False),
    low_cost_only: bool = Query(default=False),
    govt_only: bool = Query(default=False),
    accessible_only: bool = Query(default=False),
    q: Optional[str] = Query(default=None),
    lat: Optional[float] = Query(default=None),
    lng: Optional[float] = Query(default=None),
    max_distance_km: Optional[float] = Query(default=None),
):
    sql = """
        SELECT f.*,
               COALESCE(ROUND(AVG(fr.rating), 1), 0) AS avg_rating,
               COUNT(fr.id) AS review_count
        FROM facilities f
        LEFT JOIN facility_reviews fr ON fr.facility_id = f.id
        WHERE 1=1
    """
    params: list = []
    if sport and sport != "all":
        sql += " AND f.sports LIKE ?"
        params.append(f'%"{sport}"%')
    if district and district != "all":
        sql += " AND f.district = ?"
        params.append(district)
    if facility_type and facility_type != "all":
        sql += " AND f.facility_type = ?"
        params.append(facility_type)
    if free_only:
        sql += " AND f.is_free = 1"
    if low_cost_only:
        sql += " AND f.price_tier IN ('free', 'low_cost')"
    if govt_only:
        sql += " AND f.is_govt_supported = 1"
    if accessible_only:
        sql += " AND LENGTH(f.accessibility_features) > 2"
    if q:
        like = f"%{q.lower()}%"
        sql += " AND (LOWER(f.name) LIKE ? OR LOWER(f.district) LIKE ? OR LOWER(COALESCE(f.taluk,'')) LIKE ? OR LOWER(f.address) LIKE ?)"
        params.extend([like, like, like, like])

    # Prioritize affordable and government-supported facilities!
    sql += " GROUP BY f.id ORDER BY f.is_free DESC, f.is_govt_supported DESC, avg_rating DESC, f.name ASC"

    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
        items = []
        for r in rows:
            item = dict(r)
            item["sports"] = jload(item["sports"], [])
            item["equipment_available"] = jload(item["equipment_available"], [])
            item["accessibility_features"] = jload(item["accessibility_features"], [])
            item["photos"] = jload(item["photos"], [])
            item["is_free"] = bool(item["is_free"])
            item["is_govt_supported"] = bool(item["is_govt_supported"])
            item["is_demo"] = bool(item["is_demo"])
            if lat is not None and lng is not None:
                dist = round(_haversine_km(lat, lng, item["lat"], item["lng"]), 1)
                item["distance_km"] = dist
                if max_distance_km is not None and dist > max_distance_km:
                    continue
            else:
                item["distance_km"] = None
            items.append(item)

        if lat is not None and lng is not None:
            items.sort(key=lambda x: (x["distance_km"] if x["distance_km"] is not None else 99999))
        return {"facilities": items, "count": len(items)}


@router.get("/{facility_id}")
def get_facility(facility_id: int):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM facilities WHERE id = ?", (facility_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Facility not found.")
        item = dict(row)
        item["sports"] = jload(item["sports"], [])
        item["equipment_available"] = jload(item["equipment_available"], [])
        item["accessibility_features"] = jload(item["accessibility_features"], [])
        item["photos"] = jload(item["photos"], [])
        item["is_free"] = bool(item["is_free"])
        item["is_govt_supported"] = bool(item["is_govt_supported"])
        reviews = [
            dict(rv)
            for rv in conn.execute(
                """
                SELECT fr.*, u.full_name AS author_name
                FROM facility_reviews fr
                JOIN users u ON u.id = fr.user_id
                WHERE fr.facility_id = ?
                ORDER BY fr.created_at DESC
                """,
                (facility_id,),
            ).fetchall()
        ]
        item["reviews"] = reviews
        return {"facility": item}


@router.post("", status_code=201)
def create_facility(
    payload: FacilityCreateRequest,
    user: dict = Depends(require_roles("facility_owner", "academy", "admin")),
):
    if payload.price_tier not in ("free", "low_cost", "moderate", "premium"):
        raise HTTPException(status_code=400, detail="Invalid price tier.")
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO facilities (
                owner_id, name, facility_type, state, district, taluk, address,
                lat, lng, sports, equipment_available, opening_hours, contact_phone,
                contact_email, price_tier, price_details, is_free, is_govt_supported,
                accessibility_features, description, verification_status, is_demo
            ) VALUES (?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            """,
            (
                user["id"], payload.name.strip(), payload.facility_type, payload.district,
                payload.taluk, payload.address, payload.lat, payload.lng,
                jdump(payload.sports), jdump(payload.equipment_available),
                payload.opening_hours, payload.contact_phone, payload.contact_email,
                payload.price_tier, payload.price_details,
                1 if (payload.is_free or payload.price_tier == "free") else 0,
                1 if payload.is_govt_supported else 0,
                jdump(payload.accessibility_features), payload.description,
                "verified" if user["role"] == "admin" else "pending",
            ),
        )
        return {"status": "ok", "id": cur.lastrowid}


@router.post("/{facility_id}/reviews", status_code=201)
def add_review(facility_id: int, payload: ReviewRequest, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        fac = conn.execute("SELECT id FROM facilities WHERE id = ?", (facility_id,)).fetchone()
        if not fac:
            raise HTTPException(status_code=404, detail="Facility not found.")
        conn.execute(
            "INSERT INTO facility_reviews (facility_id, user_id, rating, comment) VALUES (?, ?, ?, ?)",
            (facility_id, user["id"], payload.rating, (payload.comment or "").strip()),
        )
        return {"status": "ok"}
