export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon_name: string;
  icon_url: string;
  image_url: string;
  badge_text?: string;
  starting_price: number;
  est_duration: string;
  est_response_time: string;
  is_active: boolean;
  display_order: number;
}

export interface WorkerSkill {
  service_id: string;
  service_name: string;
  skill_level: 'Expert' | 'Intermediate' | 'Beginner';
  is_primary?: boolean;
}

export interface WorkerCertification {
  title: string;
  issued_by: string;
  issue_date: string;
}

export interface WorkerReview {
  id: string;
  author_name: string;
  author_avatar?: string;
  rating: number;
  date_ago: string;
  comment: string;
  is_verified_service: boolean;
}

export interface Worker {
  id: string;
  full_name: string;
  avatar_url: string;
  phone_number: string;
  tagline: string;
  bio: string;
  experience_years: number;
  rating: number;
  reviews_count: number;
  completed_jobs: number;
  is_verified: boolean;
  is_available: boolean;
  distance_km: number;
  city: string;
  base_inspection_fee: number;
  min_est_price: number;
  max_est_price: number;
  skills: WorkerSkill[];
  certifications: WorkerCertification[];
  reviews: WorkerReview[];
  matchScore?: number;
  matchBreakdown?: {
    skillScore: number;
    availabilityScore: number;
    distanceScore: number;
    ratingScore: number;
    experienceScore: number;
  };
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  house_no: string;
  street_area: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
  is_default: boolean;
}

export interface Customer {
  id: string;
  full_name: string;
  phone_number: string;
  email?: string;
  avatar_url?: string;
}

export interface AIAssessmentResult {
  identified_issue: string;
  complexity: 'Low' | 'Medium' | 'High';
  complexity_desc: string;
  recommended_expert: string;
  risk_factors: string[];
  analysis_time: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  worker_id: string;
  worker_name: string;
  worker_avatar: string;
  worker_rating: number;
  worker_phone: string;
  service_id: string;
  service_name: string;
  service_icon: string;
  address: Address;
  status:
    | 'PENDING'
    | 'WORKER_NOTIFIED'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'REMATCHING'
    | 'WORKER_TRAVELLING'
    | 'WORKER_ARRIVED'
    | 'WORK_STARTED'
    | 'WORK_COMPLETED'
    | 'CANCELLED';
  problem_description: string;
  ai_assessment?: AIAssessmentResult;
  photos: string[];
  preferred_date: string;
  preferred_time_slot: string;
  urgency: 'Standard' | 'Emergency';
  booking_fee: number;
  min_est_price: number;
  max_est_price: number;
  final_amount?: number;
  eta_minutes: number;
  status_history: {
    status: string;
    note: string;
    timestamp: string;
  }[];
  created_at: string;
  updated_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'BOOKING_UPDATE' | 'PAYMENT' | 'REMATCH' | 'SYSTEM';
  link_url?: string;
  is_read: boolean;
  created_at: string;
}
