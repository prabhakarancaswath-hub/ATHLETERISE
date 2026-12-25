export type UserRole =
  | 'athlete'
  | 'coach'
  | 'academy'
  | 'facility_owner'
  | 'organizer'
  | 'admin';

export interface UserProfile {
  user_id: number;
  age?: number | null;
  dob?: string | null;
  gender?: string | null;
  state: string;
  district?: string | null;
  taluk?: string | null;
  village?: string | null;
  is_rural: boolean;
  economic_category?: string | null;
  preferred_sports: string[];
  primary_sport?: string | null;
  training_level: string;
  bio?: string | null;
  school_or_club?: string | null;
  share_slug?: string | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  specialization?: string | null;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string | null;
  phone?: string | null;
  is_verified: number | boolean;
  auth_provider: string;
  created_at?: string;
  profile?: UserProfile | null;
}

export interface Sport {
  id: number;
  slug: string;
  name: string;
  category: string;
  olympic_status: string;
  scoring_type: string;
  scoring_unit: string;
  higher_is_better: boolean;
  disciplines: string[];
  equipment_needed: string[];
  description: string;
  beginner_tip: string;
  icon_name: string;
  accent_color: string;
  official_records_url?: string;
}

export interface DistrictEntry {
  district: string;
  lat: number;
  lng: number;
  region: string;
  taluks: string[];
}

export interface Facility {
  id: number;
  name: string;
  facility_type: string;
  state: string;
  district: string;
  taluk?: string;
  address: string;
  lat: number;
  lng: number;
  sports: string[];
  equipment_available: string[];
  opening_hours: string;
  contact_phone?: string;
  contact_email?: string;
  price_tier: 'free' | 'low_cost' | 'moderate' | 'premium';
  price_details?: string;
  is_free: boolean;
  is_govt_supported: boolean;
  accessibility_features: string[];
  photos: string[];
  description?: string;
  verification_status: string;
  is_demo: boolean;
  avg_rating?: number;
  review_count?: number;
  distance_km?: number | null;
}

export interface Competition {
  id: number;
  name: string;
  sport_slug: string;
  level: string;
  state: string;
  district: string;
  taluk?: string;
  venue: string;
  event_date: string;
  registration_deadline: string;
  eligibility?: string;
  age_category: string;
  gender_category: string;
  fee_amount: number;
  fee_notes?: string;
  contact_info?: string;
  description?: string;
  status: string;
  is_demo: boolean;
  registration_count?: number;
  my_registration_status?: string | null;
}

export interface LeaderboardRow {
  id: number;
  rank?: number;
  athlete_id: number;
  athlete_name: string;
  share_slug?: string;
  is_rural?: boolean;
  sport_slug: string;
  event_discipline: string;
  score_value: number;
  score_display: string;
  unit: string;
  level: string;
  district?: string;
  taluk?: string;
  village?: string;
  gender_category: string;
  age_category: string;
  season: string;
  record_tier: string;
  verification_status: string;
  competition_name?: string;
  certificate_url?: string;
  is_demo: boolean;
  recorded_at: string;
}

export interface TrainingDrill {
  name: string;
  duration: string;
  steps: string[];
}

export interface TrainingDay {
  day: string;
  type: 'training' | 'rest' | 'recovery_active';
  focus: string;
  estimated_minutes: number;
  intensity: string;
  drills: TrainingDrill[];
}

export interface TrainingPlan {
  id: number;
  sport_slug: string;
  experience_level: string;
  weekly_days: number;
  title: string;
  goal: string;
  schedule: TrainingDay[];
  safety_notes: string;
  generated_by: string;
  created_at?: string;
}

export interface Scholarship {
  id: number;
  title: string;
  category: string;
  organization: string;
  eligibility: string;
  benefits: string;
  state_focus: string;
  rural_priority: boolean;
  deadline_text: string;
  application_url?: string;
  source_url?: string;
  verification_status: string;
  is_demo: boolean;
}

export interface GearListing {
  id: number;
  title: string;
  category: string;
  sport_slug?: string;
  brand?: string;
  condition: string;
  price_inr?: number | null;
  original_price_inr?: number | null;
  is_donation: boolean;
  is_subsidized: boolean;
  seller_name: string;
  seller_type: string;
  district?: string;
  contact_info?: string;
  specs: Record<string, string>;
  external_url?: string | null;
  description?: string;
  is_demo: boolean;
}

export interface MarketplaceCategory {
  category: string;
  sport_slug: string;
  buying_tip: string;
  links: { label: string; url: string }[];
}
