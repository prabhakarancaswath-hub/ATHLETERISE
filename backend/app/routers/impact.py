from fastapi import APIRouter, Depends

from ..database import get_db
from ..security import require_roles

router = APIRouter(prefix="/impact", tags=["impact"])


@router.get("/sdg10")
def get_sdg10_metrics():
    """
    STRICT HONESTY POLICY:
    Every number returned here is computed LIVE via SQL aggregations directly
    from the ATHLETIX SQLite database. Nothing is fabricated or hardcoded.
    """
    with get_db() as conn:
        total_users = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
        total_athletes = conn.execute("SELECT COUNT(*) AS c FROM users WHERE role = 'athlete'").fetchone()["c"]
        rural_athletes = conn.execute(
            """
            SELECT COUNT(*) AS c FROM athlete_profiles ap
            JOIN users u ON u.id = ap.user_id
            WHERE u.role = 'athlete' AND ap.is_rural = 1
            """
        ).fetchone()["c"]
        female_athletes = conn.execute(
            """
            SELECT COUNT(*) AS c FROM athlete_profiles ap
            JOIN users u ON u.id = ap.user_id
            WHERE u.role = 'athlete' AND ap.gender = 'Female'
            """
        ).fetchone()["c"]
        economically_disadvantaged = conn.execute(
            """
            SELECT COUNT(*) AS c FROM athlete_profiles ap
            JOIN users u ON u.id = ap.user_id
            WHERE u.role = 'athlete' AND ap.economic_category IN ('economically_disadvantaged', 'rural_scholarship_seeker')
            """
        ).fetchone()["c"]

        total_facilities = conn.execute("SELECT COUNT(*) AS c FROM facilities").fetchone()["c"]
        free_facilities = conn.execute("SELECT COUNT(*) AS c FROM facilities WHERE is_free = 1").fetchone()["c"]
        govt_facilities = conn.execute("SELECT COUNT(*) AS c FROM facilities WHERE is_govt_supported = 1").fetchone()["c"]
        free_training_sessions = conn.execute("SELECT COUNT(*) AS c FROM training_sessions WHERE status = 'completed'").fetchone()["c"]
        ai_plans_generated = conn.execute("SELECT COUNT(*) AS c FROM training_plans").fetchone()["c"]
        scholarships_listed = conn.execute("SELECT COUNT(*) AS c FROM scholarships").fetchone()["c"]
        coach_connections = conn.execute("SELECT COUNT(*) AS c FROM coach_connections WHERE status IN ('accepted','pending')").fetchone()["c"]
        equipment_donations = conn.execute("SELECT COUNT(*) AS c FROM gear_listings WHERE is_donation = 1").fetchone()["c"]
        donation_requests = conn.execute("SELECT COUNT(*) AS c FROM donation_requests").fetchone()["c"]
        comp_participants = conn.execute("SELECT COUNT(DISTINCT athlete_id) AS c FROM competition_registrations").fetchone()["c"]
        total_registrations = conn.execute("SELECT COUNT(*) AS c FROM competition_registrations").fetchone()["c"]

        # Athletes by district (with coordinates for map plotting)
        district_rows = conn.execute(
            """
            SELECT ap.district, COUNT(*) AS athlete_count,
                   SUM(CASE WHEN ap.is_rural = 1 THEN 1 ELSE 0 END) AS rural_count,
                   MAX(dt.lat) AS lat, MAX(dt.lng) AS lng
            FROM athlete_profiles ap
            JOIN users u ON u.id = ap.user_id
            LEFT JOIN districts_taluks dt ON dt.district = ap.district
            WHERE u.role = 'athlete' AND ap.district IS NOT NULL
            GROUP BY ap.district
            ORDER BY athlete_count DESC
            """
        ).fetchall()

        # Progression across competition levels
        level_rows = conn.execute(
            """
            SELECT c.level, COUNT(*) AS entries
            FROM competition_registrations cr
            JOIN competitions c ON c.id = cr.competition_id
            GROUP BY c.level
            """
        ).fetchall()
        level_map = {r["level"]: r["entries"] for r in level_rows}
        progression = [
            {"level": lvl.title(), "entries": level_map.get(lvl, 0)}
            for lvl in ("village", "school", "college", "taluk", "district", "regional", "state", "national")
        ]

        # Gender breakdown
        gender_rows = conn.execute(
            """
            SELECT COALESCE(ap.gender, 'Unspecified') AS name, COUNT(*) AS value
            FROM athlete_profiles ap
            JOIN users u ON u.id = ap.user_id
            WHERE u.role = 'athlete'
            GROUP BY COALESCE(ap.gender, 'Unspecified')
            """
        ).fetchall()

        # Facilities by price tier
        tier_rows = conn.execute(
            "SELECT price_tier AS tier, COUNT(*) AS count FROM facilities GROUP BY price_tier"
        ).fetchall()

        # Check demo data ratio for total transparency
        demo_facilities = conn.execute("SELECT COUNT(*) AS c FROM facilities WHERE is_demo = 1").fetchone()["c"]
        demo_results = conn.execute("SELECT COUNT(*) AS c FROM competition_results WHERE is_demo = 1").fetchone()["c"]

        return {
            "data_source_notice": (
                "All metrics below are computed live from the current ATHLETIX database. "
                f"Currently includes {demo_facilities} demo facility listings and {demo_results} demo result records "
                "clearly marked [DEMO] alongside real official scholarship portal references."
            ),
            "kpis": {
                "total_users": total_users,
                "total_athletes": total_athletes,
                "rural_athletes": rural_athletes,
                "rural_share_pct": round((rural_athletes / max(1, total_athletes)) * 100, 1),
                "female_athletes": female_athletes,
                "economically_disadvantaged": economically_disadvantaged,
                "total_facilities": total_facilities,
                "free_facilities": free_facilities,
                "govt_facilities": govt_facilities,
                "free_training_sessions": free_training_sessions,
                "ai_plans_generated": ai_plans_generated,
                "scholarships_listed": scholarships_listed,
                "coach_connections": coach_connections,
                "equipment_donations": equipment_donations,
                "donation_requests": donation_requests,
                "athletes_in_competitions": comp_participants,
                "total_competition_registrations": total_registrations,
            },
            "districts": [dict(r) for r in district_rows],
            "competition_progression": progression,
            "gender_breakdown": [dict(r) for r in gender_rows],
            "facility_pricing": [dict(r) for r in tier_rows],
        }


@router.get("/admin/overview")
def get_admin_overview(admin: dict = Depends(require_roles("admin"))):
    with get_db() as conn:
        pending_achievements = [
            dict(r)
            for r in conn.execute(
                """
                SELECT a.*, u.full_name AS athlete_name
                FROM achievements a JOIN users u ON u.id = a.athlete_id
                WHERE a.verification_status = 'pending'
                ORDER BY a.created_at DESC
                """
            ).fetchall()
        ]
        pending_results = [
            dict(r)
            for r in conn.execute(
                """
                SELECT cr.*, u.full_name AS athlete_name
                FROM competition_results cr JOIN users u ON u.id = cr.athlete_id
                WHERE cr.verification_status IN ('pending', 'unverified')
                ORDER BY cr.recorded_at DESC
                """
            ).fetchall()
        ]
        pending_facilities = [
            dict(r)
            for r in conn.execute(
                "SELECT id, name, facility_type, district, verification_status FROM facilities WHERE verification_status = 'pending'"
            ).fetchall()
        ]
        return {
            "pending_achievements": pending_achievements,
            "pending_results": pending_results,
            "pending_facilities": pending_facilities,
        }
