-- ATHLETIX PostgreSQL Migration Schema
-- Use this reference schema when scaling beyond SQLite to PostgreSQL.
-- Key differences from SQLite:
--   INTEGER PRIMARY KEY AUTOINCREMENT -> SERIAL PRIMARY KEY
--   TEXT storing JSON                 -> JSONB
--   INTEGER (0/1 booleans)            -> BOOLEAN
--   REAL                              -> DOUBLE PRECISION
--   datetime('now')                   -> NOW()

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    google_sub TEXT UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('athlete','coach','academy','facility_owner','organizer','admin')),
    avatar_url TEXT,
    phone TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    auth_provider TEXT NOT NULL DEFAULT 'email',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE athlete_profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    age INTEGER,
    dob DATE,
    gender TEXT,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT,
    taluk TEXT,
    village TEXT,
    is_rural BOOLEAN NOT NULL DEFAULT FALSE,
    economic_category TEXT,
    preferred_sports JSONB NOT NULL DEFAULT '[]',
    primary_sport TEXT,
    training_level TEXT NOT NULL DEFAULT 'beginner',
    bio TEXT,
    school_or_club TEXT,
    share_slug TEXT UNIQUE,
    height_cm DOUBLE PRECISION,
    weight_kg DOUBLE PRECISION,
    coach_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    academy_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    specialization TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE districts_taluks (
    id SERIAL PRIMARY KEY,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT NOT NULL,
    taluk TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    region TEXT NOT NULL,
    UNIQUE(state, district, taluk)
);

CREATE TABLE sports (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    olympic_status TEXT NOT NULL,
    scoring_type TEXT NOT NULL,
    scoring_unit TEXT NOT NULL,
    higher_is_better BOOLEAN NOT NULL DEFAULT TRUE,
    disciplines JSONB NOT NULL DEFAULT '[]',
    equipment_needed JSONB NOT NULL DEFAULT '[]',
    description TEXT NOT NULL,
    beginner_tip TEXT NOT NULL,
    icon_name TEXT NOT NULL DEFAULT 'Trophy',
    accent_color TEXT NOT NULL DEFAULT '#38BDF8',
    official_records_url TEXT
);

CREATE TABLE facilities (
    id SERIAL PRIMARY KEY,
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    facility_type TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT NOT NULL,
    taluk TEXT,
    address TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    sports JSONB NOT NULL DEFAULT '[]',
    equipment_available JSONB NOT NULL DEFAULT '[]',
    opening_hours TEXT NOT NULL,
    contact_phone TEXT,
    contact_email TEXT,
    price_tier TEXT NOT NULL DEFAULT 'free' CHECK(price_tier IN ('free','low_cost','moderate','premium')),
    price_details TEXT,
    is_free BOOLEAN NOT NULL DEFAULT FALSE,
    is_govt_supported BOOLEAN NOT NULL DEFAULT FALSE,
    accessibility_features JSONB NOT NULL DEFAULT '[]',
    photos JSONB NOT NULL DEFAULT '[]',
    description TEXT,
    verification_status TEXT NOT NULL DEFAULT 'pending',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE competitions (
    id SERIAL PRIMARY KEY,
    organizer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    sport_slug TEXT NOT NULL,
    level TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT NOT NULL,
    taluk TEXT,
    venue TEXT NOT NULL,
    event_date DATE NOT NULL,
    registration_deadline DATE NOT NULL,
    eligibility TEXT,
    age_category TEXT NOT NULL DEFAULT 'Open',
    gender_category TEXT NOT NULL DEFAULT 'Open',
    fee_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
    fee_notes TEXT,
    contact_info TEXT,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'upcoming',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE competition_results (
    id SERIAL PRIMARY KEY,
    competition_id INTEGER REFERENCES competitions(id) ON DELETE SET NULL,
    athlete_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sport_slug TEXT NOT NULL,
    event_discipline TEXT NOT NULL,
    score_value DOUBLE PRECISION NOT NULL,
    score_display TEXT NOT NULL,
    unit TEXT NOT NULL,
    higher_is_better BOOLEAN NOT NULL DEFAULT TRUE,
    rank_position INTEGER,
    level TEXT NOT NULL DEFAULT 'district',
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    district TEXT,
    taluk TEXT,
    village TEXT,
    gender_category TEXT NOT NULL DEFAULT 'Open',
    age_category TEXT NOT NULL DEFAULT 'Open',
    season TEXT NOT NULL DEFAULT '2026',
    record_tier TEXT NOT NULL DEFAULT 'personal_best',
    verification_status TEXT NOT NULL DEFAULT 'unverified',
    verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    certificate_url TEXT,
    notes TEXT,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
