from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from ..database import get_db, jdump, jload
from ..security import get_current_user

router = APIRouter(prefix="/marketplace", tags=["marketplace"])

# Honest category buying guides linking to legitimate retail search pages.
# NO invented fake products or fake prices!
MARKETPLACE_CATEGORIES = [
    {
        "category": "Running Shoes",
        "sport_slug": "athletics",
        "buying_tip": "Look for cushioned heel support and proper thumb-width toe room. Check heel grip before prioritizing flashy brands.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=running+shoes"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=running+shoes"},
            {"label": "Flipkart", "url": "https://www.flipkart.com/search?q=running+shoes"},
        ],
    },
    {
        "category": "Sports Clothing",
        "sport_slug": "athletics",
        "buying_tip": "Prioritize breathable moisture-wicking polyester or cotton-blend training tees and comfortable shorts.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=sports+tshirt"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=athletic+training+tshirt+shorts"},
        ],
    },
    {
        "category": "Footballs",
        "sport_slug": "football",
        "buying_tip": "Size 4 for U-13 youth; Size 5 for ages 14+. Choose rubber/molded TPU durability for hard ground pitches.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=football"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=size+5+football"},
        ],
    },
    {
        "category": "Basketballs",
        "sport_slug": "basketball",
        "buying_tip": "Outdoor concrete courts need rubber basketballs (Size 6 women/youth, Size 7 men) for long-lasting grip.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=basketball"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=outdoor+basketball"},
        ],
    },
    {
        "category": "Badminton Rackets",
        "sport_slug": "badminton",
        "buying_tip": "Beginners benefit from durable steel/aluminium alloy rackets and nylon shuttles before upgrading to graphite.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=badminton+racket"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=badminton+racket"},
        ],
    },
    {
        "category": "Tennis Rackets",
        "sport_slug": "tennis",
        "buying_tip": "Choose grip size matching your hand and lightweight head-light frames for youth learning strokes.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=tennis+racket"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=tennis+racket"},
        ],
    },
    {
        "category": "Cricket Equipment",
        "sport_slug": "cricket",
        "buying_tip": "Start with Kashmir willow bats and always use certified helmets/pads when facing leather balls.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=cricket"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=cricket+kit"},
        ],
    },
    {
        "category": "Swimming Equipment",
        "sport_slug": "swimming",
        "buying_tip": "Chlorine-resistant swimwear, anti-fog goggles, and silicone cap are the essential low-cost starter trio.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=swimming+goggles"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=swimming+goggles+cap"},
        ],
    },
    {
        "category": "Boxing Equipment",
        "sport_slug": "boxing",
        "buying_tip": "Never train heavy bag hits without hand wraps inside padded gloves; mouthguards are mandatory for sparring.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=boxing+gloves"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=boxing+gloves+hand+wraps"},
        ],
    },
    {
        "category": "Fitness Equipment",
        "sport_slug": "general",
        "buying_tip": "A skipping rope, light resistance band, and floor mat cover most home strength and mobility workouts.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=skipping+rope+resistance+band"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=resistance+band+skipping+rope"},
        ],
    },
    {
        "category": "Protective Equipment",
        "sport_slug": "general",
        "buying_tip": "Properly sized shin guards, knee pads, helmets, and mouthguards prevent costly training injuries.",
        "links": [
            {"label": "Decathlon India", "url": "https://www.decathlon.in/search?query=protective+gear+sports"},
            {"label": "Amazon India", "url": "https://www.amazon.in/s?k=sports+shin+guards+knee+pads"},
        ],
    },
]


class CreateGearRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=160)
    category: str
    sport_slug: Optional[str] = "athletics"
    brand: Optional[str] = ""
    condition: str = "donated"
    price_inr: Optional[float] = Field(default=None, ge=0)
    original_price_inr: Optional[float] = Field(default=None, ge=0)
    is_donation: bool = True
    is_subsidized: bool = False
    district: Optional[str] = "Madurai"
    contact_info: Optional[str] = ""
    specs: dict = {}
    external_url: Optional[str] = None
    description: Optional[str] = ""


class DonationRequestBody(BaseModel):
    message: Optional[str] = ""


@router.get("/categories")
def get_marketplace_categories():
    return {"categories": MARKETPLACE_CATEGORIES}


@router.get("/listings")
def list_gear(
    category: Optional[str] = Query(default=None),
    donations_only: bool = Query(default=False),
    district: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
):
    sql = "SELECT * FROM gear_listings WHERE status = 'active'"
    params: list = []
    if category and category != "all":
        sql += " AND category = ?"
        params.append(category)
    if donations_only:
        sql += " AND (is_donation = 1 OR is_subsidized = 1)"
    if district and district != "all":
        sql += " AND district = ?"
        params.append(district)
    if q:
        like = f"%{q.lower()}%"
        sql += " AND (LOWER(title) LIKE ? OR LOWER(COALESCE(description,'')) LIKE ? OR LOWER(category) LIKE ?)"
        params.extend([like, like, like])
    sql += " ORDER BY is_donation DESC, is_subsidized DESC, created_at DESC"

    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
        items = []
        for r in rows:
            d = dict(r)
            d["specs"] = jload(d.pop("specs_json"), {})
            d["is_donation"] = bool(d["is_donation"])
            d["is_subsidized"] = bool(d["is_subsidized"])
            d["is_demo"] = bool(d["is_demo"])
            items.append(d)
        return {"listings": items, "categories": MARKETPLACE_CATEGORIES}


@router.post("/listings", status_code=201)
def create_gear_listing(payload: CreateGearRequest, user: dict = Depends(get_current_user)):
    if payload.condition not in ("new", "gently_used", "refurbished", "donated"):
        raise HTTPException(status_code=400, detail="Invalid condition.")
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO gear_listings (
                seller_id, title, category, sport_slug, brand, condition,
                price_inr, original_price_inr, is_donation, is_subsidized,
                seller_name, seller_type, district, contact_info, specs_json,
                external_url, description, is_demo, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'active')
            """,
            (
                user["id"], payload.title.strip(), payload.category, payload.sport_slug,
                payload.brand, payload.condition,
                None if payload.is_donation else payload.price_inr,
                payload.original_price_inr,
                1 if payload.is_donation else 0,
                1 if payload.is_subsidized else 0,
                user["full_name"], user["role"], payload.district,
                payload.contact_info or user["email"], jdump(payload.specs),
                payload.external_url, payload.description,
            ),
        )
        return {"status": "ok", "id": cur.lastrowid}


@router.post("/listings/{listing_id}/request", status_code=201)
def request_donation(
    listing_id: int,
    payload: DonationRequestBody,
    user: dict = Depends(get_current_user),
):
    with get_db() as conn:
        listing = conn.execute("SELECT id, title FROM gear_listings WHERE id = ?", (listing_id,)).fetchone()
        if not listing:
            raise HTTPException(status_code=404, detail="Listing not found.")
        conn.execute(
            "INSERT INTO donation_requests (listing_id, athlete_id, message, status) VALUES (?, ?, ?, 'pending')",
            (listing_id, user["id"], payload.message or ""),
        )
        return {"status": "ok", "message": f"Request submitted for '{listing['title']}'."}


@router.get("/my-requests")
def get_my_donation_requests(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT dr.*, g.title AS item_title, g.category, g.seller_name, g.district
            FROM donation_requests dr
            JOIN gear_listings g ON g.id = dr.listing_id
            WHERE dr.athlete_id = ?
            ORDER BY dr.created_at DESC
            """,
            (user["id"],),
        ).fetchall()
        return {"requests": [dict(r) for r in rows]}
