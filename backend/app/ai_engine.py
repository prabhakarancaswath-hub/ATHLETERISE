"""
AI Personal Coach & Multilingual Chatbot Engine.
- Uses Gemini API (via server-side HTTP call) when GEMINI_API_KEY is configured in backend .env.
- Never exposes API keys to the frontend.
- Gracefully falls back to a comprehensive sport-specific, age-safe, multilingual
  Smart Local Coach Engine (English / Tamil / Hindi) with live database grounding.
"""

import json
from typing import Any, Optional

import httpx

from .config import GEMINI_API_KEY, GEMINI_MODEL

DRILL_LIBRARY: dict[str, dict[str, list[dict[str, Any]]]] = {
    "athletics": {
        "beginner": [
            {"name": "Dynamic Warm-Up & Mobility", "duration": "10 min", "steps": ["Light 400m easy jog", "Leg swings (10 each leg)", "High-knee marches and ankle circles"]},
            {"name": "Running Form A-Skips & B-Skips", "duration": "12 min", "steps": ["Keep torso tall and shoulders relaxed", "Drive knee to hip height, land softly under center of mass", "2 x 30m A-skips, 2 x 30m B-skips with walk-back recovery"]},
            {"name": "Easy Strides (70% Effort)", "duration": "10 min", "steps": ["4 x 60m smooth relaxed strides", "Focus on cheek-to-hip arm swing", "Full 90-second walk recovery between reps"]},
            {"name": "Core & Cool-Down", "duration": "10 min", "steps": ["2 x 30s forearm planks", "2 x 12 bodyweight squats", "Calf, hamstring, and hip-flexor gentle stretches"]},
        ],
        "intermediate": [
            {"name": "Sprint Prep & Wicket Drills", "duration": "15 min", "steps": ["Easy jog + dynamic hip openers", "3 x 30m wicket runs focusing on upright posture", "2 x 20m fast-leg drills"]},
            {"name": "Acceleration Mechanics", "duration": "20 min", "steps": ["5 x 30m standing or 3-point starts (90% effort)", "Keep eyes down first 10m, rise smoothly", "Full 3 min rest per rep for quality"]},
            {"name": "Agility Ladder / Cone Shuttles", "duration": "12 min", "steps": ["4 x 5-10-5 shuttle or cone zig-zag", "Stay on balls of feet, drive arms through turns"]},
            {"name": "Strength & Recovery", "duration": "13 min", "steps": ["3 x 10 split squats per leg", "3 x 40s plank variations", "Cool-down jog + static stretching"]},
        ],
        "advanced": [
            {"name": "Speed-Endurance & Flying Sprints", "duration": "25 min", "steps": ["Thorough 15 min activation warm-up", "4 x 20m fly sprints (20m build-up) with 4 min rest", "2 x 150m smooth tempo at 85-90% effort"]},
            {"name": "Plyometrics (Low Volume, High Focus)", "duration": "15 min", "steps": ["3 x 5 broad jumps focusing on soft landing", "3 x 6 alternating bounds (stop if form drops)"]},
            {"name": "Core Stability & Cooldown", "duration": "15 min", "steps": ["Dead bugs 3 x 10 each side", "Single-leg glute bridges 3 x 12", "10 min easy cooldown + hydration"]},
        ],
    },
    "football": {
        "beginner": [
            {"name": "Ball Familiarity Warm-Up", "duration": "10 min", "steps": ["Sole taps (3 x 30s)", "Inside-to-inside pendulum touches (3 x 30s)", "Light jog around cones"]},
            {"name": "Wall Passing & First Touch", "duration": "15 min", "steps": ["50 right-foot inside passes against wall", "50 left-foot passes focusing on locked ankle", "Cushion return pass out of your feet"]},
            {"name": "Dribbling Cone Slalom", "duration": "12 min", "steps": ["Place 6 cones/bottles 2m apart", "Weave using inside and outside of both feet", "Keep head scanning up every 3 touches"]},
            {"name": "Bodyweight Conditioning", "duration": "10 min", "steps": ["2 x 12 squats", "2 x 10 push-ups", "Hip & hamstring stretch"]},
        ],
        "intermediate": [
            {"name": "First-Touch Turn Combos", "duration": "15 min", "steps": ["Pass to wall, receive across body and turn", "Alternate outside cut, Cruyff turn, and step-over"]},
            {"name": "Change-of-Pace Dribbling", "duration": "15 min", "steps": ["Dribble slowly for 10m, explode past cone for 10m", "Repeat 6 sets with jog recovery"]},
            {"name": "Short-Pass Accuracy & Agility", "duration": "15 min", "steps": ["Set two target gates 12m away", "Pass through gates under 3-second decision rhythm"]},
            {"name": "Core & Match Stamina", "duration": "15 min", "steps": ["4 x 100m interval runs at 80% effort", "Plank + side plank circuit"]},
        ],
        "advanced": [
            {"name": "High-Tempo Ball Mastery & Pressing", "duration": "20 min", "steps": ["Two-touch wall sequence with 180-degree check", "High-intensity 15m recovery sprints between sets"]},
            {"name": "Finishing / Long-Pass Precision", "duration": "20 min", "steps": ["Controlled driven passes hitting target zone", "One-touch shooting off angled self-feed"]},
            {"name": "Mobility & Hamstring Care", "duration": "15 min", "steps": ["Nordic/glute-bridge holds", "Hip mobility flow + cooldown"]},
        ],
    },
    "badminton": {
        "beginner": [
            {"name": "Shadow Footwork Basics", "duration": "12 min", "steps": ["Start at center base with split-step bounce", "Step to 4 court corners using lunge + chassé", "Recover to center after every corner"]},
            {"name": "Racket Grip & Wall Drives", "duration": "12 min", "steps": ["Check relaxed forehand V-grip", "Hit 2 x 40 continuous wall rallies focusing on racket preparation"]},
            {"name": "Serve Consistency", "duration": "10 min", "steps": ["20 low backhand serves aiming just over net height", "20 high forehand serves deep to rear line"]},
            {"name": "Balance & Stretch", "duration": "10 min", "steps": ["Single-leg balance holds (30s each)", "Shoulder & forearm stretches"]},
        ],
        "intermediate": [
            {"name": "6-Corner Split-Step Shadow", "duration": "18 min", "steps": ["3 sets x 2 minutes random corner calls", "Explode off split step, maintain upright torso on front lunges"]},
            {"name": "Overhead Swing Mechanics", "duration": "15 min", "steps": ["Sideways stance, non-racket arm points upward", "Pronate forearm smoothly through contact point"]},
            {"name": "Explosive Leg Conditioning", "duration": "15 min", "steps": ["3 x 10 lunges per leg", "Skipping rope: 3 x 2 min steady rhythm"]},
        ],
        "advanced": [
            {"name": "Multi-Shuttle Speed Shadow", "duration": "25 min", "steps": ["High-intensity 45s work / 45s rest x 8 sets", "Combine net kill recovery into jump-out rear-court clear"]},
            {"name": "Deception & Drive Flat Drills", "duration": "20 min", "steps": ["Fast forearm/backhand thumb grip transitions", "Controlled net tumbling follow-through"]},
            {"name": "Shoulder Prehab & Cooldown", "duration": "15 min", "steps": ["External rotations with light band", "Full lower-body & wrist mobility"]},
        ],
    },
    "general": {
        "beginner": [
            {"name": "Warm-Up", "duration": "8 min", "steps": ["March in place / light jog", "Arm circles, torso twists, hip openers"]},
            {"name": "Foundational Strength Circuit", "duration": "18 min", "steps": ["2 x 8-12 squats (full control)", "2 x 6-10 push-ups (knees option OK)", "2 x 25s forearm plank", "2 x 8 inverted rows / pull-up negatives"]},
            {"name": "Light Cardio & Mobility", "duration": "10 min", "steps": ["Brisk walking or easy skipping (5 min)", "Full-body static stretch"]},
        ],
        "intermediate": [
            {"name": "Dynamic Mobility Prep", "duration": "10 min", "steps": ["World's greatest stretch", "Glute bridges", "Jumping jacks"]},
            {"name": "Calisthenics Circuit (3 Rounds)", "duration": "25 min", "steps": ["15 bodyweight squats", "12 push-ups", "6-10 pull-ups (or band-assisted)", "45s plank", "Rest 90s between rounds"]},
            {"name": "Agility & Cool-Down", "duration": "12 min", "steps": ["4 x 20m shuttle runs", "Hamstring, quad, and shoulder stretches"]},
        ],
        "advanced": [
            {"name": "Power & Stability Prep", "duration": "12 min", "steps": ["Skipping rope 3 min", "Scapular pull-ups & hip mobility"]},
            {"name": "Performance Circuit (4 Rounds)", "duration": "30 min", "steps": ["12 Bulgarian split squats per leg", "15 tempo push-ups", "8-12 strict pull-ups", "60s hollow/plank hold"]},
            {"name": "Recovery Protocol", "duration": "12 min", "steps": ["Easy walk + breath down-regulation", "Targeted foam roll / stretch"]},
        ],
    },
}


def build_local_training_plan(
    sport_slug: str,
    experience_level: str,
    weekly_days: int,
    age: Optional[int],
    available_equipment: str,
    goal: str,
) -> dict[str, Any]:
    level = experience_level if experience_level in ("beginner", "intermediate", "advanced") else "beginner"
    # Age safety cap: keep younger athletes (<15) strictly moderate load
    is_youth = age is not None and age < 15
    if is_youth and level == "advanced":
        level = "intermediate"
    safe_days = max(3, min(6, weekly_days or 4))

    sport_key = sport_slug if sport_slug in DRILL_LIBRARY else "general"
    core_drills = DRILL_LIBRARY[sport_key][level]
    general_drills = DRILL_LIBRARY["general"][level]

    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    training_indices = {
        3: [0, 2, 4],
        4: [0, 1, 3, 5],
        5: [0, 1, 2, 4, 5],
        6: [0, 1, 2, 3, 4, 5],
    }[safe_days]

    schedule = []
    session_num = 0
    for idx, day_name in enumerate(day_names):
        if idx in training_indices:
            session_num += 1
            if session_num % 2 == 1:
                focus = f"{sport_slug.replace('-', ' ').title()} Technique & Skill Session"
                drills = core_drills
            else:
                focus = "Strength, Agility & Injury-Prevention Session"
                drills = general_drills
            if session_num == safe_days:
                focus = "Active Recovery, Mobility & Light Skill Review"
                drills = [
                    {"name": "Gentle Aerobic Flush", "duration": "15 min", "steps": ["Easy walk or light jog (RPE 3-4/10)", "Focus on relaxed breathing"]},
                    {"name": "Mobility Flow", "duration": "15 min", "steps": ["Hip flexors, hamstrings, calves, thoracic spine", "Hold each stretch 30 seconds smoothly"]},
                ]
            schedule.append(
                {
                    "day": day_name,
                    "type": "recovery_active" if session_num == safe_days else "training",
                    "focus": focus,
                    "estimated_minutes": 40 if is_youth else (45 if level == "beginner" else 55),
                    "intensity": "Easy (RPE 3-4)" if session_num == safe_days else ("Moderate (RPE 5-6)" if level == "beginner" else "Challenging (RPE 7-8)"),
                    "drills": drills,
                }
            )
        else:
            schedule.append(
                {
                    "day": day_name,
                    "type": "rest",
                    "focus": "Full Rest & Recovery",
                    "estimated_minutes": 0,
                    "intensity": "Rest",
                    "drills": [
                        {"name": "Recovery Checklist", "duration": "All day", "steps": ["Aim for 8+ hours of sleep", "Stay hydrated and eat balanced home meals", "Avoid heavy sprinting or lifting if sore"]},
                    ],
                }
            )

    youth_note = (
        " Youth safety adaptation applied: training volume is kept moderate to support healthy growth."
        if is_youth
        else ""
    )
    equip_note = f" Equipment adapted for: {available_equipment or 'minimal / bodyweight only'}."
    safety_notes = (
        "This AI-generated plan provides general training assistance—not medical advice or certified coaching. "
        "Always warm up thoroughly, increase intensity gradually (no more than ~10% per week), prioritize sleep and hydration, "
        "and stop immediately if you feel sharp pain, dizziness, or chest discomfort."
        + youth_note
        + equip_note
    )

    return {
        "title": f"{sport_slug.replace('-', ' ').title()} — {level.title()} Weekly Plan ({safe_days} Days)",
        "schedule": schedule,
        "safety_notes": safety_notes,
        "goal": goal or "Build consistent fundamentals, fitness, and competition readiness.",
        "generated_by": "smart_local_engine",
    }


async def generate_training_plan_ai(
    sport_slug: str,
    experience_level: str,
    weekly_days: int,
    age: Optional[int],
    available_equipment: str,
    goal: str,
) -> dict[str, Any]:
    local_plan = build_local_training_plan(sport_slug, experience_level, weekly_days, age, available_equipment, goal)
    if not GEMINI_API_KEY:
        return local_plan

    prompt = (
        f"Create a safe 7-day sports training schedule in strict JSON only for an athlete.\n"
        f"Sport: {sport_slug}\nExperience: {experience_level}\nAge: {age or 'unspecified'}\n"
        f"Training days per week: {weekly_days}\nEquipment available: {available_equipment or 'minimal bodyweight'}\n"
        f"Goal: {goal or 'general improvement'}\n"
        f"Include rest/recovery days, step-by-step drills, realistic safe loads (especially for youth), and clear safety notes.\n"
        f"Return JSON with exact keys: title (string), safety_notes (string), schedule (array of 7 objects with day, type ('training'|'rest'|'recovery_active'), focus, estimated_minutes, intensity, drills (array of objects with name, duration, steps (array of strings)))."
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                url,
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.4},
                },
            )
            if resp.status_code == 200:
                data = resp.json()
                raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
                parsed = json.loads(raw_text)
                if isinstance(parsed.get("schedule"), list) and len(parsed["schedule"]) >= 5:
                    return {
                        "title": parsed.get("title", local_plan["title"]),
                        "schedule": parsed["schedule"],
                        "safety_notes": parsed.get("safety_notes", local_plan["safety_notes"]),
                        "goal": goal or local_plan["goal"],
                        "generated_by": f"gemini:{GEMINI_MODEL}",
                    }
    except Exception:
        pass
    return local_plan


def _local_chatbot_reply(message: str, language: str, context: dict[str, Any]) -> str:
    msg = message.lower()
    district = context.get("district") or "your district"
    sport = (context.get("primary_sport") or "your sport").replace("-", " ").title()
    fac_lines = context.get("facilities_summary", "")
    comp_lines = context.get("competitions_summary", "")
    sch_lines = context.get("scholarships_summary", "")

    if language == "ta":
        if any(w in msg for w in ["ground", "facility", "place", "மய", "மைதான", "இடம்", "nearby"]):
            return (
                f"உங்கள் ({district}) பகுதிக்கு அருகிலுள்ள இலவச / அரசு ஆதரவு விளையாட்டு மைதானங்களை ATHLETIX 'Facilities' பக்கத்தில் வரைபடத்துடன் காணலாம்.\n\n"
                + (f"தளத்தில் உள்ள சில மாதிரி (DEMO) மைதானங்கள்:\n{fac_lines}\n\n" if fac_lines else "")
                + "ஆலோசனை: 'Free Only' மற்றும் 'Govt Supported' வடிகட்டிகளைப் பயன்படுத்தி செலவில்லாத பயிற்சி இடங்களைத் தேர்ந்தெடுக்கவும்."
            )
        if any(w in msg for w in ["scholarship", "money", "fund", "உதவித்தொகை", "ஸ்காலர்ஷிப்"]):
            return (
                "அரசு விளையாட்டு உதவித்தொகைகள் & விளையாட்டு விடுதி வாய்ப்புகள் ATHLETIX 'Scholarships' பக்கத்தில் அதிகாரப்பூர்வ இணையதள இணைப்புகளுடன் உள்ளன:\n"
                + (f"{sch_lines}\n\n" if sch_lines else "- Khelo India (kheloindia.gov.in)\n- SDAT Sports Hostels (tntalent.sdat.in)\n\n")
                + "முக்கியம்: எப்போதும் அதிகாரப்பூர்வ இணையதளத்தில் தற்போதைய கடைசித் தேதியைச் சரிபார்க்கவும்."
            )
        if any(w in msg for w in ["drill", "practice", "today", "பயிற்சி", "ஓட்ட", "run", "running", "speed"]):
            return (
                f"வணக்கம்! {sport} பயிற்சிக்கான இன்றைய எளிய & பாதுகாப்பான திட்டம்:\n"
                "1. 10 நிமிடம் Warm-up (மெதுவான ஓட்டம் + கை, கால் நீட்சிப் பயிற்சிகள்)\n"
                "2. 12 நிமிடம் நுட்பப் பயிற்சி (A-Skips / காலடி ஒருங்கிணைப்பு)\n"
                "3. 4 × 50m மிதமான வேக ஓட்டம் (முழு ஓய்வுக்குப் பின் மீண்டும்)\n"
                "4. 10 நிமிடம் Core (Plank 2×30s) + Cool-down நீட்சி\n\n"
                "பாதுகாப்பு: வலி அல்லது தலைசுற்றல் ஏற்பட்டால் உடனே நிறுத்தி ஓய்வு எடுக்கவும். மேலும் AI Coach பக்கத்தில் உங்கள் வாராந்திர திட்டத்தை உருவாக்குங்கள்!"
            )
        if any(w in msg for w in ["district", "competition", "state", "போட்டி", "மாவட்ட", "மாநில"]):
            return (
                "மாவட்ட மற்றும் மாநில அளவிலான போட்டிகளுக்குத் தயாராகும் படிகள்:\n"
                "1. முதலில் கிராம / தாலுகா அளவிலான போட்டிகளில் கலந்து அனுபவம் பெறுங்கள்.\n"
                "2. பிறப்பு/வயது சான்றிதழ், பள்ளி/கல்லூரி அடையாள அட்டை தயாராக வையுங்கள்.\n"
                "3. 'Competitions' பக்கத்தில் உங்கள் மாவட்டம் மற்றும் விளையாட்டுப் பிரிவைத் தேடிப் பதிவு செய்யுங்கள்.\n"
                + (f"\nவரவிருக்கும் சில (DEMO) போட்டிகள்:\n{comp_lines}" if comp_lines else "")
            )
        return (
            f"வணக்கம் சாம்பியன்! நான் உங்கள் ATHLETIX AI பயிற்சியாளர். {sport} பயிற்சி, "
            "தினசரி drills, அருகிலுள்ள இலவச மைதானங்கள், மாவட்ட/மாநில போட்டிகள், அரசு உதவித்தொகைகள் "
            "அல்லது குறைந்த விலை விளையாட்டு உபகரணங்கள் பற்றி எதையும் கேளுங்கள்!\n"
            "(குறிப்பு: தற்போது Smart Local Coach Engine இயங்குகிறது. Live Gemini API பயன்படுத்த GEMINI_API_KEY அமைக்கவும்.)"
        )

    if language == "hi":
        if any(w in msg for w in ["ground", "facility", "nearby", "मैदान", "जगह", "सुविधा"]):
            return (
                f"आप ({district}) के पास मुफ़्त और सरकारी सहायता प्राप्त खेल मैदानों को ATHLETIX के 'Facilities' मैप पर देख सकते हैं।\n\n"
                + (f"प्लेटफ़ॉर्म पर उपलब्ध कुछ DEMO स्थान:\n{fac_lines}\n\n" if fac_lines else "")
                + "सुझाव: 'Free Only' और 'Govt Supported' फ़िल्टर का उपयोग करें।"
            )
        if any(w in msg for w in ["scholarship", "fund", "money", "छात्रवृत्ति", "स्कॉलरशिप"]):
            return (
                "सरकारी खेल छात्रवृत्तियाँ और स्पोर्ट्स हॉस्टल योजनाएँ 'Scholarships' सेक्शन में आधिकारिक लिंक के साथ उपलब्ध हैं:\n"
                + (f"{sch_lines}\n\n" if sch_lines else "- Khelo India (kheloindia.gov.in)\n- SDAT Tamil Nadu (sdat.tn.gov.in)\n\n")
                + "कृपया हमेशा आधिकारिक पोर्टल पर अंतिम तिथि जांचें।"
            )
        if any(w in msg for w in ["drill", "practice", "today", "run", "running", "दौड़", "अभ्यास", "ट्रेनिंग"]):
            return (
                f"नमस्ते! {sport} के लिए आज का सुरक्षित अभ्यास प्लान:\n"
                "1. 10 मिनट Warm-up (हल्की जॉगिंग और डायनामिक स्ट्रेचिंग)\n"
                "2. 12 मिनट फॉर्म ड्रिल्स (A-Skips / संतुलित फुटवर्क)\n"
                "3. 4 × 50m कंट्रोल स्ट्राइड्स (हर रेप के बीच पूरा आराम)\n"
                "4. 10 मिनट Core (Plank 2×30s) + Cool-down\n\n"
                "सुरक्षा: तेज़ दर्द या थकान होने पर रुकें और पानी पीते रहें।"
            )
        if any(w in msg for w in ["district", "competition", "state", "प्रतियोगिता", "जिला", "राज्य"]):
            return (
                "जिला और राज्य स्तरीय प्रतियोगिताओं की तैयारी के चरण:\n"
                "1. पहले गांव/तालुका स्तर के मुकाबलों में भाग लें।\n"
                "2. आयु प्रमाण पत्र और स्कूल/क्लब आईडी तैयार रखें।\n"
                "3. 'Competitions' पेज पर अपनी श्रेणी खोजें और आवेदन ट्रैक करें।\n"
                + (f"\nआने वाली कुछ DEMO प्रतियोगिताएं:\n{comp_lines}" if comp_lines else "")
            )
        return (
            f"नमस्ते चैंपियन! मैं आपका ATHLETIX AI कोच हूँ। आप मुझसे {sport} ट्रेनिंग, "
            "दैनिक ड्रिल्स, नज़दीकी मुफ़्त मैदान, प्रतियोगिताएं, छात्रवृत्तियाँ या किफायती खेल उपकरणों के बारे में पूछ सकते हैं।\n"
            "(नोट: अभी Smart Local Coach Engine सक्रिय है; लाइव Gemini के लिए GEMINI_API_KEY सेट करें।)"
        )

    # English responses grounded in live SQLite data
    if any(w in msg for w in ["run", "sprint", "speed", "faster", "running"]):
        return (
            "Great goal! Here is a safe, high-impact way to improve your running & sprint speed:\n\n"
            "1. **Form first (2×/week):** Do 10 min of A-skips, B-skips, and relaxed 60m strides focusing on tall posture and landing softly under your hips.\n"
            "2. **True rest between fast reps:** Keep sprint reps short (20–40m) with 2–3 minutes of walking recovery so your technique stays crisp.\n"
            "3. **Build strength without a gym:** Bodyweight squats, split squats, calf raises, and forearm planks (2–3×/week).\n"
            "4. **Recover well:** Sleep 8+ hours, hydrate daily, and include at least 1–2 full rest days every week.\n\n"
            "Tip: Try the **AI Video Assistant** tab to check your running posture or squat consistency using your phone camera!"
        )
    if any(w in msg for w in ["district", "state", "prepare", "participate", "competition", "tournament"]):
        return (
            "Here is the proven pathway to compete at District and State levels:\n\n"
            "1. **Start local & track verified marks:** Compete in village/school/taluk meets first to build confidence and race experience.\n"
            "2. **Keep documents ready:** Age proof (birth certificate / Aadhaar / school bonafide), recent photo, and medical fitness note if requested.\n"
            "3. **Register early:** Open the **Competitions** module and filter by your district, age group, and sport.\n"
            "4. **Verify your records:** Always request organizer verification after a meet so your result enters the **Verified Leaderboard** tier.\n"
            + (f"\n**Upcoming Demo Listings in Platform:**\n{comp_lines}" if comp_lines else "")
        )
    if any(w in msg for w in ["drill", "today", "workout", "plan", "schedule"]):
        return (
            f"Here is a balanced today's drill session tailored toward **{sport}**:\n\n"
            "• **Warm-Up (10 min):** Easy jog + leg swings, arm circles, hip mobility.\n"
            "• **Skill Block (15 min):** Controlled technique drills (A-skips / ball mastery / shadow footwork based on your sport).\n"
            "• **Fitness Block (12 min):** 3 rounds of 10 squats, 8 push-ups, 30s plank (90s rest between rounds).\n"
            "• **Cool-Down (8 min):** Gentle walk + calf, hamstring, and shoulder stretch.\n\n"
            "Want a full 7-day plan matched to your age and available equipment? Open the **AI Coach → Generate Weekly Plan** tab!"
        )
    if any(w in msg for w in ["facility", "ground", "track", "pool", "court", "nearby", "where"]):
        return (
            f"You can explore nearby **free & government-supported** grounds on our interactive OpenStreetMap inside **Facilities** (centered around {district}).\n\n"
            + (f"**Sample Demo Facilities on Platform:**\n{fac_lines}\n\n" if fac_lines else "")
            + "Use the **Free Only** and **Govt Supported** toggles to prioritize zero-cost public training hubs and hostels."
        )
    if any(w in msg for w in ["scholarship", "hostel", "fund", "sponsor", "money", "financial", "sdat", "khelo"]):
        return (
            "ATHLETIX connects athletes to **official reference portals** for scholarships and sports hostels (always check official portals for active deadlines):\n\n"
            + (f"{sch_lines}\n\n" if sch_lines else "- Khelo India (`kheloindia.gov.in`)\n- SDAT Sports Hostels (`tntalent.sdat.in`)\n- SAI / TOPS (`sportsauthorityofindia.nic.in`)\n\n")
            + "Open the **Scholarships** module to filter by **Rural Priority** and state focus."
        )
    if any(w in msg for w in ["equipment", "gear", "shoes", "buy", "racket", "affordable", "donate", "free"]):
        return (
            "You never need expensive gear to start training! Check the **Gear Marketplace → SPORTS FOR EVERYONE** tab:\n\n"
            "• **Free Community Donations:** Request donated running shoes, rackets, footballs, or conditioning kits directly from coaches/academies.\n"
            "• **Essential Starter Kit:** For most sports, breathable clothes, safe footwear, and a water bottle are enough initially.\n"
            "• **Smart Buying Links:** Use our marketplace category guides to compare genuine retailers without fake listings or inflated prices."
        )
    return (
        f"Hey champion! I'm your ATHLETIX AI Training Assistant. I can help you with:\n\n"
        f"• Personalized **{sport}** drills & weekly plans\n"
        "• Preparing for **district & state competitions**\n"
        "• Finding **free nearby sports grounds & hostels**\n"
        "• Official **government scholarships** (Khelo India, SDAT, SAI)\n"
        "• **Affordable & donated sports gear**\n\n"
        "Ask any question in **English, Tamil, or Hindi**!\n"
        "_(Currently powered by the Smart Local Coach Engine — add `GEMINI_API_KEY` in `backend/.env` for live Gemini LLM answers.)_"
    )


async def generate_chatbot_reply(
    message: str,
    language: str,
    context: dict[str, Any],
    history: list[dict[str, str]],
) -> tuple[str, str]:
    lang = language if language in ("en", "ta", "hi") else "en"
    if not GEMINI_API_KEY:
        return _local_chatbot_reply(message, lang, context), "smart_local_engine"

    lang_label = {"en": "English", "ta": "Tamil (தமிழ்)", "hi": "Hindi (हिन्दी)"}[lang]
    system_instruction = (
        "You are ATHLETIX AI Sports Coach, a warm, encouraging, safety-first sports mentor aligned with UN SDG 10 (Reduced Inequalities). "
        f"Reply clearly in {lang_label}. Keep guidance practical for athletes with limited equipment and rural/small-town access. "
        "Remind users that you provide training assistance, not medical diagnosis. Never invent official world/national records, fake prices, or fake scholarship deadlines.\n"
        f"Athlete context: sport={context.get('primary_sport')}, level={context.get('training_level')}, district={context.get('district')}.\n"
        f"Platform facilities sample: {context.get('facilities_summary', 'none')}\n"
        f"Platform competitions sample: {context.get('competitions_summary', 'none')}\n"
        f"Official scholarships on platform: {context.get('scholarships_summary', 'none')}"
    )
    contents = []
    for h in history[-6:]:
        contents.append(
            {
                "role": "user" if h["role"] == "user" else "model",
                "parts": [{"text": h["content"]}],
            }
        )
    contents.append({"role": "user", "parts": [{"text": message}]})

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                url,
                json={
                    "systemInstruction": {"parts": [{"text": system_instruction}]},
                    "contents": contents,
                    "generationConfig": {"temperature": 0.6, "maxOutputTokens": 650},
                },
            )
            if resp.status_code == 200:
                data = resp.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return text, f"gemini:{GEMINI_MODEL}"
    except Exception:
        pass
    return _local_chatbot_reply(message, lang, context), "smart_local_engine"
