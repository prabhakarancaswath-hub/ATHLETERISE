import json
import sqlite3
from contextlib import contextmanager
from typing import Any, Generator

from .config import DB_PATH


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


@contextmanager
def get_db() -> Generator[sqlite3.Connection, None, None]:
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def jload(raw: Any, default: Any) -> Any:
    if raw is None or raw == "":
        return default
    if isinstance(raw, (list, dict)):
        return raw
    try:
        return json.loads(raw)
    except Exception:
        return default


def jdump(val: Any) -> str:
    return json.dumps(val, ensure_ascii=False)


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    google_sub TEXT UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('athlete','coach','academy','facility_owner','organizer','admin')),
    avatar_url TEXT,
    phone TEXT,
    is_verified INTEGER NOT NULL DEFAULT 0,
    auth_provider TEXT NOT NULL DEFAULT 'email',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS athlete_profiles (
    user_id INTEGER PRIMARY KEY,
    age INTEGER,
    dob TEXT,
    gender TEXT,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT,
    taluk TEXT,
    village TEXT,
    is_rural INTEGER NOT NULL DEFAULT 0,
    economic_category TEXT,
    preferred_sports TEXT NOT NULL DEFAULT '[]',
    primary_sport TEXT,
    training_level TEXT NOT NULL DEFAULT 'beginner',
    bio TEXT,
    school_or_club TEXT,
    share_slug TEXT UNIQUE,
    height_cm REAL,
    weight_kg REAL,
    coach_id INTEGER,
    academy_id INTEGER,
    specialization TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (academy_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS districts_taluks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT NOT NULL,
    taluk TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    region TEXT NOT NULL,
    UNIQUE(state, district, taluk)
);

CREATE TABLE IF NOT EXISTS sports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    olympic_status TEXT NOT NULL,
    scoring_type TEXT NOT NULL,
    scoring_unit TEXT NOT NULL,
    higher_is_better INTEGER NOT NULL DEFAULT 1,
    disciplines TEXT NOT NULL DEFAULT '[]',
    equipment_needed TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL,
    beginner_tip TEXT NOT NULL,
    icon_name TEXT NOT NULL DEFAULT 'Trophy',
    accent_color TEXT NOT NULL DEFAULT '#38BDF8',
    official_records_url TEXT
);

CREATE TABLE IF NOT EXISTS facilities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER,
    name TEXT NOT NULL,
    facility_type TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT NOT NULL,
    taluk TEXT,
    address TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    sports TEXT NOT NULL DEFAULT '[]',
    equipment_available TEXT NOT NULL DEFAULT '[]',
    opening_hours TEXT NOT NULL,
    contact_phone TEXT,
    contact_email TEXT,
    price_tier TEXT NOT NULL DEFAULT 'free' CHECK(price_tier IN ('free','low_cost','moderate','premium')),
    price_details TEXT,
    is_free INTEGER NOT NULL DEFAULT 0,
    is_govt_supported INTEGER NOT NULL DEFAULT 0,
    accessibility_features TEXT NOT NULL DEFAULT '[]',
    photos TEXT NOT NULL DEFAULT '[]',
    description TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','verified','demo')),
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS facility_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    facility_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS competitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organizer_id INTEGER,
    name TEXT NOT NULL,
    sport_slug TEXT NOT NULL,
    level TEXT NOT NULL CHECK(level IN ('village','school','college','taluk','district','regional','state','national','international')),
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT NOT NULL,
    taluk TEXT,
    venue TEXT NOT NULL,
    event_date TEXT NOT NULL,
    registration_deadline TEXT NOT NULL,
    eligibility TEXT,
    age_category TEXT NOT NULL DEFAULT 'Open',
    gender_category TEXT NOT NULL DEFAULT 'Open',
    fee_amount REAL NOT NULL DEFAULT 0,
    fee_notes TEXT,
    contact_info TEXT,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','ongoing','completed','cancelled')),
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS competition_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    competition_id INTEGER NOT NULL,
    athlete_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'applied' CHECK(status IN ('applied','approved','waitlisted','rejected','withdrawn')),
    category TEXT,
    notes TEXT,
    registered_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(competition_id, athlete_id),
    FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE,
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS competition_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    competition_id INTEGER,
    athlete_id INTEGER NOT NULL,
    sport_slug TEXT NOT NULL,
    event_discipline TEXT NOT NULL,
    score_value REAL NOT NULL,
    score_display TEXT NOT NULL,
    unit TEXT NOT NULL,
    higher_is_better INTEGER NOT NULL DEFAULT 1,
    rank_position INTEGER,
    level TEXT NOT NULL DEFAULT 'district',
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT,
    taluk TEXT,
    village TEXT,
    gender_category TEXT NOT NULL DEFAULT 'Open',
    age_category TEXT NOT NULL DEFAULT 'Open',
    season TEXT NOT NULL DEFAULT '2026',
    record_tier TEXT NOT NULL DEFAULT 'personal_best' CHECK(record_tier IN (
        'personal_best','local_record','district_record','state_record',
        'national_record','world_record','olympic_record'
    )),
    verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK(verification_status IN ('unverified','pending','verified','rejected')),
    verified_by INTEGER,
    certificate_url TEXT,
    notes TEXT,
    is_demo INTEGER NOT NULL DEFAULT 0,
    recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE SET NULL,
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    sport_slug TEXT,
    event_name TEXT,
    level TEXT NOT NULL DEFAULT 'district',
    date_achieved TEXT,
    medal TEXT,
    certificate_url TEXT,
    issuer TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','verified','rejected')),
    verified_by INTEGER,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS training_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id INTEGER NOT NULL,
    sport_slug TEXT NOT NULL,
    experience_level TEXT NOT NULL,
    weekly_days INTEGER NOT NULL DEFAULT 4,
    available_equipment TEXT,
    goal TEXT,
    title TEXT NOT NULL,
    schedule_json TEXT NOT NULL,
    safety_notes TEXT NOT NULL,
    generated_by TEXT NOT NULL DEFAULT 'smart_local_engine',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS training_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id INTEGER NOT NULL,
    plan_id INTEGER,
    sport_slug TEXT NOT NULL,
    drill_name TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    completed_date TEXT NOT NULL,
    rpe INTEGER CHECK(rpe >= 1 AND rpe <= 10),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('planned','completed','skipped')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES training_plans(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS video_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id INTEGER NOT NULL,
    exercise_type TEXT NOT NULL,
    rep_count INTEGER NOT NULL DEFAULT 0,
    consistency_score REAL NOT NULL DEFAULT 0,
    avg_angle_min REAL,
    avg_angle_max REAL,
    posture_feedback TEXT NOT NULL DEFAULT '[]',
    technique_tips TEXT NOT NULL DEFAULT '[]',
    source_type TEXT NOT NULL DEFAULT 'camera',
    duration_seconds REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    session_id TEXT NOT NULL DEFAULT 'default',
    role TEXT NOT NULL CHECK(role IN ('user','assistant')),
    content TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'en',
    ai_mode TEXT NOT NULL DEFAULT 'smart_local_engine',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS gear_listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    sport_slug TEXT,
    brand TEXT,
    condition TEXT NOT NULL DEFAULT 'new' CHECK(condition IN ('new','gently_used','refurbished','donated')),
    price_inr REAL,
    original_price_inr REAL,
    is_donation INTEGER NOT NULL DEFAULT 0,
    is_subsidized INTEGER NOT NULL DEFAULT 0,
    seller_name TEXT NOT NULL,
    seller_type TEXT NOT NULL DEFAULT 'community',
    district TEXT,
    contact_info TEXT,
    specs_json TEXT NOT NULL DEFAULT '{}',
    external_url TEXT,
    description TEXT,
    image_url TEXT,
    is_demo INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','claimed','archived')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS donation_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id INTEGER NOT NULL,
    athlete_id INTEGER NOT NULL,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','fulfilled','declined')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (listing_id) REFERENCES gear_listings(id) ON DELETE CASCADE,
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scholarships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    publisher_id INTEGER,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    organization TEXT NOT NULL,
    eligibility TEXT NOT NULL,
    benefits TEXT NOT NULL,
    state_focus TEXT NOT NULL DEFAULT 'All India',
    rural_priority INTEGER NOT NULL DEFAULT 0,
    deadline_text TEXT NOT NULL,
    application_url TEXT,
    source_url TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('official_reference','verified','pending','demo')),
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (publisher_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS coach_connections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id INTEGER NOT NULL,
    coach_id INTEGER NOT NULL,
    sport_slug TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')),
    message TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(athlete_id, coach_id),
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (coach_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS academy_memberships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    athlete_id INTEGER NOT NULL,
    academy_id INTEGER NOT NULL,
    sport_slug TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','declined')),
    joined_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(athlete_id, academy_id),
    FOREIGN KEY (athlete_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (academy_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_locations_district ON districts_taluks(state, district);
CREATE INDEX IF NOT EXISTS idx_facilities_district ON facilities(district);
CREATE INDEX IF NOT EXISTS idx_results_lookup ON competition_results(sport_slug, verification_status, record_tier, level, district);
CREATE INDEX IF NOT EXISTS idx_competitions_filter ON competitions(sport_slug, level, district, status);
CREATE INDEX IF NOT EXISTS idx_gear_category ON gear_listings(category, is_donation, status);
CREATE INDEX IF NOT EXISTS idx_sessions_athlete ON training_sessions(athlete_id, completed_date);
"""


def init_db() -> None:
    with get_db() as conn:
        conn.executescript(SCHEMA_SQL)
