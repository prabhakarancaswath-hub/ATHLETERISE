import re
import secrets
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from pydantic import BaseModel, Field

from ..config import GEMINI_API_KEY, GEMINI_MODEL, GOOGLE_CLIENT_ID
from ..database import get_db, jdump, jload
from ..security import (
    VALID_ROLES,
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _slugify(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "athlete"
    return f"{base}-{secrets.token_hex(3)}"


def _serialize_user_with_profile(conn, user_row) -> dict:
    user = dict(user_row)
    user.pop("password_hash", None)
    user.pop("google_sub", None)
    prof_row = conn.execute("SELECT * FROM athlete_profiles WHERE user_id = ?", (user["id"],)).fetchone()
    profile = None
    if prof_row:
        profile = dict(prof_row)
        profile["preferred_sports"] = jload(profile.get("preferred_sports"), [])
        profile["is_rural"] = bool(profile.get("is_rural"))
    user["profile"] = profile
    return user


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=160)
    password: str = Field(..., min_length=6, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=120)
    role: str = Field(default="athlete")
    phone: Optional[str] = ""
    age: Optional[int] = Field(default=None, ge=5, le=100)
    gender: Optional[str] = ""
    district: Optional[str] = "Madurai"
    taluk: Optional[str] = ""
    village: Optional[str] = ""
    is_rural: bool = False
    economic_category: Optional[str] = "general"
    primary_sport: Optional[str] = "athletics"
    training_level: Optional[str] = "beginner"


class LoginRequest(BaseModel):
    email: str
    password: str


class GoogleAuthRequest(BaseModel):
    credential: str
    role: str = "athlete"


@router.get("/config")
def get_auth_config():
    return {
        "google_enabled": bool(GOOGLE_CLIENT_ID),
        "google_client_id": GOOGLE_CLIENT_ID if GOOGLE_CLIENT_ID else None,
        "gemini_enabled": bool(GEMINI_API_KEY),
        "ai_engine_mode": f"gemini:{GEMINI_MODEL}" if GEMINI_API_KEY else "smart_local_engine",
        "demo_accounts": [
            {"role": "athlete", "label": "Athlete [DEMO]", "email": "athlete@athletix.demo"},
            {"role": "coach", "label": "Coach [DEMO]", "email": "coach@athletix.demo"},
            {"role": "academy", "label": "Sports Academy [DEMO]", "email": "academy@athletix.demo"},
            {"role": "facility_owner", "label": "Facility Owner [DEMO]", "email": "facility@athletix.demo"},
            {"role": "organizer", "label": "Competition Organizer [DEMO]", "email": "organizer@athletix.demo"},
            {"role": "admin", "label": "Administrator [DEMO]", "email": "admin@athletix.demo"},
        ],
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if payload.role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Invalid user role selected.")

    with get_db() as conn:
        exists = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if exists:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")

        # Admin role registration via public signup is blocked for security; assign athlete unless demo
        assigned_role = "athlete" if payload.role == "admin" else payload.role
        pw_hash = hash_password(payload.password)
        cur = conn.execute(
            """
            INSERT INTO users (email, password_hash, full_name, role, phone, is_verified, auth_provider)
            VALUES (?, ?, ?, ?, ?, 0, 'email')
            """,
            (email, pw_hash, payload.full_name.strip(), assigned_role, (payload.phone or "").strip()),
        )
        user_id = int(cur.lastrowid)

        preferred = [payload.primary_sport] if payload.primary_sport else []
        conn.execute(
            """
            INSERT INTO athlete_profiles (
                user_id, age, gender, state, district, taluk, village, is_rural,
                economic_category, preferred_sports, primary_sport, training_level, share_slug
            ) VALUES (?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                payload.age,
                payload.gender or None,
                payload.district or "Madurai",
                payload.taluk or None,
                payload.village or None,
                1 if payload.is_rural else 0,
                payload.economic_category or "general",
                jdump(preferred),
                payload.primary_sport or "athletics",
                payload.training_level or "beginner",
                _slugify(payload.full_name),
            ),
        )
        user_row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        token = create_access_token(user_id, email, assigned_role)
        return {"access_token": token, "token_type": "bearer", "user": _serialize_user_with_profile(conn, user_row)}


@router.post("/login")
def login(payload: LoginRequest):
    email = payload.email.strip().lower()
    with get_db() as conn:
        user_row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not user_row or not verify_password(payload.password, user_row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        token = create_access_token(user_row["id"], user_row["email"], user_row["role"])
        return {"access_token": token, "token_type": "bearer", "user": _serialize_user_with_profile(conn, user_row)}


@router.post("/google")
def google_login(payload: GoogleAuthRequest):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=503,
            detail="Google Sign-In is not configured on this server. Set GOOGLE_CLIENT_ID in backend/.env and VITE_GOOGLE_CLIENT_ID in frontend/.env.",
        )
    try:
        idinfo = google_id_token.verify_oauth2_token(
            payload.credential, google_requests.Request(), GOOGLE_CLIENT_ID
        )
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid Google ID token.")

    google_sub = idinfo.get("sub")
    email = (idinfo.get("email") or "").lower()
    name = idinfo.get("name") or email.split("@")[0]
    picture = idinfo.get("picture")
    if not email or not google_sub:
        raise HTTPException(status_code=400, detail="Google account did not return an email address.")

    safe_role = payload.role if payload.role in VALID_ROLES and payload.role != "admin" else "athlete"
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE google_sub = ? OR email = ?", (google_sub, email)).fetchone()
        if row:
            if not row["google_sub"]:
                conn.execute("UPDATE users SET google_sub = ?, avatar_url = COALESCE(avatar_url, ?) WHERE id = ?", (google_sub, picture, row["id"]))
            user_id = row["id"]
        else:
            cur = conn.execute(
                """
                INSERT INTO users (email, google_sub, full_name, role, avatar_url, is_verified, auth_provider)
                VALUES (?, ?, ?, ?, ?, 0, 'google')
                """,
                (email, google_sub, name, safe_role, picture),
            )
            user_id = int(cur.lastrowid)
            conn.execute(
                """
                INSERT INTO athlete_profiles (user_id, state, district, preferred_sports, primary_sport, training_level, share_slug)
                VALUES (?, 'Tamil Nadu', 'Chennai', '["athletics"]', 'athletics', 'beginner', ?)
                """,
                (user_id, _slugify(name)),
            )
        user_row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        token = create_access_token(user_row["id"], user_row["email"], user_row["role"])
        return {"access_token": token, "token_type": "bearer", "user": _serialize_user_with_profile(conn, user_row)}


@router.get("/me")
def get_me(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
        return {"user": _serialize_user_with_profile(conn, row)}
