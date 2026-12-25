# ATHLETIX — AI-Powered Sports Development, Training & Opportunity Platform

> **Aligned with United Nations Sustainable Development Goal 10 (Reduced Inequalities)**
> *"EVERY ATHLETE DESERVES A CHANCE TO WIN."*

ATHLETIX is a full-stack sports development platform designed to help athletes—especially those from rural villages, small towns, and economically disadvantaged communities—discover free facilities, train smarter with AI, compete across village-to-national pathways, access scholarships, and track verified sports records.

---

## Core Modules & Features

1. **6 Role-Based Experiences & Auth**
   - Athletes, Coaches, Sports Academies, Facility Owners, Competition Organizers, and Administrators.
   - Secure PBKDF2-HMAC-SHA256 password hashing + signed JWT-style Bearer token auth + RBAC dependencies.
   - Ready for Google Identity Services (`POST /api/auth/google` when `GOOGLE_CLIENT_ID` is configured).
2. **Sports Discovery (31 Olympic, Paralympic, Indigenous & Recognized Sports)**
   - Searchable catalog with scoring rules, equipment starter lists, beginner tips, linked facilities, coaches, and official federation URLs.
3. **Interactive Nearby Sports Facilities Map (Leaflet + OpenStreetMap)**
   - Color-coded pins (Free / Government-Supported / Private), Haversine distance sorting, accessibility filters, user ratings/reviews, and facility publishing.
4. **Advanced Multi-Level Leaderboard (All 38 Tamil Nadu Districts & 306 Taluks)**
   - Sport-specific scoring (`time`, `distance`, `height`, `weight`, `points`, `score`, `results`).
   - Village, Taluk, District, Regional, State, National & International levels.
   - **Strict separation** between officially verified competition records and self-submitted/pending entries. Zero invented official National/World/Olympic records.
5. **AI Personal Sports Coach**
   - Safe, age-adapted 7-day schedules (beginner / intermediate / advanced), step-by-step drills, recovery days, equipment adaptation, and training session logger.
   - Works out-of-the-box with the **Smart Local Coach Engine** and seamlessly upgrades to live **Gemini API** when `GEMINI_API_KEY` is configured in `backend/.env` (never exposed to the frontend).
6. **AI Video Training Assistant**
   - Live browser webcam (`getUserMedia`) or local MP4/WebM upload.
   - Attempts **MediaPipe Pose Landmarker** (`@mediapipe/tasks-vision`) for joint-angle tracking & rep counting, with an automatic offline-ready local optical-motion fallback.
   - Displays clear non-medical training-assistance disclaimer and saves reports to SQLite.
7. **Multilingual AI Training Chatbot**
   - Natural-language coaching in **English, தமிழ் (Tamil), and हिन्दी (Hindi)** grounded in live platform facilities, competitions, and official scholarships.
8. **Competitions & Events**
   - Discovery, filtering, athlete registration, application status tracking, organizer event publishing, entry approval/waitlist/rejection, and result verification.
9. **Affordable Sports Gear Marketplace & `SPORTS FOR EVERYONE`**
   - Community-donated zero-cost gear request flow + transparent category buying guides linking to legitimate retailers (Decathlon India, Amazon India, Flipkart). **No fake products or fake prices.**
10. **Scholarships & Sponsorships**
    - Verified official portal links for **Khelo India**, **SDAT Sports Hostels**, **SDAT Online Services**, **SAI / TOPS**, **MYAS**, and **NSP**, prioritizing rural equity.
11. **Athlete Portfolio & Public Shareable Link**
    - Profile photo upload, certificate uploads, verification badges, training stats, and shareable `/p/:slug` public portfolio pages.
12. **Live UN SDG 10 Impact Dashboard**
    - **100% live SQL aggregations** computed directly from the SQLite database (zero hardcoded impact claims), Recharts visualizations, and a Leaflet geographical reach map.

---

## Transparency & Demo Data Policy

- All illustrative accounts, facilities, competitions, donated gear templates, and sample rankings seeded for demonstration are explicitly marked **`[DEMO]`** / **`DEMO DATA`**.
- **Never** presents demo marks as real-world official records or fabricated impact figures.
- Official scholarship portals link directly to verified government domains (`kheloindia.gov.in`, `sdat.tn.gov.in`, `tntalent.sdat.in`, `sportsauthorityofindia.nic.in`, `dbtyas-sports.gov.in`, `scholarships.gov.in`) without inventing fake deadlines.

---

## Tech Stack

- **Backend**: Python 3.12, FastAPI, Uvicorn, SQLite (with `backend/schema_postgres.sql` migration path to PostgreSQL), Pydantic v2, HTTPX.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Leaflet (OpenStreetMap), Recharts.
- **AI & Vision**: Server-side Gemini API (optional) + Smart Local Coach Engine + client-side MediaPipe Pose / local optical-motion fallback.

---

## Local Setup & Installation

### 1. Backend (FastAPI + SQLite)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

- SQLite database (`backend/athletix.db`) is created and seeded idempotently on first startup with all **38 Tamil Nadu districts (306 taluks)**, **31 sports**, official scholarship references, and clearly labeled demo records.
- Interactive API docs: `http://localhost:8000/docs`

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

*(Note: on Windows PowerShell where script execution policy restricts `npm.ps1`, run `npm.cmd install` and `npm.cmd run dev`.)*

- Open `http://localhost:5173`

---

## Environment Variables

### `backend/.env`
| Variable | Purpose |
| --- | --- |
| `ATHLETIX_SECRET_KEY` | Signing secret for authentication tokens (use a strong random string in production) |
| `DATABASE_URL` | Defaults to `sqlite:///./athletix.db` |
| `CORS_ORIGINS` | Allowed frontend origins (comma-separated) |
| `GEMINI_API_KEY` | Optional Gemini API key (kept strictly server-side; Smart Local Coach Engine runs if blank) |
| `GEMINI_MODEL` | Defaults to `gemini-2.0-flash` |
| `GOOGLE_CLIENT_ID` | Optional Google OAuth Web Client ID for verifying ID tokens at `POST /api/auth/google` |
| `UPLOAD_DIR` | Local upload directory (`./uploads`) |
| `MAX_UPLOAD_MB` | Upload size limit (`10`) |

### `frontend/.env`
| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API base URL (defaults to `/api` via Vite proxy or `http://localhost:8000/api`) |
| `VITE_GOOGLE_CLIENT_ID` | Optional Google OAuth Client ID for frontend Sign-In button |

---

## Demo Accounts (Password: `Athletix@123`)

| Role | Email |
| --- | --- |
| Athlete | `athlete@athletix.demo` |
| Coach | `coach@athletix.demo` |
| Sports Academy | `academy@athletix.demo` |
| Facility Owner | `facility@athletix.demo` |
| Competition Organizer | `organizer@athletix.demo` |
| Administrator | `admin@athletix.demo` |

---

## PostgreSQL Migration & Deployment

- Use [`backend/schema_postgres.sql`](backend/schema_postgres.sql) to provision tables on PostgreSQL (Neon, Supabase, RDS, or self-hosted).
- Swap `sqlite3` connection helpers in `backend/app/database.py` with `psycopg` / SQLAlchemy using `DATABASE_URL`.
- **Deployment Checklist**:
  1. Set a strong `ATHLETIX_SECRET_KEY`, production `CORS_ORIGINS`, and optional `GEMINI_API_KEY` / `GOOGLE_CLIENT_ID`.
  2. Host backend on Render / Railway / Fly.io / Cloud Run (`uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
  3. Build frontend (`npm run build`) and deploy `frontend/dist` to Vercel / Netlify / Cloudflare Pages with `VITE_API_URL` pointing to your deployed backend `/api` URL.
  4. Replace local `uploads/` with object storage (S3 / R2 / GCS) for multi-instance production scaling.
