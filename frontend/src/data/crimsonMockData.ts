/**
 * Clearly labeled fictional demonstration datasets for the Crimson & Gold ATHLETIX UI.
 * Never fabricates real brand sponsorships, official rankings, or real athletes' accounts.
 */

export const EXPLORE_CATEGORIES = [
  { id: 'athletics', label: 'Athletics', color: '#B91C1C', bg: '#FCE8E6', to: '/sports?cat=Track%20%26%20Field' },
  { id: 'football', label: 'Football', color: '#166534', bg: '#EAF5EE', to: '/sports?cat=Team%20Sport' },
  { id: 'cricket', label: 'Cricket', color: '#1E40AF', bg: '#EBF2FF', to: '/sports?cat=Bat%20%26%20Ball' },
  { id: 'swimming', label: 'Swimming', color: '#0369A1', bg: '#E0F2FE', to: '/sports?cat=Aquatics' },
  { id: 'badminton', label: 'Badminton', color: '#9A3412', bg: '#FFF1E6', to: '/sports?cat=Racket%20Sport' },
  { id: 'facilities', label: 'Facilities', color: '#7D1111', bg: '#FEF3D6', to: '/facilities' },
];

export const TRENDING_DEMO_ATHLETES = [
  { id: 'tr-1', name: 'Ananya R.', discipline: '100m Sprint', city: 'Tirunelveli', color: '#9A1818', initials: 'AR', stat: '12.68s', note: 'Demo Profile' },
  { id: 'tr-2', name: 'Arjun Kumar', discipline: '100m / 200m', city: 'Madurai', color: '#B45309', initials: 'AK', stat: '11.20s', note: 'Demo Profile' },
  { id: 'tr-3', name: 'Priya L.', discipline: 'Archery 70m', city: 'Dharmapuri', color: '#166534', initials: 'PL', stat: '612 pts', note: 'Demo Profile' },
  { id: 'tr-4', name: 'Vignesh P.', discipline: 'Weightlifting', city: 'Thanjavur', color: '#1E3A8A', initials: 'VP', stat: '215 kg', note: 'Demo Profile' },
  { id: 'tr-5', name: 'Kavya S.', discipline: 'Badminton', city: 'Coimbatore', color: '#7C2D12', initials: 'KS', stat: 'U-17', note: 'Demo Profile' },
  { id: 'tr-6', name: 'Dinesh V.', discipline: 'Swimming', city: 'Salem', color: '#0369A1', initials: 'DV', stat: '62.4s', note: 'Demo Profile' },
];

export const PODIUM_EVENTS: Record<string, { label: string; unit: string; rows: { rank: number; name: string; city: string; mark: string; initials: string; color: string }[] }> = {
  '100m': {
    label: '100m',
    unit: 's',
    rows: [
      { rank: 1, name: 'Arjun Kumar [Demo]', city: 'Chennai', mark: '11.20s', initials: 'AK', color: '#7D1111' },
      { rank: 2, name: 'Divya R [Demo]', city: 'Madurai', mark: '11.35s', initials: 'DR', color: '#B45309' },
      { rank: 3, name: 'Rahul S [Demo]', city: 'Trichy', mark: '11.48s', initials: 'RS', color: '#166534' },
      { rank: 4, name: 'Sneha P [Demo]', city: 'Coimbatore', mark: '11.61s', initials: 'SP', color: '#1E3A8A' },
      { rank: 5, name: 'Vikram D [Demo]', city: 'Salem', mark: '11.74s', initials: 'VD', color: '#7C2D12' },
    ],
  },
  '200m': {
    label: '200m',
    unit: 's',
    rows: [
      { rank: 1, name: 'Ananya R [Demo]', city: 'Tirunelveli', mark: '22.84s', initials: 'AR', color: '#7D1111' },
      { rank: 2, name: 'Arjun Kumar [Demo]', city: 'Madurai', mark: '23.10s', initials: 'AK', color: '#B45309' },
      { rank: 3, name: 'Karthik N [Demo]', city: 'Erode', mark: '23.42s', initials: 'KN', color: '#166534' },
      { rank: 4, name: 'Meera V [Demo]', city: 'Vellore', mark: '23.79s', initials: 'MV', color: '#1E3A8A' },
      { rank: 5, name: 'Surya T [Demo]', city: 'Chennai', mark: '24.05s', initials: 'ST', color: '#7C2D12' },
    ],
  },
  '400m': {
    label: '400m',
    unit: 's',
    rows: [
      { rank: 1, name: 'Pradeep M [Demo]', city: 'Salem', mark: '50.85s', initials: 'PM', color: '#7D1111' },
      { rank: 2, name: 'Harini V [Demo]', city: 'Coimbatore', mark: '51.40s', initials: 'HV', color: '#B45309' },
      { rank: 3, name: 'Bala K [Demo]', city: 'Thanjavur', mark: '52.08s', initials: 'BK', color: '#166534' },
      { rank: 4, name: 'Deepa S [Demo]', city: 'Madurai', mark: '52.71s', initials: 'DS', color: '#1E3A8A' },
      { rank: 5, name: 'Nitin R [Demo]', city: 'Trichy', mark: '53.15s', initials: 'NR', color: '#7C2D12' },
    ],
  },
  'Long Jump': {
    label: 'Long Jump',
    unit: 'm',
    rows: [
      { rank: 1, name: 'Arjun Kumar [Demo]', city: 'Madurai', mark: '6.42m', initials: 'AK', color: '#7D1111' },
      { rank: 2, name: 'Sanjay B [Demo]', city: 'Thanjavur', mark: '6.28m', initials: 'SB', color: '#B45309' },
      { rank: 3, name: 'Keerthi M [Demo]', city: 'Chennai', mark: '6.15m', initials: 'KM', color: '#166534' },
      { rank: 4, name: 'Ashok D [Demo]', city: 'Salem', mark: '6.02m', initials: 'AD', color: '#1E3A8A' },
      { rank: 5, name: 'Revathi P [Demo]', city: 'Madurai', mark: '5.91m', initials: 'RP', color: '#7C2D12' },
    ],
  },
};

export const WEEKLY_BAR_DATA = [
  { day: 'Mon', minutes: 45, done: true },
  { day: 'Tue', minutes: 35, done: true },
  { day: 'Wed', minutes: 20, done: false },
  { day: 'Thu', minutes: 50, done: true },
  { day: 'Fri', minutes: 40, done: true },
  { day: 'Sat', minutes: 30, done: false },
  { day: 'Sun', minutes: 0, done: false },
];

export const OPPORTUNITIES_FEED = [
  {
    id: 'opp-feat',
    category: 'Competitions',
    tag: 'Featured Demo',
    title: 'Grassroots Athletics Meet 2027 [DEMO]',
    subtitle: 'Chennai · Feb 10–15, 2027',
    desc: 'Illustrative sample meet open to rural and district student-athletes. Free registration for demo walkthrough.',
    actionLabel: 'View Details →',
    to: '/competitions',
    isOfficial: false,
  },
  {
    id: 'opp-khelo',
    category: 'Scholarships',
    tag: 'Official Portal',
    title: 'Khelo India Athlete Scholarship',
    subtitle: 'Sports Authority of India (MYAS)',
    desc: 'Verify current cycle guidelines, eligibility, and official deadlines directly on kheloindia.gov.in.',
    actionLabel: 'Official Portal →',
    href: 'https://kheloindia.gov.in',
    isOfficial: true,
  },
  {
    id: 'opp-sdat',
    category: 'Funding',
    tag: 'Official Portal',
    title: 'SDAT Sports Hostels & State Support',
    subtitle: 'Sports Development Authority of TN',
    desc: 'Subsidized residential coaching & sports hostels published officially on tntalent.sdat.in.',
    actionLabel: 'Official Portal →',
    href: 'https://tntalent.sdat.in',
    isOfficial: true,
  },
  {
    id: 'opp-grant',
    category: 'Funding',
    tag: 'Demo Grant',
    title: 'Young Athlete Travel & Kit Grant [DEMO]',
    subtitle: 'Fictional Rising Stars Collective',
    desc: 'Demonstration grant illustrating how rural youth apply for inter-district travel and starter gear support.',
    actionLabel: 'Apply (Demo) →',
    to: '/sponsors',
    isOfficial: false,
  },
];
