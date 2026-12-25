from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import CORS_ORIGINS, UPLOAD_DIR
from .database import init_db
from .routers import (
    ai_coach,
    auth,
    competitions,
    facilities,
    impact,
    leaderboard,
    marketplace,
    meta,
    profile,
    scholarships,
)
from .seed import seed_all

app = FastAPI(
    title="ATHLETIX API",
    description="AI-Powered Sports Development, Training & Opportunity Platform (UN SDG 10 — Reduced Inequalities)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()
    seed_all()


# Serve uploaded avatars, certificates, and facility images safely
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Register API routers
app.include_router(auth.router, prefix="/api")
app.include_router(meta.router, prefix="/api")
app.include_router(profile.router, prefix="/api")
app.include_router(facilities.router, prefix="/api")
app.include_router(leaderboard.router, prefix="/api")
app.include_router(ai_coach.router, prefix="/api")
app.include_router(competitions.router, prefix="/api")
app.include_router(marketplace.router, prefix="/api")
app.include_router(scholarships.router, prefix="/api")
app.include_router(impact.router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "ATHLETIX",
        "mission": "UN SDG 10 - Reduced Inequalities",
    }
