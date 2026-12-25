/**
 * Clearly-labeled fictional demonstration datasets for SportsTech frontend modules:
 * - Advanced Performance Lab (sample personal bests & progression charts)
 * - Gaming-Inspired Leaderboard showcase (fictional demo athletes)
 * - Calendar Competitions (sample events only, not real-world announcements)
 * - Sponsors & Mentors Discovery (fictional profiles with youth safeguards)
 * - RiseCoach AI local predefined Q&A & coach-reviewed education cards
 *
 * Zero real-world official records, zero fabricated prices, zero medical prescriptions.
 */

export interface PerformanceEventRecord {
  id: string;
  sport: string;
  event: string;
  unit: string;
  higherIsBetter: boolean;
  personalBest: string;
  previousBest: string;
  deltaLabel: string;
  benchmarkLabel: string;
  history: {
    month: string;
    value: number;
    benchmark: number;
    source: 'verified_demo' | 'sample_entry';
    meet: string;
  }[];
}

export const PERFORMANCE_EVENTS: PerformanceEventRecord[] = [
  {
    id: 'ath-100m',
    sport: 'Athletics',
    event: '100m Sprint',
    unit: 's',
    higherIsBetter: false,
    personalBest: '11.20 s',
    previousBest: '11.58 s',
    deltaLabel: '-0.38 s (Demo Trend)',
    benchmarkLabel: 'District Demo Avg (11.65 s)',
    history: [
      { month: 'Jul', value: 11.74, benchmark: 11.65, source: 'sample_entry', meet: 'Training Time Trial [Sample]' },
      { month: 'Aug', value: 11.58, benchmark: 11.62, source: 'verified_demo', meet: 'Taluk Qualifier [DEMO]' },
      { month: 'Sep', value: 11.49, benchmark: 11.60, source: 'sample_entry', meet: 'Practice Split [Sample]' },
      { month: 'Oct', value: 11.35, benchmark: 11.58, source: 'verified_demo', meet: 'Inter-Club Meet [DEMO]' },
      { month: 'Nov', value: 11.28, benchmark: 11.55, source: 'sample_entry', meet: 'Hand-Timed Track Test [Sample]' },
      { month: 'Dec', value: 11.20, benchmark: 11.52, source: 'verified_demo', meet: 'District Invitational [DEMO]' },
    ],
  },
  {
    id: 'ath-200m',
    sport: 'Athletics',
    event: '200m Sprint',
    unit: 's',
    higherIsBetter: false,
    personalBest: '22.84 s',
    previousBest: '23.45 s',
    deltaLabel: '-0.61 s (Demo Trend)',
    benchmarkLabel: 'District Demo Avg (23.70 s)',
    history: [
      { month: 'Jul', value: 23.82, benchmark: 23.75, source: 'sample_entry', meet: 'Practice Curve Run [Sample]' },
      { month: 'Aug', value: 23.45, benchmark: 23.72, source: 'verified_demo', meet: 'Taluk Meet [DEMO]' },
      { month: 'Sep', value: 23.22, benchmark: 23.70, source: 'sample_entry', meet: 'Track Session [Sample]' },
      { month: 'Oct', value: 23.09, benchmark: 23.66, source: 'verified_demo', meet: 'District Series [DEMO]' },
      { month: 'Nov', value: 22.96, benchmark: 23.62, source: 'sample_entry', meet: 'Coach Timed Test [Sample]' },
      { month: 'Dec', value: 22.84, benchmark: 23.60, source: 'verified_demo', meet: 'Winter Showcase [DEMO]' },
    ],
  },
  {
    id: 'ath-400m',
    sport: 'Athletics',
    event: '400m Run',
    unit: 's',
    higherIsBetter: false,
    personalBest: '51.40 s',
    previousBest: '52.90 s',
    deltaLabel: '-1.50 s (Demo Trend)',
    benchmarkLabel: 'District Demo Avg (53.20 s)',
    history: [
      { month: 'Jul', value: 53.60, benchmark: 53.30, source: 'sample_entry', meet: 'Aerobic Loop Test [Sample]' },
      { month: 'Aug', value: 52.90, benchmark: 53.25, source: 'verified_demo', meet: 'Taluk Open [DEMO]' },
      { month: 'Sep', value: 52.35, benchmark: 53.20, source: 'sample_entry', meet: 'Split Run [Sample]' },
      { month: 'Oct', value: 52.02, benchmark: 53.15, source: 'verified_demo', meet: 'Regional Trials [DEMO]' },
      { month: 'Nov', value: 51.72, benchmark: 53.10, source: 'sample_entry', meet: 'Track Test [Sample]' },
      { month: 'Dec', value: 51.40, benchmark: 53.05, source: 'verified_demo', meet: 'District Meet [DEMO]' },
    ],
  },
  {
    id: 'ath-lj',
    sport: 'Athletics',
    event: 'Long Jump',
    unit: 'm',
    higherIsBetter: true,
    personalBest: '6.42 m',
    previousBest: '6.05 m',
    deltaLabel: '+0.37 m (Demo Trend)',
    benchmarkLabel: 'District Demo Avg (6.10 m)',
    history: [
      { month: 'Jul', value: 5.92, benchmark: 6.00, source: 'sample_entry', meet: 'Pit Session [Sample]' },
      { month: 'Aug', value: 6.05, benchmark: 6.04, source: 'verified_demo', meet: 'Taluk Meet [DEMO]' },
      { month: 'Sep', value: 6.18, benchmark: 6.06, source: 'sample_entry', meet: 'Approach Test [Sample]' },
      { month: 'Oct', value: 6.26, benchmark: 6.08, source: 'verified_demo', meet: 'Inter-School Cup [DEMO]' },
      { month: 'Nov', value: 6.31, benchmark: 6.09, source: 'sample_entry', meet: 'Practice Jump [Sample]' },
      { month: 'Dec', value: 6.42, benchmark: 6.10, source: 'verified_demo', meet: 'District Meet [DEMO]' },
    ],
  },
  {
    id: 'swim-100',
    sport: 'Swimming',
    event: '100m Freestyle',
    unit: 's',
    higherIsBetter: false,
    personalBest: '62.40 s',
    previousBest: '65.10 s',
    deltaLabel: '-2.70 s (Demo Trend)',
    benchmarkLabel: 'Regional Demo Avg (64.50 s)',
    history: [
      { month: 'Jul', value: 66.2, benchmark: 64.9, source: 'sample_entry', meet: 'Pool Check [Sample]' },
      { month: 'Aug', value: 65.1, benchmark: 64.7, source: 'verified_demo', meet: 'Club Meet [DEMO]' },
      { month: 'Sep', value: 64.2, benchmark: 64.6, source: 'sample_entry', meet: 'Split Test [Sample]' },
      { month: 'Oct', value: 63.5, benchmark: 64.5, source: 'verified_demo', meet: 'District Gala [DEMO]' },
      { month: 'Nov', value: 62.9, benchmark: 64.4, source: 'sample_entry', meet: 'Morning Trial [Sample]' },
      { month: 'Dec', value: 62.4, benchmark: 64.3, source: 'verified_demo', meet: 'Coastal Trial [DEMO]' },
    ],
  },
  {
    id: 'wl-total',
    sport: 'Weightlifting',
    event: 'Total Lift (Snatch + C&J)',
    unit: 'kg',
    higherIsBetter: true,
    personalBest: '215 kg',
    previousBest: '198 kg',
    deltaLabel: '+17 kg (Demo Trend)',
    benchmarkLabel: 'Club Demo Avg (200 kg)',
    history: [
      { month: 'Jul', value: 192, benchmark: 195, source: 'sample_entry', meet: 'Coach Log [Sample]' },
      { month: 'Aug', value: 198, benchmark: 196, source: 'verified_demo', meet: 'District Cup [DEMO]' },
      { month: 'Sep', value: 202, benchmark: 198, source: 'sample_entry', meet: 'Training Total [Sample]' },
      { month: 'Oct', value: 206, benchmark: 199, source: 'verified_demo', meet: 'Delta Open [DEMO]' },
      { month: 'Nov', value: 211, benchmark: 200, source: 'sample_entry', meet: 'Barbell Check [Sample]' },
      { month: 'Dec', value: 215, benchmark: 202, source: 'verified_demo', meet: 'Regional Open [DEMO]' },
    ],
  },
];

export const MONTHLY_TRAINING_ACTIVITY = [
  { month: 'Jul', track: 12, strength: 6, recovery: 4 },
  { month: 'Aug', track: 14, strength: 7, recovery: 5 },
  { month: 'Sep', track: 13, strength: 8, recovery: 5 },
  { month: 'Oct', track: 16, strength: 8, recovery: 6 },
  { month: 'Nov', track: 15, strength: 9, recovery: 6 },
  { month: 'Dec', track: 17, strength: 9, recovery: 7 },
];

export const DEMO_TRAINING_SESSIONS = [
  { id: 'ts1', date: '2026-12-23', sport: 'Athletics', drill: '200m Curve Rhythm & Strides', duration: 50, effort: 'Moderate-High', note: 'Smooth transition off bend [DEMO]' },
  { id: 'ts2', date: '2026-12-21', sport: 'Recovery', drill: 'Active Recovery Jog & Mobility', duration: 30, effort: 'Easy', note: 'Focused on hamstrings & hips [DEMO]' },
  { id: 'ts3', date: '2026-12-20', sport: 'Athletics', drill: 'A-Skips, B-Skips & Core Planks', duration: 45, effort: 'Moderate', note: 'Consistent tall posture [DEMO]' },
  { id: 'ts4', date: '2026-12-18', sport: 'Strength', drill: 'Bodyweight Squats & Split Lunges', duration: 40, effort: 'Moderate', note: 'Balanced knee control [DEMO]' },
];

export interface ShowcaseRankEntry {
  id: string;
  rank: number;
  name: string;
  region: 'Regional' | 'State' | 'National' | 'International';
  district: string;
  event: string;
  ageCategory: string;
  score: string;
  points: number;
  movement: 'up' | 'down' | 'same' | 'new';
  movementDelta: number;
  badge: string;
}

export const SHOWCASE_LEADERBOARD: ShowcaseRankEntry[] = [
  { id: 'lb1', rank: 1, name: 'Kavin Raj [Fictional DEMO]', region: 'Regional', district: 'Madurai', event: '100m Sprint', ageCategory: 'U-20', score: '11.20 s', points: 985, movement: 'up', movementDelta: 2, badge: 'Momentum Leader' },
  { id: 'lb2', rank: 2, name: 'Meenakshi P. [Fictional DEMO]', region: 'Regional', district: 'Tirunelveli', event: '100m Sprint', ageCategory: 'U-20', score: '11.34 s', points: 952, movement: 'same', movementDelta: 0, badge: 'Consistent Form' },
  { id: 'lb3', rank: 3, name: 'Sanjay B. [Fictional DEMO]', region: 'Regional', district: 'Thanjavur', event: '100m Sprint', ageCategory: 'U-20', score: '11.41 s', points: 930, movement: 'down', movementDelta: 1, badge: 'Rising Sprinter' },
  { id: 'lb4', rank: 4, name: 'Harini V. [Fictional DEMO]', region: 'Regional', district: 'Coimbatore', event: '200m Sprint', ageCategory: 'U-19', score: '24.18 s', points: 904, movement: 'new', movementDelta: 0, badge: 'New Entry' },
  { id: 'lb5', rank: 5, name: 'Pradeep M. [Fictional DEMO]', region: 'Regional', district: 'Salem', event: '400m Run', ageCategory: 'U-20', score: '51.90 s', points: 882, movement: 'up', movementDelta: 3, badge: 'Fast Climber' },

  { id: 'lb6', rank: 1, name: 'Ananya R. [Fictional DEMO]', region: 'State', district: 'Tirunelveli', event: '100m Sprint', ageCategory: 'U-19', score: '12.68 s', points: 1120, movement: 'up', movementDelta: 1, badge: 'State Demo #1' },
  { id: 'lb7', rank: 2, name: 'Arjun K. [Fictional DEMO]', region: 'State', district: 'Madurai', event: '100m Sprint', ageCategory: 'U-20', score: '11.20 s', points: 1094, movement: 'up', movementDelta: 4, badge: 'Rural Pathway Star' },
  { id: 'lb8', rank: 3, name: 'Divya N. [Fictional DEMO]', region: 'State', district: 'Ramanathapuram', event: '200m Sprint', ageCategory: 'U-19', score: '25.92 s', points: 1045, movement: 'same', movementDelta: 0, badge: 'Consistent Climber' },
  { id: 'lb9', rank: 4, name: 'Vignesh P. [Fictional DEMO]', region: 'State', district: 'Thanjavur', event: '400m Run', ageCategory: 'Open', score: '50.85 s', points: 990, movement: 'down', movementDelta: 1, badge: 'All-Rounder' },

  { id: 'lb10', rank: 1, name: 'Rohan D. [Fictional DEMO]', region: 'National', district: 'Bengaluru (Demo)', event: '200m Sprint', ageCategory: 'U-21', score: '21.95 s', points: 1280, movement: 'same', movementDelta: 0, badge: 'Illustrative #1' },
  { id: 'lb11', rank: 2, name: 'Neha S. [Fictional DEMO]', region: 'National', district: 'Pune (Demo)', event: '400m Run', ageCategory: 'U-21', score: '54.40 s', points: 1235, movement: 'up', movementDelta: 2, badge: 'Illustrative #2' },
  { id: 'lb12', rank: 3, name: 'Vikram T. [Fictional DEMO]', region: 'National', district: 'Kochi (Demo)', event: '100m Sprint', ageCategory: 'Open', score: '10.88 s', points: 1205, movement: 'new', movementDelta: 0, badge: 'Illustrative #3' },

  { id: 'lb13', rank: 1, name: 'Amina L. [Fictional DEMO]', region: 'International', district: 'Nairobi (Demo)', event: '400m Run', ageCategory: 'Open', score: '51.20 s', points: 1450, movement: 'up', movementDelta: 1, badge: 'Global Demo #1' },
  { id: 'lb14', rank: 2, name: 'Lucas M. [Fictional DEMO]', region: 'International', district: 'São Paulo (Demo)', event: '200m Sprint', ageCategory: 'U-21', score: '21.10 s', points: 1412, movement: 'same', movementDelta: 0, badge: 'Global Demo #2' },
  { id: 'lb15', rank: 3, name: 'Kenji H. [Fictional DEMO]', region: 'International', district: 'Osaka (Demo)', event: '100m Sprint', ageCategory: 'U-21', score: '10.52 s', points: 1388, movement: 'down', movementDelta: 1, badge: 'Global Demo #3' },
];

export interface SponsorOpportunity {
  id: string;
  title: string;
  sponsorName: string;
  type: 'Equipment Sponsorship' | 'Training Assistance' | 'Competition Travel' | 'Scholarship Demo';
  locationScope: string;
  summary: string;
  eligibility: string;
  supportDetails: string;
  deadlineLabel: string;
  under18Safeguard: boolean;
  isDemo: true;
}

export const SPONSOR_OPPORTUNITIES: SponsorOpportunity[] = [
  {
    id: 'sp-1',
    title: 'Grassroots Track Footwear Grant [DEMO]',
    sponsorName: 'StrideForward Foundation [Fictional]',
    type: 'Equipment Sponsorship',
    locationScope: 'Rural Tamil Nadu Districts',
    summary: 'Sample equipment support programme illustrating how community sponsors supply safe running shoes to young sprinters.',
    eligibility: 'Registered school/college athletes with coach recommendation (guardian approval required for U-18).',
    supportDetails: 'Pair of training running shoes + basic socks kit (no monetary fee).',
    deadlineLabel: 'Demo Rolling Cycle',
    under18Safeguard: true,
    isDemo: true,
  },
  {
    id: 'sp-2',
    title: 'District-to-State Travel Stipend [DEMO]',
    sponsorName: 'BlueHorizon Athletics Collective [Fictional]',
    type: 'Competition Travel',
    locationScope: 'All Districts — Rural Priority',
    summary: 'Demonstrates travel and lodging micro-grants helping rural athletes attend verified district and state meets.',
    eligibility: 'Qualified athletes invited to verified district/state competitions.',
    supportDetails: 'Bus/rail transit voucher & accommodation guidance (illustrative programme).',
    deadlineLabel: 'Sample Window: Next Quarter',
    under18Safeguard: true,
    isDemo: true,
  },
  {
    id: 'sp-3',
    title: 'Community Coaching & Ground Pass [DEMO]',
    sponsorName: 'EquiSport Trust [Fictional]',
    type: 'Training Assistance',
    locationScope: 'Small Towns & Taluk Hubs',
    summary: 'Illustrative assistance covering academy coaching fees and structured strength supervision for promising beginners.',
    eligibility: 'Athletes aged 14–22 demonstrating consistent attendance.',
    supportDetails: '6-month subsidized training access at participating community centres.',
    deadlineLabel: 'Demo Review Monthly',
    under18Safeguard: true,
    isDemo: true,
  },
  {
    id: 'sp-4',
    title: 'Future Champions Education & Sport Aid [DEMO]',
    sponsorName: 'ApexYouth Initiative [Fictional]',
    type: 'Scholarship Demo',
    locationScope: 'All India (Demo)',
    summary: 'Sample dual-career scholarship encouraging young athletes to balance school studies with healthy sport development.',
    eligibility: 'Active student-athletes maintaining school attendance (parental consent mandatory under 18).',
    supportDetails: 'Illustrative tuition books + kit support grant.',
    deadlineLabel: 'Illustrative Annual Demo',
    under18Safeguard: true,
    isDemo: true,
  },
];

export interface MentorProfile {
  id: string;
  name: string;
  role: string;
  sport: string;
  specialization: string;
  qualifications: string;
  experienceYears: number;
  district: string;
  languages: string[];
  safeguardingVerifiedDemo: boolean;
  youthFriendly: boolean;
  bio: string;
  isDemo: true;
}

export const MENTOR_PROFILES: MentorProfile[] = [
  {
    id: 'mn-1',
    name: 'Coach Sundar V. [Fictional DEMO]',
    role: 'Athletics Sprint Mentor',
    sport: 'Athletics',
    specialization: '100m / 200m Acceleration & Running Mechanics',
    qualifications: 'NIS-style Community Coaching Certificate (Demo)',
    experienceYears: 11,
    district: 'Madurai',
    languages: ['English', 'Tamil'],
    safeguardingVerifiedDemo: true,
    youthFriendly: true,
    bio: 'Focuses on injury-safe sprint fundamentals and confidence building for rural school runners.',
    isDemo: true,
  },
  {
    id: 'mn-2',
    name: 'Coach Kavitha M. [Fictional DEMO]',
    role: 'Women in Sport & Recovery Mentor',
    sport: 'Athletics / Badminton',
    specialization: '400m Pacing, Footwork & Healthy Recovery Habits',
    qualifications: 'Sports Science Diploma (Demo Profile)',
    experienceYears: 9,
    district: 'Coimbatore',
    languages: ['English', 'Tamil'],
    safeguardingVerifiedDemo: true,
    youthFriendly: true,
    bio: 'Dedicated to mentoring girls and first-generation athletes on balancing academics, sleep, and training.',
    isDemo: true,
  },
  {
    id: 'mn-3',
    name: 'Coach Rajesh T. [Fictional DEMO]',
    role: 'Aquatics & Endurance Mentor',
    sport: 'Swimming',
    specialization: 'Freestyle Technique, Breathing Rhythm & Water Safety',
    qualifications: 'Certified Lifeguard & Swim Instructor (Demo)',
    experienceYears: 8,
    district: 'Chennai',
    languages: ['English', 'Tamil', 'Hindi'],
    safeguardingVerifiedDemo: true,
    youthFriendly: true,
    bio: 'Helps beginner swimmers build efficient stroke mechanics safely before chasing competition times.',
    isDemo: true,
  },
  {
    id: 'mn-4',
    name: 'Coach Deepak R. [Fictional DEMO]',
    role: 'Strength & Combat Foundations',
    sport: 'Weightlifting / Kabaddi',
    specialization: 'Movement Quality, Balance & Age-Appropriate Strength',
    qualifications: 'Strength Conditioning Level 2 (Demo)',
    experienceYears: 13,
    district: 'Thanjavur',
    languages: ['English', 'Hindi', 'Tamil'],
    safeguardingVerifiedDemo: true,
    youthFriendly: true,
    bio: 'Prioritizes technique-first progressions with zero unsafe loads or supplement promotion.',
    isDemo: true,
  },
];

export const RISECOACH_DEMO_QA: {
  question: string;
  answer: string;
}[] = [
  {
    question: 'How am I progressing?',
    answer:
      'Based on your **sample Performance Lab history [DEMO]**, your consistency is moving in a positive direction:\n\n• **100m Sprint:** Improved from **11.74 s → 11.20 s** across 6 months (demo trend).\n• **200m Sprint:** Stepped down steadily from **23.82 s → 22.84 s**.\n• **400m Run:** Improved by **-2.20 s** with steady monthly training volume.\n\nKeep focusing on regular rest days and consistent technique—steady habits beat rushed workloads every time!',
  },
  {
    question: 'Explain my 200m performance',
    answer:
      'Your **200m sample progression [DEMO]** shows smooth, balanced improvement:\n\n• Earlier splits hovered around **23.45–23.82 s**, while recent demo trials dipped under **23.0 s (22.84 s)**.\n• That kind of gradual drop usually reflects better **relaxed curve rhythm** and steady posture in the final 50m.\n• Note: Practice splits marked *Sample* are informal; compare them against officially timed meets before setting race expectations.',
  },
  {
    question: 'What should I discuss with my coach?',
    answer:
      'Here is a practical checklist for your next coach check-in:\n\n1. **Form & video review:** Ask about arm-swing relaxation and knee drive during your last 40m.\n2. **Balance & recovery:** Share how you are sleeping (aiming for ~8 hours) and whether any soreness lingers.\n3. **Upcoming meet choice:** Pick 1–2 age-appropriate local or district meets rather than racing every weekend.\n4. **Academic schedule:** Align practice times cleanly around exams.',
  },
  {
    question: 'Show my previous training sessions',
    answer:
      'Here are your recent **sample logged sessions [DEMO]**:\n\n• **Dec 23 — Athletics (50m):** 200m Curve Rhythm & Strides *(Moderate-High)*\n• **Dec 21 — Recovery (30m):** Active Recovery Jog & Mobility *(Easy)*\n• **Dec 20 — Athletics (45m):** A-Skips, B-Skips & Core Planks *(Moderate)*\n• **Dec 18 — Strength (40m):** Bodyweight Squats & Split Lunges *(Moderate)*\n\nYou kept a healthy recovery day right between harder sessions—great habit!',
  },
  {
    question: 'Explain my performance graph',
    answer:
      'Here is how to read the **Advanced Performance Lab** chart:\n\n• **For Timed Events (100m / 200m / 400m / Swimming):** A **downward** slope means faster, stronger performance.\n• **For Distance / Weight Events (Long Jump / Weightlifting):** An **upward** slope means progress.\n• **Benchmark Line:** Compares your curve against a fictional *District Demo Average*.\n• **Solid Verified Dots vs Sample Dots:** Official demo competition marks are visually separated from athlete-entered sample practice times.',
  },
];

export const COACH_REVIEWED_RESOURCES = [
  {
    category: 'Recovery Education',
    title: 'Why Rest Days Build Faster Athletes',
    summary: 'Muscles and nervous systems adapt during sleep and rest—not just during hard sessions. Aim for 8–9 hours of sleep, gentle walking/mobility on recovery days, and pause training if sharp pain appears.',
    tag: 'Safe Recovery',
  },
  {
    category: 'General Sports Nutrition',
    title: 'Simple Balanced Plates Using Home Foods',
    summary: 'Fuel regular training with everyday whole grains (rice, millets, ragi, chapati), natural protein sources (dal, eggs, curd, paneer, fish, legumes), colorful fruits/vegetables, and steady water intake. Avoid extreme calorie restrictions or unprescribed supplements.',
    tag: 'General Education',
  },
  {
    category: 'Race Preparation',
    title: 'Calm Pre-Meet Warm-Up Checklist',
    summary: 'Arrive early, jog lightly for 5–8 minutes, perform dynamic mobility (leg swings, hip circles, easy strides), sip water steadily, and focus on executing your own smooth race rhythm.',
    tag: 'Meet Readiness',
  },
  {
    category: 'Youth Wellbeing',
    title: 'Balancing School, Sport & Safeguarding',
    summary: 'Younger athletes should enjoy varied movement before intense specialization. Always involve a parent/guardian when contacting new coaches, clubs, or sponsorship opportunities.',
    tag: 'Guardian Safeguard',
  },
];
