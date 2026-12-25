"""
Idempotent database seeding for ATHLETIX.
STRICT HONESTY POLICY:
- Tamil Nadu 38 districts & taluks and sports catalog are real structured reference data.
- Government scholarship entries marked 'official_reference' link to verified official portals without inventing fake deadlines.
- Any sample athletes, facilities, competitions, results, and donated gear are EXPLICITLY flagged is_demo=1 and labeled [DEMO DATA] in names/descriptions so nothing illustrative is ever passed off as a real-world verified record.
- Zero invented National, World, or Olympic records.
"""

from .data.sports_catalog import SPORTS_CATALOG
from .data.tamil_nadu_locations import TAMIL_NADU_LOCATIONS
from .database import get_db, jdump
from .security import hash_password


def seed_all() -> None:
    with get_db() as conn:
        # 1. Seed Tamil Nadu 38 districts & taluks
        for district, lat, lng, region, taluks in TAMIL_NADU_LOCATIONS:
            for taluk in taluks:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO districts_taluks (state, district, taluk, lat, lng, region)
                    VALUES ('Tamil Nadu', ?, ?, ?, ?, ?)
                    """,
                    (district, taluk, lat, lng, region),
                )

        # 2. Seed Sports Catalog
        for s in SPORTS_CATALOG:
            conn.execute(
                """
                INSERT OR IGNORE INTO sports (
                    slug, name, category, olympic_status, scoring_type, scoring_unit,
                    higher_is_better, disciplines, equipment_needed, description,
                    beginner_tip, icon_name, accent_color, official_records_url
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    s["slug"],
                    s["name"],
                    s["category"],
                    s["olympic_status"],
                    s["scoring_type"],
                    s["scoring_unit"],
                    s["higher_is_better"],
                    jdump(s["disciplines"]),
                    jdump(s["equipment_needed"]),
                    s["description"],
                    s["beginner_tip"],
                    s["icon_name"],
                    s["accent_color"],
                    s["official_records_url"],
                ),
            )

        # 3. Check if demo users already seeded
        existing_users = conn.execute("SELECT COUNT(*) AS cnt FROM users").fetchone()["cnt"]
        if existing_users > 0:
            return

        demo_pw = hash_password("Athletix@123")

        def insert_user(email: str, name: str, role: str, phone: str = "", verified: int = 0) -> int:
            cur = conn.execute(
                """
                INSERT INTO users (email, password_hash, full_name, role, phone, is_verified, auth_provider)
                VALUES (?, ?, ?, ?, ?, ?, 'email')
                """,
                (email, demo_pw, name, role, phone, verified),
            )
            return int(cur.lastrowid)

        # Role Demo Accounts (credentials clearly shown on login screen as Demo Accounts)
        admin_id = insert_user("admin@athletix.demo", "Platform Admin [DEMO]", "admin", "", 1)
        coach_id = insert_user("coach@athletix.demo", "Coach Karthik M. [DEMO]", "coach", "98400-00001", 1)
        coach2_id = insert_user("coach.meena@athletix.demo", "Coach Meena S. [DEMO]", "coach", "98400-00002", 1)
        academy_id = insert_user("academy@athletix.demo", "Delta Grassroots Academy [DEMO]", "academy", "98400-00003", 1)
        owner_id = insert_user("facility@athletix.demo", "District Ground Manager [DEMO]", "facility_owner", "98400-00004", 1)
        org_id = insert_user("organizer@athletix.demo", "TN Grassroots Meet Organizer [DEMO]", "organizer", "98400-00005", 1)

        # Demo Athletes (explicitly labeled illustrative profiles across TN districts)
        athletes_spec = [
            ("athlete@athletix.demo", "Arjun K. [DEMO]", 19, "Male", "Madurai", "Melur", "Keelavalavu", 1, "economically_disadvantaged", ["athletics", "kabaddi"], "athletics", "intermediate", "arjun-k-demo", coach_id),
            ("ananya.demo@athletix.demo", "Ananya R. [DEMO]", 17, "Female", "Tirunelveli", "Ambasamudram", "Papanasam", 1, "rural_scholarship_seeker", ["athletics", "volleyball"], "athletics", "intermediate", "ananya-r-demo", coach2_id),
            ("vignesh.demo@athletix.demo", "Vignesh P. [DEMO]", 21, "Male", "Thanjavur", "Kumbakonam", "Swamimalai", 1, "economically_disadvantaged", ["weightlifting", "athletics"], "weightlifting", "advanced", "vignesh-p-demo", coach_id),
            ("kavya.demo@athletix.demo", "Kavya S. [DEMO]", 16, "Female", "Coimbatore", "Pollachi", "Anaimalai", 1, "economically_disadvantaged", ["badminton", "table-tennis"], "badminton", "intermediate", "kavya-s-demo", coach2_id),
            ("dinesh.demo@athletix.demo", "Dinesh V. [DEMO]", 18, "Male", "Salem", "Mettur", "Kolathur", 1, "rural_scholarship_seeker", ["swimming", "triathlon"], "swimming", "beginner", "dinesh-v-demo", coach_id),
            ("priya.demo@athletix.demo", "Priya L. [DEMO]", 20, "Female", "Dharmapuri", "Pennagaram", "Hogenakkal", 1, "economically_disadvantaged", ["archery", "shooting"], "archery", "intermediate", "priya-l-demo", coach2_id),
            ("surya.demo@athletix.demo", "Surya T. [DEMO]", 22, "Male", "Chennai", "Egmore", "Egmore", 0, "general", ["football", "athletics"], "football", "advanced", "surya-t-demo", coach_id),
            ("divya.demo@athletix.demo", "Divya N. [DEMO]", 18, "Female", "Ramanathapuram", "Paramakudi", "Emaneswaram", 1, "economically_disadvantaged", ["athletics", "hockey"], "athletics", "beginner", "divya-n-demo", coach2_id),
        ]
        athlete_ids = []
        for email, name, age, gender, district, taluk, village, is_rural, econ, prefs, primary, level, slug, c_id in athletes_spec:
            uid = insert_user(email, name, "athlete", "", 0)
            athlete_ids.append((uid, name, gender, district, taluk, village, primary, level))
            conn.execute(
                """
                INSERT INTO athlete_profiles (
                    user_id, age, gender, state, district, taluk, village, is_rural,
                    economic_category, preferred_sports, primary_sport, training_level,
                    bio, school_or_club, share_slug, coach_id, academy_id
                ) VALUES (?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    uid, age, gender, district, taluk, village, is_rural, econ,
                    jdump(prefs), primary, level,
                    "Illustrative demo athlete profile created to demonstrate ATHLETIX SDG 10 workflows.",
                    f"{taluk} Community Sports Circle [DEMO]",
                    slug, c_id, academy_id,
                ),
            )
            # Coach connection
            conn.execute(
                """
                INSERT OR IGNORE INTO coach_connections (athlete_id, coach_id, sport_slug, status, message)
                VALUES (?, ?, ?, 'accepted', 'Demo mentorship connection')
                """,
                (uid, c_id, primary),
            )

        # Coach & Academy profiles for directory listings
        conn.execute(
            """
            INSERT INTO athlete_profiles (user_id, gender, state, district, taluk, is_rural, preferred_sports, primary_sport, training_level, bio, specialization, share_slug)
            VALUES (?, 'Male', 'Tamil Nadu', 'Madurai', 'Madurai North', 0, '["athletics","kabaddi","weightlifting"]', 'athletics', 'coach', 'Demo grassroots athletics coach focusing on rural sprint & agility development.', 'Sprints, Agility & Grassroots Conditioning', 'coach-karthik-demo')
            """,
            (coach_id,),
        )
        conn.execute(
            """
            INSERT INTO athlete_profiles (user_id, gender, state, district, taluk, is_rural, preferred_sports, primary_sport, training_level, bio, specialization, share_slug)
            VALUES (?, 'Female', 'Tamil Nadu', 'Tirunelveli', 'Palayamkottai', 0, '["athletics","badminton","archery"]', 'badminton', 'coach', 'Demo women-in-sports mentor supporting rural school athletes.', 'Badminton Footwork, Youth Athletics & Archery', 'coach-meena-demo')
            """,
            (coach2_id,),
        )

        # 4. Demo Sports Facilities across Tamil Nadu (prioritizing free & govt-supported)
        facilities_spec = [
            (
                owner_id, "Madurai Public Athletics Ground [DEMO]", "Athletics Track", "Madurai", "Madurai North",
                "Near Race Course Road, Madurai (Illustrative Demo Location)", 9.9362, 78.1338,
                ["athletics", "football", "kabaddi", "kho-kho"], ["400m clay/track lane", "Long jump pit", "Goal posts", "Basic cones"],
                "5:30 AM - 9:00 AM, 4:00 PM - 7:30 PM", "Not listed (demo entry)", "free", "Free public access", 1, 1,
                ["Step-free entrance", "Public drinking water", "Restrooms", "Women's morning slot"],
                "Demo listing illustrating a free government-supported athletics track in Madurai.",
            ),
            (
                owner_id, "Melur Block Rural Sports Ground [DEMO]", "Football Ground", "Madurai", "Melur",
                "Melur Panchayat Ground, Madurai District (Illustrative Demo)", 10.0309, 78.3383,
                ["football", "volleyball", "kabaddi", "athletics"], ["Open ground", "Volleyball net poles"],
                "6:00 AM - 7:00 PM", "Not listed (demo entry)", "free", "Free community access", 1, 1,
                ["Step-free entrance", "Open seating"],
                "Demo listing showing how village/taluk-level free grounds appear on the map.",
            ),
            (
                owner_id, "Chennai Public Aquatic Complex [DEMO]", "Swimming Pool", "Chennai", "Egmore",
                "Egmore Sports Zone, Chennai (Illustrative Demo)", 13.0764, 80.2621,
                ["swimming", "triathlon"], ["50m lanes", "Starting blocks", "Life vests", "Kickboards"],
                "6:00 AM - 10:00 AM, 3:30 PM - 7:00 PM", "Not listed (demo entry)", "low_cost", "Illustrative subsidized public tariff (verify locally)", 0, 1,
                ["Ramp access", "Separate changing rooms", "First-aid station", "Adaptive swim hours"],
                "Demo government-supported aquatic training centre listing.",
            ),
            (
                owner_id, "Coimbatore District Multi-Sport Hostel Hub [DEMO]", "Government Sports Hostel", "Coimbatore", "Coimbatore South",
                "Race Course Sports Precinct, Coimbatore (Illustrative Demo)", 10.9998, 76.9765,
                ["athletics", "basketball", "volleyball", "badminton", "hockey"], ["Indoor courts", "Basketball court", "Hostel study room", "Basic gym"],
                "5:30 AM - 8:00 PM", "Not listed (demo entry)", "free", "Free for selected hostel trainees", 1, 1,
                ["Wheelchair accessible entry", "Accessible restrooms", "Hostel dining", "Separate girls wing"],
                "Illustrative government sports hostel entry demonstrating eligibility-based free access.",
            ),
            (
                owner_id, "Pollachi Community Badminton Hall [DEMO]", "Badminton Court", "Coimbatore", "Pollachi",
                "Town Hall Area, Pollachi (Illustrative Demo)", 10.6589, 77.0082,
                ["badminton", "table-tennis"], ["2 indoor courts", "TT table", "Loaner rackets for beginners"],
                "6:00 AM - 9:00 PM", "Not listed (demo entry)", "low_cost", "Low-cost community pass (verify locally)", 0, 0,
                ["Level flooring", "Seating gallery"],
                "Demo community hall supporting affordable youth racket sports.",
            ),
            (
                owner_id, "Tirunelveli Youth Athletics & Hockey Complex [DEMO]", "Public Sports Facility", "Tirunelveli", "Palayamkottai",
                "Palayamkottai Sports Area, Tirunelveli (Illustrative Demo)", 8.7186, 77.7377,
                ["athletics", "hockey", "football", "boxing"], ["Synthetic lane access", "Hockey turf area", "Boxing bag rack"],
                "5:30 AM - 9:30 AM, 4:00 PM - 8:00 PM", "Not listed (demo entry)", "free", "Free public morning/evening hours", 1, 1,
                ["Step-free gates", "Accessible restrooms", "Drinking water"],
                "Demo multi-discipline district complex in southern Tamil Nadu.",
            ),
            (
                owner_id, "Thanjavur Grassroots Weightlifting Centre [DEMO]", "Gym", "Thanjavur", "Kumbakonam",
                "Kumbakonam Municipal Complex (Illustrative Demo)", 10.9602, 79.3845,
                ["weightlifting", "wrestling", "boxing"], ["Barbells & bumper plates", "Squat rack", "Wrestling mats"],
                "5:30 AM - 8:30 AM, 4:30 PM - 7:30 PM", "Not listed (demo entry)", "free", "Free for registered youth athletes", 1, 1,
                ["Ground-floor entry", "First-aid kit"],
                "Demo district strength & combat training facility.",
            ),
            (
                owner_id, "Dharmapuri Archery & Fitness Ground [DEMO]", "Public Sports Facility", "Dharmapuri", "Pennagaram",
                "Pennagaram Taluk Ground (Illustrative Demo)", 12.1319, 77.8996,
                ["archery", "athletics", "kho-kho"], ["Target butts (session hours)", "Open running lane"],
                "6:00 AM - 9:00 AM, 4:00 PM - 6:30 PM", "Not listed (demo entry)", "free", "Free rural community ground", 1, 1,
                ["Open flat access", "Shade pavilion"],
                "Demo rural precision-sport training hub.",
            ),
            (
                owner_id, "Salem Wrestling & Boxing Akhada [DEMO]", "Boxing Training Centre", "Salem", "Mettur",
                "Mettur Sports Colony (Illustrative Demo)", 11.7863, 77.8008,
                ["boxing", "wrestling", "kabaddi"], ["Heavy bags", "Sparring mats", "Skipping ropes"],
                "5:30 AM - 8:30 AM, 4:30 PM - 7:30 PM", "Not listed (demo entry)", "low_cost", "Subsidized youth coaching", 0, 1,
                ["Ground-floor access", "Drinking water"],
                "Demo combat-sports academy prioritizing affordable youth access.",
            ),
            (
                owner_id, "Trichy Open Basketball & Tennis Court [DEMO]", "Basketball Court", "Tiruchirappalli", "Srirangam",
                "Srirangam Municipal Park (Illustrative Demo)", 10.8624, 78.6932,
                ["basketball", "tennis", "volleyball"], ["Outdoor hoops", "Practice wall", "Evening floodlights"],
                "5:30 AM - 9:00 PM", "Not listed (demo entry)", "free", "Free municipal access", 1, 1,
                ["Wide paved entrance", "Floodlights for safety"],
                "Demo evening-lit public court accessible to students and working youth.",
            ),
            (
                owner_id, "Kancheepuram Coastal Surf & Beach Run Hub [DEMO]", "Private Sports Academy", "Chengalpattu", "Tiruporur",
                "Coastal Road Area (Illustrative Demo)", 12.7318, 80.2478,
                ["surfing", "athletics", "swimming"], ["Beginner foam boards", "Beach agility cones"],
                "6:00 AM - 11:00 AM", "Not listed (demo entry)", "moderate", "Sliding-scale youth scholarships available (demo)", 0, 0,
                ["Beach mat access"],
                "Demo coastal academy highlighting community youth surfing slots.",
            ),
            (
                owner_id, "Ramanathapuram Rural Track & Kabaddi Arena [DEMO]", "Athletics Track", "Ramanathapuram", "Paramakudi",
                "Paramakudi Town Stadium Area (Illustrative Demo)", 9.5453, 78.5906,
                ["athletics", "kabaddi", "volleyball", "kho-kho"], ["Unpaved 400m loop", "Kabaddi clay court"],
                "5:30 AM - 8:30 AM, 4:00 PM - 7:00 PM", "Not listed (demo entry)", "free", "Free public access", 1, 1,
                ["Step-free entrance", "Open seating"],
                "Demo grassroots stadium supporting rural youth in southern coastal districts.",
            ),
        ]
        fac_ids = []
        for f in facilities_spec:
            cur = conn.execute(
                """
                INSERT INTO facilities (
                    owner_id, name, facility_type, state, district, taluk, address,
                    lat, lng, sports, equipment_available, opening_hours, contact_phone,
                    price_tier, price_details, is_free, is_govt_supported, accessibility_features,
                    description, verification_status, is_demo
                ) VALUES (?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'demo', 1)
                """,
                (
                    f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7],
                    jdump(f[8]), jdump(f[9]), f[10], f[11], f[12], f[13], f[14], f[15],
                    jdump(f[16]), f[17],
                ),
            )
            fac_ids.append(int(cur.lastrowid))

        # Reviews
        conn.execute(
            "INSERT INTO facility_reviews (facility_id, user_id, rating, comment) VALUES (?, ?, 5, 'Illustrative review: Clean morning track and welcoming rural runners. [DEMO]')",
            (fac_ids[0], athlete_ids[0][0]),
        )
        conn.execute(
            "INSERT INTO facility_reviews (facility_id, user_id, rating, comment) VALUES (?, ?, 4, 'Illustrative review: Helpful evening lights and free court access. [DEMO]')",
            (fac_ids[9], athlete_ids[1][0]),
        )

        # 5. Demo Competitions across Village → State → National levels
        competitions_spec = [
            (org_id, "Keelavalavu Village Sports Day [DEMO]", "athletics", "village", "Madurai", "Melur", "Melur Panchayat Ground", "2027-01-18", "2027-01-12", "Open to local village & school youth", "U-19", "Open", 0, "Free entry"),
            (org_id, "Melur Taluk Track & Kabaddi Trials [DEMO]", "athletics", "taluk", "Madurai", "Melur", "Taluk Stadium (Demo)", "2027-02-05", "2027-01-28", "Taluk residents & school students", "U-21", "Open", 0, "Free entry"),
            (org_id, "Madurai District Grassroots Athletics Meet [DEMO]", "athletics", "district", "Madurai", "Madurai North", "Race Course Ground (Demo)", "2027-02-22", "2027-02-14", "Age proof & school/club ID", "U-20", "All Categories", 0, "Free for rural/govt school athletes"),
            (org_id, "Coimbatore Open Youth Badminton Cup [DEMO]", "badminton", "district", "Coimbatore", "Pollachi", "Pollachi Community Hall (Demo)", "2027-03-08", "2027-02-26", "District school & college players", "U-19", "Girls & Boys", 50, "Illustrative fee waiver available for rural athletes"),
            (org_id, "Delta Region Strength & Weightlifting Open [DEMO]", "weightlifting", "regional", "Thanjavur", "Kumbakonam", "Municipal Complex (Demo)", "2027-03-20", "2027-03-10", "Regional club lifters", "Open", "Men & Women", 0, "Free registration (demo)"),
            (org_id, "Tamil Nadu Rural Talent Invitational [DEMO]", "athletics", "state", "Chennai", "Egmore", "Central Athletics Arena (Demo)", "2027-04-12", "2027-03-31", "District meet top performers", "U-21", "Open", 0, "Travel grant info on organizer notice"),
            (org_id, "Southern Coastal Swimming Time Trial [DEMO]", "swimming", "regional", "Chennai", "Egmore", "Aquatic Complex (Demo)", "2027-04-25", "2027-04-15", "Registered district swimmers", "U-19", "Open", 100, "Demo entry fee waived for BPL students"),
            (org_id, "Inter-District Girls Archery Challenge [DEMO]", "archery", "state", "Dharmapuri", "Pennagaram", "Dharmapuri Ground (Demo)", "2027-05-09", "2027-04-28", "Female archers U-17 / U-21", "U-21", "Female", 0, "Free entry"),
        ]
        comp_ids = []
        for c in competitions_spec:
            cur = conn.execute(
                """
                INSERT INTO competitions (
                    organizer_id, name, sport_slug, level, state, district, taluk, venue,
                    event_date, registration_deadline, eligibility, age_category, gender_category,
                    fee_amount, fee_notes, contact_info, description, status, is_demo
                ) VALUES (?, ?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'organizer@athletix.demo (DEMO)', 'Illustrative demo competition for exploring registration & verification workflows.', 'upcoming', 1)
                """,
                c,
            )
            comp_ids.append(int(cur.lastrowid))

        # Demo registrations (showing progression Village -> District -> State)
        conn.execute(
            "INSERT INTO competition_registrations (competition_id, athlete_id, status, category) VALUES (?, ?, 'approved', '100m Sprint')",
            (comp_ids[2], athlete_ids[0][0]),
        )
        conn.execute(
            "INSERT INTO competition_registrations (competition_id, athlete_id, status, category) VALUES (?, ?, 'approved', '100m Sprint')",
            (comp_ids[5], athlete_ids[1][0]),
        )
        conn.execute(
            "INSERT INTO competition_registrations (competition_id, athlete_id, status, category) VALUES (?, ?, 'applied', 'U-19 Singles')",
            (comp_ids[3], athlete_ids[3][0]),
        )
        conn.execute(
            "INSERT INTO competition_registrations (competition_id, athlete_id, status, category) VALUES (?, ?, 'approved', 'Total Lift')",
            (comp_ids[4], athlete_ids[2][0]),
        )

        # 6. Demo Leaderboard Results
        # STRICT: Only 'personal_best', 'local_record', 'district_record', 'state_record' with is_demo=1.
        # NEVER fabricate National / World / Olympic records!
        results_spec = [
            (comp_ids[2], athlete_ids[0][0], "athletics", "100m Sprint", 11.20, "11.20 s", "s", 0, 1, "district", "Madurai", "Melur", "Keelavalavu", "Male", "U-20", "2026", "district_record", "verified", org_id),
            (comp_ids[2], athlete_ids[6][0], "athletics", "100m Sprint", 11.35, "11.35 s", "s", 0, 2, "state", "Chennai", "Egmore", "Egmore", "Male", "U-20", "2026", "personal_best", "verified", org_id),
            (comp_ids[1], athlete_ids[0][0], "athletics", "Long Jump", 6.42, "6.42 m", "m", 1, 1, "taluk", "Madurai", "Melur", "Keelavalavu", "Male", "U-20", "2026", "local_record", "verified", org_id),
            (comp_ids[5], athlete_ids[1][0], "athletics", "100m Sprint", 12.68, "12.68 s", "s", 0, 1, "state", "Tirunelveli", "Ambasamudram", "Papanasam", "Female", "U-19", "2026", "state_record", "verified", org_id),
            (comp_ids[5], athlete_ids[7][0], "athletics", "100m Sprint", 13.14, "13.14 s", "s", 0, 2, "district", "Ramanathapuram", "Paramakudi", "Emaneswaram", "Female", "U-19", "2026", "personal_best", "verified", org_id),
            (comp_ids[4], athlete_ids[2][0], "weightlifting", "Total (Snatch + C&J)", 215.0, "215 kg", "kg", 1, 1, "regional", "Thanjavur", "Kumbakonam", "Swamimalai", "Male", "Open", "2026", "district_record", "verified", org_id),
            (comp_ids[6], athlete_ids[4][0], "swimming", "100m Freestyle", 62.4, "62.40 s", "s", 0, 1, "regional", "Salem", "Mettur", "Kolathur", "Male", "U-19", "2026", "personal_best", "verified", org_id),
            (comp_ids[7], athlete_ids[5][0], "archery", "Recurve 70m", 612.0, "612 pts", "pts", 1, 1, "state", "Dharmapuri", "Pennagaram", "Hogenakkal", "Female", "U-21", "2026", "personal_best", "verified", org_id),
            # Unverified / athlete-submitted demo entry (strictly separated in UI & API!)
            (None, athlete_ids[0][0], "athletics", "100m Sprint", 11.08, "11.08 s", "s", 0, None, "village", "Madurai", "Melur", "Keelavalavu", "Male", "U-20", "2026", "personal_best", "unverified", None),
            (None, athlete_ids[3][0], "badminton", "Women's Singles", 21.0, "21 pts (match high)", "pts", 1, None, "district", "Coimbatore", "Pollachi", "Anaimalai", "Female", "U-19", "2026", "personal_best", "pending", None),
        ]
        for r in results_spec:
            conn.execute(
                """
                INSERT INTO competition_results (
                    competition_id, athlete_id, sport_slug, event_discipline,
                    score_value, score_display, unit, higher_is_better, rank_position,
                    level, state, district, taluk, village, gender_category, age_category,
                    season, record_tier, verification_status, verified_by, notes, is_demo
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Tamil Nadu', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Illustrative DEMO value — not an official real-world record.', 1)
                """,
                r,
            )

        # Demo achievements
        conn.execute(
            """
            INSERT INTO achievements (athlete_id, title, sport_slug, event_name, level, date_achieved, medal, issuer, verification_status, verified_by, is_demo)
            VALUES (?, '100m Sprint Finalist [DEMO]', 'athletics', 'Madurai District Grassroots Meet [DEMO]', 'district', '2026-08-14', 'Gold', 'ATHLETIX Demo Verifier', 'verified', ?, 1)
            """,
            (athlete_ids[0][0], org_id),
        )
        conn.execute(
            """
            INSERT INTO achievements (athlete_id, title, sport_slug, event_name, level, date_achieved, medal, issuer, verification_status, verified_by, is_demo)
            VALUES (?, 'Women 100m Sprint Standout [DEMO]', 'athletics', 'TN Rural Talent Meet [DEMO]', 'state', '2026-09-02', 'Gold', 'ATHLETIX Demo Verifier', 'verified', ?, 1)
            """,
            (athlete_ids[1][0], org_id),
        )

        # Demo training sessions for live dashboard charts
        sessions = [
            (athlete_ids[0][0], "athletics", "Sprint Mechanics & A-Skips", 40, "2026-12-18", 7),
            (athlete_ids[0][0], "athletics", "Hill Strides & Core Planks", 45, "2026-12-20", 8),
            (athlete_ids[0][0], "athletics", "Mobility & Active Recovery Jog", 30, "2026-12-21", 4),
            (athlete_ids[0][0], "athletics", "Flying 30m Acceleration Drills", 50, "2026-12-23", 8),
            (athlete_ids[1][0], "athletics", "Start Block Drive Practice", 45, "2026-12-22", 7),
        ]
        for s in sessions:
            conn.execute(
                """
                INSERT INTO training_sessions (athlete_id, sport_slug, drill_name, duration_minutes, completed_date, rpe, notes, status)
                VALUES (?, ?, ?, ?, ?, ?, 'Demo logged session', 'completed')
                """,
                s,
            )

        # 7. Real Official Government Reference Scholarships & Schemes
        # (NO invented deadlines — links directly to official government portals!)
        scholarships_spec = [
            (
                admin_id,
                "Khelo India Athlete Development & Scholarship Scheme",
                "Government Scholarship",
                "Sports Authority of India (MYAS)",
                "Talented young Indian athletes identified through Khelo India Youth/University Games & accredited academies. Check official portal for age & discipline rules.",
                "Financial assistance, coaching, sports science & academy support for selected athletes (see current official guidelines).",
                "All India",
                1,
                "Check official portal for active cycle & deadlines",
                "https://youth.kheloindia.gov.in",
                "https://kheloindia.gov.in",
                "official_reference",
                0,
            ),
            (
                admin_id,
                "SDAT Sports Hostels & Centre of Excellence Admissions",
                "Sports Hostel",
                "Sports Development Authority of Tamil Nadu (SDAT)",
                "Tamil Nadu school/college athletes meeting state selection trial criteria across notified disciplines.",
                "Subsidized/free residential training, nutrition, academic linkage, and coaching support at SDAT hostels.",
                "Tamil Nadu",
                1,
                "Selection trial notifications published annually on official portal",
                "https://tntalent.sdat.in",
                "https://sdat.tn.gov.in",
                "official_reference",
                0,
            ),
            (
                admin_id,
                "SDAT Online Services & State Sports Schemes",
                "State Scheme",
                "Sports Development Authority of Tamil Nadu (SDAT)",
                "Registered Tamil Nadu athletes, medal winners, and eligible sports students.",
                "Access state cash incentives, sports services, and online scheme applications.",
                "Tamil Nadu",
                1,
                "Verify active scheme windows on SDAT Online Services",
                "https://sdatservices.tn.gov.in",
                "https://sdat.tn.gov.in",
                "official_reference",
                0,
            ),
            (
                admin_id,
                "Target Olympic Podium Scheme (TOPS) — Development & Core",
                "Elite Sponsorship",
                "Sports Authority of India (SAI)",
                "High-potential national/international Olympic & Paralympic athletes identified by selection committees.",
                "Customized international coaching, equipment, sports medicine, and stipend support.",
                "All India",
                0,
                "Rolling committee selection — see SAI portal",
                "https://sportsauthorityofindia.nic.in",
                "https://sportsauthorityofindia.nic.in",
                "official_reference",
                0,
            ),
            (
                admin_id,
                "MYAS National Sports Awards & Cash Incentive Portal",
                "Financial Support",
                "Ministry of Youth Affairs and Sports (MYAS)",
                "Recognized national and international medalists meeting ministry eligibility norms.",
                "Direct Benefit Transfer incentives, pensions, and sports award nominations.",
                "All India",
                1,
                "Check portal notification schedule",
                "https://www.dbtyas-sports.gov.in",
                "https://yas.gov.in",
                "official_reference",
                0,
            ),
            (
                admin_id,
                "National Scholarship Portal (NSP) — Central Schemes",
                "Education & Sports Support",
                "Government of India",
                "Economically disadvantaged students including eligible rural youth applying under central scholarships.",
                "Central financial aid supporting education continuity alongside athletic training.",
                "All India",
                1,
                "Check NSP calendar for active application dates",
                "https://scholarships.gov.in",
                "https://scholarships.gov.in",
                "official_reference",
                0,
            ),
        ]
        for sch in scholarships_spec:
            conn.execute(
                """
                INSERT INTO scholarships (
                    publisher_id, title, category, organization, eligibility, benefits,
                    state_focus, rural_priority, deadline_text, application_url, source_url,
                    verification_status, is_demo
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                sch,
            )

        # 8. Sports For Everyone — COMMUNITY DONATION DEMO templates (NO fake prices or fake retail SKUs!)
        donation_spec = [
            (
                coach_id, "Gently Used Running Shoes — Size UK 8 [DEMO DONATION]", "Running Shoes", "athletics",
                "Unbranded / Community Donation", "donated", None, None, 1, 0,
                "Delta Grassroots Academy [DEMO]", "academy", "Madurai", "academy@athletix.demo (DEMO)",
                {"size": "UK 8", "usage": "Light track practice", "best_for": "Sprint & road beginners"},
                None, "Sample donation listing demonstrating the SPORTS FOR EVERYONE free request flow. No monetary charge.", 1,
            ),
            (
                coach2_id, "Junior Badminton Rackets (Pair) [DEMO DONATION]", "Badminton Rackets", "badminton",
                "Community Loaner Kit", "donated", None, None, 1, 0,
                "Coach Meena S. [DEMO]", "coach", "Tirunelveli", "coach.meena@athletix.demo (DEMO)",
                {"weight": "Standard aluminium/steel", "includes": "2 rackets + cover"},
                None, "Illustrative free equipment donation request item for school students from rural taluks.", 1,
            ),
            (
                academy_id, "Size 5 Training Football [DEMO DONATION]", "Footballs", "football",
                "Community Club Donation", "donated", None, None, 1, 0,
                "Delta Grassroots Academy [DEMO]", "academy", "Thanjavur", "academy@athletix.demo (DEMO)",
                {"size": "Size 5", "surface": "Grass & hard ground"},
                None, "Illustrative donated team ball for village youth football squads.", 1,
            ),
            (
                owner_id, "Beginner Resistance Bands & Skipping Rope Kit [DEMO DONATION]", "Fitness Equipment", "athletics",
                "Community Conditioning Kit", "donated", None, None, 1, 0,
                "District Ground Manager [DEMO]", "facility_owner", "Ramanathapuram", "facility@athletix.demo (DEMO)",
                {"items": "Skipping rope + light resistance band", "level": "Beginner"},
                None, "Illustrative zero-cost home conditioning kit prioritizing financially disadvantaged athletes.", 1,
            ),
        ]
        for g in donation_spec:
            conn.execute(
                """
                INSERT INTO gear_listings (
                    seller_id, title, category, sport_slug, brand, condition, price_inr,
                    original_price_inr, is_donation, is_subsidized, seller_name, seller_type,
                    district, contact_info, specs_json, external_url, description, is_demo, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
                """,
                (
                    g[0], g[1], g[2], g[3], g[4], g[5], g[6], g[7], g[8], g[9],
                    g[10], g[11], g[12], g[13], jdump(g[14]), g[15], g[16], g[17],
                ),
            )
