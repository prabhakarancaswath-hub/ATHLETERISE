from typing import Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field

from ..database import get_db
from ..security import require_roles

router = APIRouter(prefix="/scholarships", tags=["scholarships"])


class CreateScholarshipRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    category: str
    organization: str
    eligibility: str
    benefits: str
    state_focus: str = "Tamil Nadu"
    rural_priority: bool = True
    deadline_text: str
    application_url: Optional[str] = None
    source_url: Optional[str] = None


@router.get("")
def list_scholarships(
    rural_only: bool = Query(default=False),
    state: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
):
    sql = "SELECT * FROM scholarships WHERE 1=1"
    params: list = []
    if rural_only:
        sql += " AND rural_priority = 1"
    if state and state != "all":
        sql += " AND (state_focus = ? OR state_focus = 'All India')"
        params.append(state)
    if category and category != "all":
        sql += " AND category = ?"
        params.append(category)
    if q:
        like = f"%{q.lower()}%"
        sql += " AND (LOWER(title) LIKE ? OR LOWER(organization) LIKE ? OR LOWER(eligibility) LIKE ?)"
        params.extend([like, like, like])
    sql += " ORDER BY rural_priority DESC, verification_status = 'official_reference' DESC, created_at DESC"

    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
        items = []
        for r in rows:
            d = dict(r)
            d["rural_priority"] = bool(d["rural_priority"])
            d["is_demo"] = bool(d["is_demo"])
            items.append(d)
        cats = [r["category"] for r in conn.execute("SELECT DISTINCT category FROM scholarships ORDER BY category").fetchall()]
        return {"scholarships": items, "categories": cats}


@router.post("", status_code=201)
def publish_scholarship(
    payload: CreateScholarshipRequest,
    user: dict = Depends(require_roles("admin", "organizer", "academy")),
):
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO scholarships (
                publisher_id, title, category, organization, eligibility, benefits,
                state_focus, rural_priority, deadline_text, application_url, source_url,
                verification_status, is_demo
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            """,
            (
                user["id"], payload.title.strip(), payload.category, payload.organization.strip(),
                payload.eligibility, payload.benefits, payload.state_focus,
                1 if payload.rural_priority else 0, payload.deadline_text,
                payload.application_url, payload.source_url,
                "verified" if user["role"] == "admin" else "pending",
            ),
        )
        return {"status": "ok", "id": cur.lastrowid}
