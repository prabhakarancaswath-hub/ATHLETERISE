/**
 * Unified Fictional Demonstration Datasets for the ATHLETIX Interactive Ecosystem.
 * All organizations, athletes, sponsors, guarantors, coaches, events, and messages
 * are clearly marked as demonstration entries — never fabricated real partnerships,
 * verified availability, or official rankings.
 */

export interface NetworkAthlete {
  id: string;
  name: string;
  initials: string;
  accent: string;
  sport: string;
  discipline: string;
  location: string;
  level: string;
  ageGroup: string;
  achievements: string[];
  interests: string[];
  bio: string;
  privacyNote: string;
  personalBest: string;
  isDemo: true;
}

export const NETWORK_ATHLETES: NetworkAthlete[] = [
  {
    id: 'ath-n1',
    name: 'Ananya Ramanathan',
    initials: 'AR',
    accent: '#3977B8',
    sport: 'Athletics',
    discipline: '100m & 200m Sprint',
    location: 'Tirunelveli',
    level: 'State Pathway',
    ageGroup: 'U-19',
    achievements: ['District Sprint Finalist [DEMO]', 'Inter-School Relay Gold [DEMO]'],
    interests: ['Sprint mechanics', 'Scholarships', 'Mentorship'],
    bio: 'Second-year college sprinter balancing physics coursework with dawn track sessions on a public clay loop.',
    privacyNote: 'Contact details stay hidden until mutual consent & guardian approval (U-18/U-19 safeguard).',
    personalBest: '12.68 s (100m Demo)',
    isDemo: true,
  },
  {
    id: 'ath-n2',
    name: 'Vigneshwaran P.',
    initials: 'VP',
    accent: '#E47D69',
    sport: 'Weightlifting',
    discipline: 'Snatch & Clean & Jerk',
    location: 'Thanjavur',
    level: 'Regional Open',
    ageGroup: 'Open',
    achievements: ['Delta Open Participant [DEMO]', 'Consistent Club Log 96 days [DEMO]'],
    interests: ['Equipment grants', 'Form review', 'Travel aid'],
    bio: 'Training out of a municipal strength room in Kumbakonam; looking to connect with certified technical coaches.',
    privacyNote: 'Email & phone are private by default.',
    personalBest: '215 kg Total (Demo)',
    isDemo: true,
  },
  {
    id: 'ath-n3',
    name: 'Kavya Subramanian',
    initials: 'KS',
    accent: '#17283D',
    sport: 'Badminton',
    discipline: 'Singles & Doubles',
    location: 'Coimbatore',
    level: 'District Circuit',
    ageGroup: 'U-17',
    achievements: ['Taluk Youth Semifinalist [DEMO]'],
    interests: ['Footwork partners', 'Loaner rackets', 'Scholarships'],
    bio: 'Evening player at a community indoor hall hoping to find sparring partners and coaching feedback.',
    privacyNote: 'Supervised minor profile — guardian approval required for contact requests.',
    personalBest: '88% drill streak (Demo)',
    isDemo: true,
  },
  {
    id: 'ath-n4',
    name: 'Dinesh Velmurugan',
    initials: 'DV',
    accent: '#3977B8',
    sport: 'Swimming',
    discipline: '100m Freestyle',
    location: 'Salem',
    level: 'Regional Trials',
    ageGroup: 'U-19',
    achievements: ['Public Pool Time Trial Lead [DEMO]'],
    interests: ['Aquatics mentorship', 'Open-water safety', 'Travel support'],
    bio: 'Swims mornings before ITI classes; focused on clean breathing rhythm and pacing consistency.',
    privacyNote: 'Private contact mode enabled.',
    personalBest: '62.40 s (Demo)',
    isDemo: true,
  },
  {
    id: 'ath-n5',
    name: 'Priya Lakshmanan',
    initials: 'PL',
    accent: '#E47D69',
    sport: 'Archery',
    discipline: 'Recurve 70m',
    location: 'Dharmapuri',
    level: 'State Youth',
    ageGroup: 'U-21',
    achievements: ['Rural Archery Showcase [DEMO]'],
    interests: ['Equipment loan', 'Mental focus', 'Funding'],
    bio: 'Discovered archery through a school camp and now trains with borrowed club bows twice a week.',
    privacyNote: 'Direct contact hidden until accepted.',
    personalBest: '612 pts (Demo)',
    isDemo: true,
  },
  {
    id: 'ath-n6',
    name: 'Divya Natarajan',
    initials: 'DN',
    accent: '#17283D',
    sport: 'Football',
    discipline: 'Midfield / Wing',
    location: 'Ramanathapuram',
    level: 'District Grassroots',
    ageGroup: 'U-19',
    achievements: ['Village Girls Cup Captain [DEMO]'],
    interests: ['Academy trials', 'Boot donation', 'Team camps'],
    bio: 'Organizing weekend small-sided matches for younger girls in her taluk using two shared footballs.',
    privacyNote: 'Guardian-aware privacy settings active.',
    personalBest: '18 matches logged (Demo)',
    isDemo: true,
  },
];

export interface EcosystemSponsor {
  id: string;
  name: string;
  monogram: string;
  accent: string;
  category: 'Corporate Sponsor' | 'Local Business' | 'Sports Brand' | 'Individual Supporter';
  industry: string;
  title: string;
  supportedSports: string[];
  eligibility: string;
  deadline: string;
  supportSummary: string;
  processSteps: string[];
  publicContact: string;
  readinessScore: number; // editorial segmented meter 0-100 (illustrative fit score)
  isDemo: true;
}

export const ECOSYSTEM_SPONSORS: EcosystemSponsor[] = [
  {
    id: 'esp-1',
    name: 'Coromandel Footwear Co.',
    monogram: 'CF',
    accent: '#E47D69',
    category: 'Sports Brand',
    industry: 'Athletic Footwear & Apparel',
    title: 'First-Pair Track & Court Footwear Grant [DEMO]',
    supportedSports: ['Athletics', 'Badminton', 'Football', 'Kabaddi'],
    eligibility: 'Student athletes aged 14–22 from rural or low-income households with a coach or school recommendation.',
    deadline: 'Sample Cycle · 15 Feb 2027',
    supportSummary: 'Illustrative equipment kit covering one pair of training shoes, grip socks, and replacement laces.',
    processSteps: [
      'Complete Expression of Interest form with sport & size range',
      'Attach coach or school bonafide reference note (simulated)',
      'Shortlist review window (demo status updates shown locally)',
    ],
    publicContact: 'demo-grants@coromandel-example.invalid (Fictional)',
    readinessScore: 89,
    isDemo: true,
  },
  {
    id: 'esp-2',
    name: 'Kaveri Mobility Foundation',
    monogram: 'KM',
    accent: '#3977B8',
    category: 'Corporate Sponsor',
    industry: 'Logistics & Community CSR',
    title: 'District-to-State Meet Travel Stipend [DEMO]',
    supportedSports: ['Athletics', 'Swimming', 'Weightlifting', 'Archery'],
    eligibility: 'Athletes invited to a recognized district, regional, or state meet requiring inter-district travel.',
    deadline: 'Sample Cycle · Rolling Monthly',
    supportSummary: 'Demonstrates bus/rail transit voucher guidance and safe accommodation checklists for traveling youth.',
    processSteps: [
      'Submit competition invitation details',
      'Confirm guardian escort info if under 18',
      'Track stipend review in your Applications list',
    ],
    publicContact: 'demo-csr@kaveri-example.invalid (Fictional)',
    readinessScore: 82,
    isDemo: true,
  },
  {
    id: 'esp-3',
    name: 'Southern Grains & Bakery',
    monogram: 'SG',
    accent: '#17283D',
    category: 'Local Business',
    industry: 'Regional Food & Retail',
    title: 'Neighbourhood Academy Training Support [DEMO]',
    supportedSports: ['Athletics', 'Volleyball', 'Hockey', 'Kabaddi'],
    eligibility: 'Grassroots athletes training within their home district who demonstrate steady attendance.',
    deadline: 'Sample Cycle · 28 Feb 2027',
    supportSummary: 'Example local-business micro-sponsorship covering public pool passes, ground fees, or basic hydration kits.',
    processSteps: [
      'Share training schedule and home district',
      'Provide guardian/teacher awareness confirmation',
      'Community introduction call (demo workflow)',
    ],
    publicContact: 'demo@southerngrains-example.invalid (Fictional)',
    readinessScore: 76,
    isDemo: true,
  },
  {
    id: 'esp-4',
    name: 'Alumni Circle of Madras',
    monogram: 'AC',
    accent: '#3977B8',
    category: 'Individual Supporter',
    industry: 'Independent Alumni Collective',
    title: 'Dual-Career Student Athlete Micro-Aid [DEMO]',
    supportedSports: ['Athletics', 'Badminton', 'Table Tennis', 'Shooting'],
    eligibility: 'First-generation college/school athletes maintaining active study enrollment.',
    deadline: 'Sample Cycle · 10 Mar 2027',
    supportSummary: 'Sample educational books and exam-fee bridge support paired with non-binding mentorship check-ins.',
    processSteps: [
      'Write a short personal note on balancing sport and studies',
      'Select academic level and sport category',
      'Receive demo review acknowledgement',
    ],
    publicContact: 'demo@alumni-circle-example.invalid (Fictional)',
    readinessScore: 84,
    isDemo: true,
  },
  {
    id: 'esp-5',
    name: 'Tidal Crest Aquatics Trust',
    monogram: 'TC',
    accent: '#E47D69',
    category: 'Corporate Sponsor',
    industry: 'Renewable Energy & Coastal CSR',
    title: 'Coastal Water Sports Gear & Safety Pool [DEMO]',
    supportedSports: ['Swimming', 'Rowing', 'Canoeing', 'Surfing'],
    eligibility: 'Youth swimmers and coastal athletes training with certified club supervision.',
    deadline: 'Sample Cycle · 05 Mar 2027',
    supportSummary: 'Illustrative loan pool of goggles, kickboards, life vests, and beginner foam surfboards.',
    processSteps: [
      'Pick water discipline & supervising club',
      'Safety swim confirmation',
      'Track gear-pool queue locally',
    ],
    publicContact: 'demo@tidalcrest-example.invalid (Fictional)',
    readinessScore: 71,
    isDemo: true,
  },
];

export interface GuarantorOrg {
  id: string;
  name: string;
  monogram: string;
  type: 'Support Organization' | 'Community Sports Association' | 'Institutional Support';
  location: string;
  focus: string;
  requirements: string[];
  procedure: string;
  note: string;
  isDemo: true;
}

export const GUARANTOR_ORGS: GuarantorOrg[] = [
  {
    id: 'gr-1',
    name: 'Delta District Youth Sports Guild [DEMO]',
    monogram: 'DG',
    type: 'Community Sports Association',
    location: 'Thanjavur & Central TN',
    focus: 'Institutional endorsement letters & school-bonafide coordination for first-generation athletes.',
    requirements: ['Age & school enrollment note', 'Coach character reference', 'Parent/guardian acknowledgement'],
    procedure: 'Submit a non-binding inquiry to understand what documents community associations review before issuing formal endorsements.',
    note: 'Demonstration profile only — does not guarantee financial backing or endorsement.',
    isDemo: true,
  },
  {
    id: 'gr-2',
    name: 'Vaigai Athletics Support Circle [DEMO]',
    monogram: 'VA',
    type: 'Support Organization',
    location: 'Madurai & Southern TN',
    focus: 'Assists families in reading tournament travel paperwork, hostel applications, and scholarship forms.',
    requirements: ['Tournament selection notice', 'Basic identity check (never uploaded publicly)', 'Guardian contact'],
    procedure: 'Request an informational checklist call to review eligibility criteria transparently with a parent or teacher.',
    note: 'No individual or organization listed here has agreed to act as a legal or financial guarantor.',
    isDemo: true,
  },
  {
    id: 'gr-3',
    name: 'Western Hills Collegiate Sports Cell [DEMO]',
    monogram: 'WH',
    type: 'Institutional Support',
    location: 'Coimbatore & Nilgiris',
    focus: 'Example college/institution pathway helping admitted student-athletes access hostel waivers & equipment lockers.',
    requirements: ['Academic transcript', 'Sports participation history', 'Medical clearance from qualified doctor'],
    procedure: 'Prepare your required checklist documents and review official campus admission portals directly.',
    note: 'Illustrative demo listing — verify real institutional policies directly with your school or college.',
    isDemo: true,
  },
];

export const GUARANTOR_CHECKLIST_ITEMS = [
  { id: 'doc-1', label: 'Age proof or school bonafide certificate', hint: 'Keep physical copy ready — never share ID numbers in open chats.' },
  { id: 'doc-2', label: 'Coach or Physical Education teacher reference note', hint: 'Confirms consistent attendance and sportsmanship.' },
  { id: 'doc-3', label: 'Parent / Legal Guardian signed consent (mandatory under 18)', hint: 'Ensures safe, transparent communication.' },
  { id: 'doc-4', label: 'Competition selection or participation record', hint: 'Clearly label whether timed officially or self-recorded.' },
  { id: 'doc-5', label: 'Basic training & academic schedule summary', hint: 'Helps mentors and sponsors understand study commitments.' },
];

export interface DirectoryCoach {
  id: string;
  name: string;
  initials: string;
  accent: string;
  role: 'Coach' | 'Mentor';
  specialization: string;
  sports: string[];
  experienceYears: number;
  qualifications: string;
  location: string;
  availability: 'Accepting requests' | 'Limited slots' | 'Waitlist';
  languages: string[];
  bio: string;
  isDemo: true;
}

export const COACH_MENTOR_DIRECTORY: DirectoryCoach[] = [
  {
    id: 'cm-1',
    name: 'Sundar Venkatraman',
    initials: 'SV',
    accent: '#17283D',
    role: 'Coach',
    specialization: '100m / 200m Acceleration & Running Form',
    sports: ['Athletics'],
    experienceYears: 11,
    qualifications: 'Community Track Coaching Certificate [DEMO]',
    location: 'Madurai',
    availability: 'Accepting requests',
    languages: ['English', 'Tamil'],
    bio: 'Helps school and college sprinters master smooth acceleration mechanics on unpaved and synthetic tracks without excessive training volume.',
    isDemo: true,
  },
  {
    id: 'cm-2',
    name: 'Kavitha Murugan',
    initials: 'KM',
    accent: '#E47D69',
    role: 'Mentor',
    specialization: 'Dual-Career Balance, Recovery & Confidence',
    sports: ['Athletics', 'Badminton'],
    experienceYears: 9,
    qualifications: 'Applied Sports Psychology Diploma [DEMO]',
    location: 'Coimbatore',
    availability: 'Accepting requests',
    languages: ['English', 'Tamil'],
    bio: 'Mentors first-generation female athletes navigating exams, competition nerves, and family discussions around sports scholarships.',
    isDemo: true,
  },
  {
    id: 'cm-3',
    name: 'Rajesh Thangavel',
    initials: 'RT',
    accent: '#3977B8',
    role: 'Coach',
    specialization: 'Freestyle Mechanics & Water Safety',
    sports: ['Swimming', 'Triathlon'],
    experienceYears: 8,
    qualifications: 'Certified Lifeguard & Swim Instructor [DEMO]',
    location: 'Chennai',
    availability: 'Limited slots',
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Focuses on relaxed breathing rhythm, streamlined turns, and water confidence for swimmers entering district meets.',
    isDemo: true,
  },
  {
    id: 'cm-4',
    name: 'Deepak Ramasamy',
    initials: 'DR',
    accent: '#17283D',
    role: 'Coach',
    specialization: 'Movement Foundations & Safe Strength',
    sports: ['Weightlifting', 'Kabaddi', 'Wrestling'],
    experienceYears: 13,
    qualifications: 'Strength & Conditioning Level 2 [DEMO]',
    location: 'Thanjavur',
    availability: 'Accepting requests',
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Champions technique-first barbell and bodyweight progressions with zero supplement pushing or unsafe youth loading.',
    isDemo: true,
  },
  {
    id: 'cm-5',
    name: 'Meenakshi Sundaram',
    initials: 'MS',
    accent: '#E47D69',
    role: 'Mentor',
    specialization: 'Scholarship Paperwork & Academy Readiness',
    sports: ['Archery', 'Shooting', 'Athletics'],
    experienceYears: 10,
    qualifications: 'Youth Sports Administrator [DEMO]',
    location: 'Tirunelveli',
    availability: 'Limited slots',
    languages: ['English', 'Tamil'],
    bio: 'Guides families through public hostel trial announcements, application checklists, and club interviews.',
    isDemo: true,
  },
  {
    id: 'cm-6',
    name: 'Arvind Nair',
    initials: 'AN',
    accent: '#3977B8',
    role: 'Coach',
    specialization: 'Court Footwork & Rally Patience',
    sports: ['Badminton', 'Tennis', 'Table Tennis'],
    experienceYears: 7,
    qualifications: 'Regional Racket Coach Badge [DEMO]',
    location: 'Salem',
    availability: 'Waitlist',
    languages: ['English', 'Hindi', 'Tamil'],
    bio: 'Designs minimal-equipment shadow footwork and wall-rally sessions suited for community halls.',
    isDemo: true,
  },
];

export type FundingCategory =
  | 'Scholarships'
  | 'Sports Grants'
  | 'Training Assistance'
  | 'Equipment Support'
  | 'Travel Assistance'
  | 'Educational Support';

export interface FundingOpportunity {
  id: string;
  category: FundingCategory;
  title: string;
  provider: string;
  eligibility: string;
  documents: string[];
  procedure: string;
  deadline: string;
  officialSource: string;
  officialUrl?: string;
  isOfficialReference: boolean;
  isDemo: boolean;
}

export const FUNDING_OPPORTUNITIES: FundingOpportunity[] = [
  {
    id: 'op-1',
    category: 'Scholarships',
    title: 'Khelo India Athlete Development & Scholarship',
    provider: 'Sports Authority of India (MYAS)',
    eligibility: 'Identified national-pathway young athletes per active discipline guidelines.',
    documents: ['Identity & age proof', 'Competition result records', 'Academy enrollment verification'],
    procedure: 'Review active cycles directly on the official Khelo India portal and apply via affiliated channels.',
    deadline: 'Check official portal for active dates',
    officialSource: 'kheloindia.gov.in',
    officialUrl: 'https://kheloindia.gov.in',
    isOfficialReference: true,
    isDemo: false,
  },
  {
    id: 'op-2',
    category: 'Training Assistance',
    title: 'SDAT Sports Hostels & Centre of Excellence',
    provider: 'Sports Development Authority of Tamil Nadu',
    eligibility: 'School/college athletes meeting state selection trial criteria.',
    documents: ['School bonafide & marksheet', 'Sports certificates', 'Medical fitness note'],
    procedure: 'Watch official SDAT portal for annual trial dates and submit registration directly.',
    deadline: 'Published annually on official portal',
    officialSource: 'tntalent.sdat.in',
    officialUrl: 'https://tntalent.sdat.in',
    isOfficialReference: true,
    isDemo: false,
  },
  {
    id: 'op-3',
    category: 'Educational Support',
    title: 'National Scholarship Portal (NSP) Schemes',
    provider: 'Government of India',
    eligibility: 'Economically disadvantaged students balancing education and sport.',
    documents: ['Income & community certificate (if applicable)', 'Academic records', 'Institution verification'],
    procedure: 'Register and verify current schemes directly on scholarships.gov.in.',
    deadline: 'See active NSP academic calendar',
    officialSource: 'scholarships.gov.in',
    officialUrl: 'https://scholarships.gov.in',
    isOfficialReference: true,
    isDemo: false,
  },
  {
    id: 'op-4',
    category: 'Sports Grants',
    title: 'Grassroots Emerging Runner Grant [DEMO]',
    provider: 'ATHLETIX Community Demo Fund',
    eligibility: 'Sample demonstration grant for student-athletes attending public grounds.',
    documents: ['Coach note', 'Sample training log', 'Guardian consent (U-18)'],
    procedure: 'Complete the in-app demo tracking form to preview grant application workflows.',
    deadline: 'Sample Deadline · 20 Feb 2027',
    officialSource: 'Fictional demo listing (no real payout)',
    isOfficialReference: false,
    isDemo: true,
  },
  {
    id: 'op-5',
    category: 'Equipment Support',
    title: 'Shared Club Equipment Locker Access [DEMO]',
    provider: 'Madurai Grassroots Collective [Fictional]',
    eligibility: 'Beginners in athletics, badminton, archery, or football lacking starter kits.',
    documents: ['School ID / coach recommendation', 'Care & return agreement'],
    procedure: 'Submit equipment interest form with size/sport details.',
    deadline: 'Demo Rolling Intake',
    officialSource: 'Fictional demo listing',
    isOfficialReference: false,
    isDemo: true,
  },
  {
    id: 'op-6',
    category: 'Travel Assistance',
    title: 'Rural District Meet Transit Bridge [DEMO]',
    provider: 'BlueHorizon Collective [Fictional]',
    eligibility: 'Athletes traveling >60 km to participate in verified district meets.',
    documents: ['Event registration receipt', 'Guardian contact (under 18)'],
    procedure: 'Track demo transit requests locally inside Opportunities.',
    deadline: 'Sample Window · 01 Mar 2027',
    officialSource: 'Fictional demo listing',
    isOfficialReference: false,
    isDemo: true,
  },
];

export interface DemoFacility {
  id: string;
  name: string;
  type: 'Running Track' | 'Stadium' | 'Swimming Pool' | 'Gym' | 'Sports Academy' | 'Public Ground';
  district: string;
  distanceKm: number;
  sports: string[];
  amenities: string[];
  hoursNote: string;
  contact: string;
  accessLabel: 'Free Public' | 'Low-Cost' | 'Academy Demo';
  lat: number;
  lng: number;
  isDemo: true;
}

export const DEMO_FACILITIES: DemoFacility[] = [
  {
    id: 'fac-d1',
    name: 'Madurai Public Athletics Loop [DEMO]',
    type: 'Running Track',
    district: 'Madurai',
    distanceKm: 2.1,
    sports: ['Athletics', 'Football', 'Kabaddi'],
    amenities: ['400m unpaved lane', 'Drinking water', 'Step-free entrance', 'Morning slot'],
    hoursNote: 'Demo hours: 5:30 AM – 8:30 AM (verify locally)',
    contact: 'Public listing not verified (demo)',
    accessLabel: 'Free Public',
    lat: 9.9362,
    lng: 78.1338,
    isDemo: true,
  },
  {
    id: 'fac-d2',
    name: 'Melur Panchayat Multi-Sport Ground [DEMO]',
    type: 'Public Ground',
    district: 'Madurai',
    distanceKm: 26.7,
    sports: ['Football', 'Volleyball', 'Kho-Kho', 'Athletics'],
    amenities: ['Open grass/clay field', 'Shaded bench', 'Goal posts'],
    hoursNote: 'Open daylight hours (demo placeholder)',
    contact: 'Not listed (demo)',
    accessLabel: 'Free Public',
    lat: 10.0309,
    lng: 78.3383,
    isDemo: true,
  },
  {
    id: 'fac-d3',
    name: 'Egmore Aquatic Training Complex [DEMO]',
    type: 'Swimming Pool',
    district: 'Chennai',
    distanceKm: 4.8,
    sports: ['Swimming', 'Triathlon'],
    amenities: ['50m lanes', 'Changing rooms', 'First-aid station', 'Ramp access'],
    hoursNote: 'Demo hours — verify locally before visiting',
    contact: 'Not listed (demo)',
    accessLabel: 'Low-Cost',
    lat: 13.0764,
    lng: 80.2621,
    isDemo: true,
  },
  {
    id: 'fac-d4',
    name: 'Coimbatore District Multi-Sport Stadium [DEMO]',
    type: 'Stadium',
    district: 'Coimbatore',
    distanceKm: 3.4,
    sports: ['Athletics', 'Basketball', 'Badminton', 'Hockey'],
    amenities: ['Courts', 'Basic gym room', 'Accessible restrooms', 'Seating'],
    hoursNote: 'Demo schedule — confirm locally',
    contact: 'Not listed (demo)',
    accessLabel: 'Free Public',
    lat: 10.9998,
    lng: 76.9765,
    isDemo: true,
  },
  {
    id: 'fac-d5',
    name: 'Kumbakonam Municipal Strength Hall [DEMO]',
    type: 'Gym',
    district: 'Thanjavur',
    distanceKm: 5.2,
    sports: ['Weightlifting', 'Wrestling', 'Boxing'],
    amenities: ['Barbells & racks', 'Floor mats', 'Ground-floor access'],
    hoursNote: 'Demo morning/evening batches',
    contact: 'Not listed (demo)',
    accessLabel: 'Free Public',
    lat: 10.9602,
    lng: 79.3845,
    isDemo: true,
  },
  {
    id: 'fac-d6',
    name: 'Pollachi Community Racket Centre [DEMO]',
    type: 'Sports Academy',
    district: 'Coimbatore',
    distanceKm: 38.4,
    sports: ['Badminton', 'Table Tennis'],
    amenities: ['2 indoor courts', 'Loaner beginner rackets', 'Drinking water'],
    hoursNote: 'Demo hours: 6:00 AM – 8:30 PM',
    contact: 'Not listed (demo)',
    accessLabel: 'Low-Cost',
    lat: 10.6589,
    lng: 77.0082,
    isDemo: true,
  },
];

export interface DemoMessageThread {
  id: string;
  senderName: string;
  senderRole: string;
  initials: string;
  accent: string;
  preview: string;
  updatedAt: string;
  messages: { id: string; from: 'them' | 'me'; text: string; time: string }[];
}

export const INITIAL_MESSAGES: DemoMessageThread[] = [
  {
    id: 'msg-1',
    senderName: 'Coach Sundar V. [DEMO]',
    senderRole: 'Athletics Coach · Supervised Channel',
    initials: 'SV',
    accent: '#17283D',
    preview: 'Nice work logging your recovery jog before curve practice.',
    updatedAt: 'Today, 08:15 AM',
    messages: [
      { id: 'm1', from: 'them', text: 'Welcome! Remember to share your preferred training days with your parent/guardian copied on this thread.', time: 'Yesterday' },
      { id: 'm2', from: 'me', text: 'Thank you coach! I can train Monday, Tuesday, Thursday and Saturday mornings.', time: 'Yesterday' },
      { id: 'm3', from: 'them', text: 'Nice work logging your recovery jog before curve practice. Let us keep Thursday light if legs feel heavy.', time: '08:15 AM' },
    ],
  },
  {
    id: 'msg-2',
    senderName: 'Coromandel Footwear [DEMO]',
    senderRole: 'Sample Sponsor Desk',
    initials: 'CF',
    accent: '#E47D69',
    preview: 'Demo acknowledgement: shortlist review updates will appear here.',
    updatedAt: '2 days ago',
    messages: [
      { id: 'm4', from: 'them', text: 'This is a demonstration message thread showing how athletes track sponsor responses inside ATHLETIX. No real offer is active.', time: '2 days ago' },
    ],
  },
];
