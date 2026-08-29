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
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  house_no: string;
  street_area: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  is_default: boolean;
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
  ai_assessment?: {
    identified_issue: string;
    complexity: 'Low' | 'Medium' | 'High';
    complexity_desc: string;
    recommended_expert: string;
    risk_factors: string[];
    analysis_time: string;
  };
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

// Initial Services matching Stitch Bento Grid & Directory
export const initialServices: ServiceCategory[] = [
  {
    id: 'plumbing',
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Expert leak repairs, pipe installations, blockages, and full bathroom fittings by licensed professionals.',
    icon_name: 'plumbing',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1V-ggPnQ8lYEHQEgpOy9VV3in7DJtxBd4-_6diaiynOQG2FslTHx0F9CiiZZm_ZwqfL9_j1tVHWRaD3O9lbjUKQbt5Aa8m4JH_dSlFxUj4J6K1njVVDIy7tC1ngWsQS6uDBAcZye24coyDWM-lgQBEDE8LbjZmkdX6gYHJ1rmp9_9v42m7QJafsuF_ZwbRcb6XgSV5T0l9Y41qvZoe118fiXYEN0QDfBX95nzBJ_iitzxfhxWnR8IYhx8pH',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC3WA-FTBrjiRYSyxA7K3VH3tmikkeWVqHQlP8uq8tcH-Xx5mhKL5JtteFIH_nBlRIAebMS9DMX9ArQi4mU17O6gnIrdgtbhchWQ6rgdTimzA900jmJ35g7ADwpCGq2fbusRx1083_cVSJJ5AKt6wLST9w-nh4uRLqxjZ33HV3c6znF-GVnAjbdrSt4LINL2C8aEm5I_XZLuYmRL8AEwQZr8OPFyHS58daRdH_uui5aVRYjNYhn-lRFGg',
    badge_text: 'Popular',
    starting_price: 199,
    est_duration: '30-60 mins',
    est_response_time: '21 mins',
    is_active: true,
    display_order: 1,
  },
  {
    id: 'electrical',
    name: 'Electrical',
    slug: 'electrical',
    description: 'Safe and reliable wiring, fixture installations, and fault repairs handled by certified electricians.',
    icon_name: 'electrical_services',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1VZes9L-nO_HSgmBok3spRrgaJ3b4knzrYeJZQ2hsCjhp2Jd-4U5gQPCWm-XanS6iiy1PbNTpm4g4Ccjn9tpa-9tdAPxD90fA60tzZhiYHLLE36mp7Kz4RCKmufm_s4jUw_sPI3PKpiXjQgDNwTswpeCLoZ7v7BolCN8iSF6QPYAmF3Li3g5T_p9ISry7MmuZLeTdIW8fmy5CgQ3Kxc1SyodebrNoqHWVQ4l0pSbbrwrSAqh_gYufVfnGM',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_lm4r3qUHtxHIr3w717v2YpqZwY1jiEFJbwrBtCfzPffqSDYbIWYZ3r9bCjnhfOpcVVqC3Z0etLSv4EFv72ANbsthVbZ0LGhn95mQOaoc07_HzDtInShnXBlkFTNIcQt6b6stJTm3t2PGhgP-9jHe2CHpwDDU5x4zECb-KSN88YAoStVVFxgxt2PNVLH046Bkmh5I-2Vt4vqSBsO0GY9EfO7Oi_rhzh9VkOLIoD1ZHAbDctkOJqicew',
    badge_text: 'Premium',
    starting_price: 149,
    est_duration: '30-45 mins',
    est_response_time: '14 mins',
    is_active: true,
    display_order: 2,
  },
  {
    id: 'carpentry',
    name: 'Carpentry',
    slug: 'carpentry',
    description: 'Custom furniture crafting, general woodwork repairs, door installations, and lock replacements.',
    icon_name: 'carpenter',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1UF0aX8hwvkmTYkTKC-FpxSX5Pt9x62ddblgcTYBa_bzyeT8o9N4XWLonfD-iGdyuQIyYKd88fVvj7uz4niMvS0D1WIjZ0XnoUuJ8NYG9mRHBmsKwm2d7mt-3XozFHXxq7uDTSS3pP9IA8sfDAoLDjN1U8nZ1_3g_3uZaUSjT-kNA4QohZE5WFE87YfI05Off35iGD_M4_e2DPbI2V_2hq8M7H9sXQ5iY6UG6WBOWUGFQTIwv5hNJ7Pqbk',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQJhqmeejnSyQxyxULvlK8NM4CleYryx1iX4deZovpxNXSxJd1YD50jI3ciFBROAg95cwPpNOJl2BOQJQOb3GvdsKLZLuGiwZVo59lluzJLMnL5Xc4wR04oJxbdmOFe4fdc1X6RJKpiZ3_H7NovavwnkcaX6P3BBUvgabK2KOSga91UbB7LjEPdxe3u1kNTNesWigYpAJxw5_E9NJg5Pv34_dpVHHAI84XU5oKJuhnw_i6IsPq2REafw',
    badge_text: 'Crafted',
    starting_price: 199,
    est_duration: '45-90 mins',
    est_response_time: '44 mins',
    is_active: true,
    display_order: 3,
  },
  {
    id: 'ac-repair',
    name: 'AC Repair',
    slug: 'ac-repair',
    description: 'Comprehensive servicing, gas refilling, installation, and deep cleaning for all split and window ACs.',
    icon_name: 'ac_unit',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1WS57TKcYe19fF8o7FbdSlFaH3ko3Lm6pwIoveTaDNYwAytJj1o1NHL2S8c9EPJqHyEh1uEHOJM_bJVEfEKxRteounpj9jIiftIc57x475v-xmnIGQS5RTCXSwtwsNNXy5uNwnGBl57ebLaZjTwTNTPZleVVu3ARbXAaPKp7ka9RFjPnNOLfkqKXBi0G0XahFYvXxPclBz1VFDJW6pm7yjDl7XqKkYC728pjKr2BaEcVRJSCj_JerTE-s8q',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAZ7GFmVOSlpWktvGBlUohawUa7WrhUscKYTLrKzGFgcLzgsxAKlRq7UXmUUAwwz8gUnh9zM-lQzCQIQaPyB5OBiqXW_JpSd_I3j7vnoTQtKVAH72gTT118psBZiwK8KcO3NKV5OfGRjQlFdz7CW35L2OBNrV4HO8pdoHs40KtFcpzr-qdbAm-Cz1Es8jeBQNWjILVHq0srYtisABNn2r_qGXQbkfUUYRaCvNczzsvO1-tx1mb6d9g4VQ',
    badge_text: 'Seasonal',
    starting_price: 399,
    est_duration: '45-60 mins',
    est_response_time: '29 mins',
    is_active: true,
    display_order: 4,
  },
  {
    id: 'appliance-repair',
    name: 'Appliance Repair',
    slug: 'appliance-repair',
    description: 'Washing machines, refrigerators, microwaves, and more. Swift diagnosis and authentic parts replacement.',
    icon_name: 'home_repair_service',
    icon_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3JVGtHgothtpt2sStZ1TlBwBfJxwhTsHs0ggJbXAkcy27CkENtzPYH0jLYn-uik4p8niQ4WEaDdecLeS6xkXEMTSGc0IDrO6IHhtobaqD0kTka1bEVYn8GYwFM1LLu52UatgHcyet-rRR7Adt-_GuyNuBPqdSFFURlBLqcRcL2VXVV8vlAIYSxZmjFbajNNRpfWb7q8ESk5LxAVdBTEd9f-M9Qxn__jwNOHMAksKo8rQyx5DHrfETag',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3JVGtHgothtpt2sStZ1TlBwBfJxwhTsHs0ggJbXAkcy27CkENtzPYH0jLYn-uik4p8niQ4WEaDdecLeS6xkXEMTSGc0IDrO6IHhtobaqD0kTka1bEVYn8GYwFM1LLu52UatgHcyet-rRR7Adt-_GuyNuBPqdSFFURlBLqcRcL2VXVV8vlAIYSxZmjFbajNNRpfWb7q8ESk5LxAVdBTEd9f-M9Qxn__jwNOHMAksKo8rQyx5DHrfETag',
    badge_text: 'Verified',
    starting_price: 299,
    est_duration: '45-60 mins',
    est_response_time: '32 mins',
    is_active: true,
    display_order: 5,
  },
  {
    id: 'home-cleaning',
    name: 'Home Cleaning',
    slug: 'home-cleaning',
    description: 'Deep cleaning for entire homes, specific rooms, or move-in/move-out services using professional equipment.',
    icon_name: 'cleaning_services',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1XdDwN9GYBO6KUQqX-91A3huzJk2joh4f1l8OYZYSU9Fd7fAb2N-hYDGQ9IaZUAq2-rAASzNYtTI0hW1sGwsIsximT7MO4hMINPHo8YEGqJU7xKNhzi0mI_PV7OOdJcLdTau2ch08nNRXwFoHMmaTuH7Y8B2bidbju_i5OorV5Qst5zb_zADXJs-xmSFum_LJR13UbPJFGvmEadfxKAt59UWEH3dFacDmpIKhiFVlnfhkwbmW9V61ylhjHB',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCZgmBV4b03_egJPWRDfweG3AyEs7IBtq-Ptnrd83WQrJbbNBqMUbR1UmNYE0ATxXgwmCJwuqrErWTg9sbL6xn2huOKfctzkHIXL-55EcMLTG6HElOsnnqX2Izt9BNf44z1SmSB7zSjC5o9t25a4gzNyt7mMI7eyu_Xdv0TJSb8f8SiAMaqtJjQJbR8av2yj0Nb8A4BYpVqL4nExavXSTxFNguL5JGbNAFaauLGhhM75J8nJJppsJ5QsQ',
    badge_text: 'Deep Clean',
    starting_price: 999,
    est_duration: '2-4 hours',
    est_response_time: '35 mins',
    is_active: true,
    display_order: 6,
  },
  {
    id: 'bathroom-cleaning',
    name: 'Bathroom Cleaning',
    slug: 'bathroom-cleaning',
    description: 'Intense scrubbing, stain removal, tile sanitization, and germ protection for fresh, sparkling bathrooms.',
    icon_name: 'sanitizer',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1XdDwN9GYBO6KUQqX-91A3huzJk2joh4f1l8OYZYSU9Fd7fAb2N-hYDGQ9IaZUAq2-rAASzNYtTI0hW1sGwsIsximT7MO4hMINPHo8YEGqJU7xKNhzi0mI_PV7OOdJcLdTau2ch08nNRXwFoHMmaTuH7Y8B2bidbju_i5OorV5Qst5zb_zADXJs-xmSFum_LJR13UbPJFGvmEadfxKAt59UWEH3dFacDmpIKhiFVlnfhkwbmW9V61ylhjHB',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQXoALqRJuvyQTcLkrLnYIbEAHMvCKxydalT3mGL1pp_qNA88Z5JrCjpjBuZqtq8GUJktucSeu6rFXQDrwXEHvpn_Nt22js8ghcgao5wfJyUjervX41pF0V64kFpqrdU43JEcqOEWT9WpnJ6v0Uqo0WEd3dfi3_26ELRnPsmVkUHVhvVToj_Z4oCLJQUrFA_5pXIPraPUH6zNruHC-Ov-mYjFGOI_JAV6ja6zENgjLirQXGHMWhOi0mQ',
    badge_text: 'Sanitized',
    starting_price: 399,
    est_duration: '45-75 mins',
    est_response_time: '30 mins',
    is_active: true,
    display_order: 7,
  },
  {
    id: 'drainage-cleaning',
    name: 'Drainage Cleaning',
    slug: 'drainage-cleaning',
    description: 'Unclog stubborn drain lines, high-pressure water jetting, grease removal, and odour mitigation.',
    icon_name: 'water_damage',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1V-ggPnQ8lYEHQEgpOy9VV3in7DJtxBd4-_6diaiynOQG2FslTHx0F9CiiZZm_ZwqfL9_j1tVHWRaD3O9lbjUKQbt5Aa8m4JH_dSlFxUj4J6K1njVVDIy7tC1ngWsQS6uDBAcZye24coyDWM-lgQBEDE8LbjZmkdX6gYHJ1rmp9_9v42m7QJafsuF_ZwbRcb6XgSV5T0l9Y41qvZoe118fiXYEN0QDfBX95nzBJ_iitzxfhxWnR8IYhx8pH',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC3WA-FTBrjiRYSyxA7K3VH3tmikkeWVqHQlP8uq8tcH-Xx5mhKL5JtteFIH_nBlRIAebMS9DMX9ArQi4mU17O6gnIrdgtbhchWQ6rgdTimzA900jmJ35g7ADwpCGq2fbusRx1083_cVSJJ5AKt6wLST9w-nh4uRLqxjZ33HV3c6znF-GVnAjbdrSt4LINL2C8aEm5I_XZLuYmRL8AEwQZr8OPFyHS58daRdH_uui5aVRYjNYhn-lRFGg',
    badge_text: 'Urgent',
    starting_price: 499,
    est_duration: '45-90 mins',
    est_response_time: '25 mins',
    is_active: true,
    display_order: 8,
  },
  {
    id: 'painting',
    name: 'Painting',
    slug: 'painting',
    description: 'Interior and exterior wall painting, waterproof putty application, and smooth designer finishes.',
    icon_name: 'format_paint',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1VU8eZEk7NEMlpMOQKGbQoO8lfRpvxWrgW5BWml7xZyVdzx3RPM3i_ZORXykShFjXtgWpHbKv68xwFV_Sf-ZGD_17wCl8zaYdEnY5yR26OvCZQfXRNWFHT3cNBvpISrDNWSFW37N4Q2Rrys7TkLu7lFLwVVIs-fsi_DgaW_P18gNx3ToukFWnZ1DYCkn-KpUN6nbiux123FquQKHPi93ivtXETvBSi_BwqYXhDxJAle_z8ZAFdknPkH2fnU',
    image_url: 'https://lh3.googleusercontent.com/aida/AEtjO1V8dFvwO34N9pTeUwl8RA07sgqzadAjQg-CC8Mp9LC1lzdfl3_MaSIomcttVN9UwoRAjXnwkTTubO7-oJTvF_RG7aPiQ2ehardLbCiJgNKYC-iiCjDekBbwTxtD8wofhoBSd9b3ZYV0y5Bv_qOZ7Hualg9mVcOdsYTGSV6Am1YLqIGOmEsF5tJvCciMm6URsJ-8gNSm2BJ6JFSsjkAsg120gkY7xq2F8-vetHuxFMIjdYhEVjHLFVkFF2CZ',
    badge_text: 'Fresh Look',
    starting_price: 1499,
    est_duration: '1-3 days',
    est_response_time: '44 mins',
    is_active: true,
    display_order: 9,
  },
  {
    id: 'general-handyman',
    name: 'General Handyman',
    slug: 'general-handyman',
    description: 'TV wall mounting, drilling, curtain rods, minor tile fixes, shelf fittings, and general quick fixes.',
    icon_name: 'handyman',
    icon_url: 'https://lh3.googleusercontent.com/aida/AEtjO1Vi26SCtP8gHkH5-9JT8S9opI_pZbCOnjHsyc2ha-t2Is7_i0QoVbGxh1esjJMKGsWwTWlDRzHQ1tMcISvDWs7Ye7bupv2Mr5sJmspV7eCopm-bb3OIjSVHHBGOPY9OmCNoy3AuD4_KZ3EkGO_jDVNMvXJSg6qpjWDhAkWIoK4a-iufoyKEuKgLyEa9htq3DuZUAiSbxaw1IjBdaczOtYxAYslUnYWhLov6Ee61wSWnRwMn85hPVgv-Mx8',
    image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCpV60Talp9UxUti6eRzz8ZCKk4n9wSVjtBouzqANVnki9X-R3uae-yzuwfkctQRjy_ERSjnGU_X3_rWPLilyQGxRnAw61qdMqo-dbgnO2NQIyyAY_YRIXQo3EHihw2fn_YTftV0_tbSPH0uQWZ2EmE5yUCCWJfCTptqiulDUWSq6pKQu_JaTDMwA2jz8myD6dnxsiC8mWPUbarnNYkNdf5gj7v6I1dFk4lFzd7xSMcKiVVqBOmKmrQ3w',
    badge_text: 'All-in-One',
    starting_price: 199,
    est_duration: '30-60 mins',
    est_response_time: '18 mins',
    is_active: true,
    display_order: 10,
  }
];

// Initial Workers Matching Stitch Screen Profiles
export const initialWorkers: Worker[] = [
  {
    id: 'worker-ravi-kumar',
    full_name: 'Ravi Kumar',
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIyPxxY-ototX02RwHjkl_IkeKH2frWeaWWLYgYg7axxc3ChEtWq_lZ6sUkMKJ_hhHDk5NM3SIV6Nq3I1D5gIV2XQm5j6b0iVDJ0H5VGVYAkmV98w_TEyfOdrYmhtSPrdeejLkgdFztUmzIKGiLeJ3kOj-QgFwml1lmY8OOLK5ygTv3l6TUWKTahDBDMiLy9_ql0LkQxxbg8Ck7R3RfsDffsSeoUbS4exyqGiVAkAWIbIc6P-enzlI1Q',
    phone_number: '+91 98450 12345',
    tagline: 'Expert Plumber • 8 Years Exp.',
    bio: 'Expert plumber with 8 years of experience in residential and commercial repairs. I specialize in rapid leak detection, complex pipe re-routing, and modern fixture installation. Committed to leaving every workspace cleaner than I found it, providing transparent pricing, and ensuring long-lasting solutions for all plumbing needs.',
    experience_years: 8,
    rating: 4.9,
    reviews_count: 128,
    completed_jobs: 520,
    is_verified: true,
    is_available: true,
    distance_km: 1.8,
    city: 'Bangalore',
    base_inspection_fee: 49,
    min_est_price: 500,
    max_est_price: 800,
    skills: [
      { service_id: 'plumbing', service_name: 'Plumbing', skill_level: 'Expert', is_primary: true },
      { service_id: 'drainage-cleaning', service_name: 'Drainage Cleaning', skill_level: 'Expert' },
      { service_id: 'electrical', service_name: 'Electrical', skill_level: 'Intermediate' },
      { service_id: 'carpentry', service_name: 'Carpentry', skill_level: 'Beginner' }
    ],
    certifications: [
      { title: 'Master Plumber License (State Board)', issued_by: 'Karnataka State Directorate', issue_date: 'Jan 2018' },
      { title: 'Advanced Pipefitting & Water System Certification', issued_by: 'National Skill Development Corp', issue_date: 'Mar 2016' }
    ],
    reviews: [
      {
        id: 'rev-1',
        author_name: 'Arjun S.',
        author_avatar: 'AS',
        rating: 5,
        date_ago: '2 days ago',
        comment: 'Ravi was extremely professional. He arrived exactly on time, diagnosed the hidden leak behind our shower wall within 15 minutes, and fixed it without causing major tile damage. Highly recommend!',
        is_verified_service: true
      },
      {
        id: 'rev-2',
        author_name: 'Priya K.',
        author_avatar: 'PK',
        rating: 4,
        date_ago: '1 week ago',
        comment: 'Good work installing the new geyser. Left the bathroom clean. Four stars because he had to go back to get a specific valve, which took a bit of extra time, but otherwise great service.',
        is_verified_service: true
      },
      {
        id: 'rev-3',
        author_name: 'Meera R.',
        author_avatar: 'MR',
        rating: 5,
        date_ago: '3 weeks ago',
        comment: 'Excellent service. Fixed the kitchen sink blockage perfectly. Very polite and respectful of the property.',
        is_verified_service: true
      }
    ]
  },
  {
    id: 'worker-rajesh-k',
    full_name: 'Rajesh K.',
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBTMLtFbR42f5cXPy7fk7LB8CspyzLDG4B1en-VGF3k5zP5vzn8p8mCv_3COch5cGOn-nI-_z6ACE8BUCBUVdjDSM9m05n8GY0Let2j7DpxaR1QlR9a9aqruzJ7JKk8Wn8z_wkq6JihEzd2daMIHgZuU2TsUWj5K94Hp3SnfOkRpRcwV2bjhm5RheHLVszxlATM1QUEpn_B-myzbWLFUqGbkdFFgcURCrWCpEIbVeiiLW6rQGo328yQcw',
    phone_number: '+91 98200 45678',
    tagline: 'Expert Plumber • 10+ Years Exp.',
    bio: 'Dedicated master plumber with a decade of on-ground experience solving acute household plumbing, pressure booster pumps, and sewer drainage issues. Quick turnaround with warranty on all work.',
    experience_years: 10,
    rating: 4.8,
    reviews_count: 120,
    completed_jobs: 340,
    is_verified: true,
    is_available: true,
    distance_km: 2.4,
    city: 'Mumbai',
    base_inspection_fee: 49,
    min_est_price: 500,
    max_est_price: 800,
    skills: [
      { service_id: 'plumbing', service_name: 'Plumbing', skill_level: 'Expert', is_primary: true },
      { service_id: 'general-handyman', service_name: 'General Handyman', skill_level: 'Intermediate' }
    ],
    certifications: [
      { title: 'Certified Sanitary Specialist', issued_by: 'Plumbing Guild of India', issue_date: 'Feb 2015' }
    ],
    reviews: [
      {
        id: 'rev-4',
        author_name: 'Kavita N.',
        rating: 5,
        date_ago: '4 days ago',
        comment: 'Rajesh fixed an emergency tap blowout in our 3rd-floor apartment. Fast arrival and neat work!',
        is_verified_service: true
      }
    ]
  },
  {
    id: 'worker-priya-s',
    full_name: 'Priya S.',
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKwA6Fh_9T9SQCD77LBrFAAIAg8I6X2LPYQT-Aau5VnIsg7gZddgtKWJBiTVrMAFTYqhJYiqwevZNm_hB9oftFcOqrDbTUd-aytBrK0JCIaFM6w3Ywp70m3EmcK49NytHxFsUwBPvWJj_2U4k5RZiVIPzNmgTmTTHuM1XKFZjsN9vI9w-jq4fi2G1RC8ZfvbPPOH5ialBqt76pmo35UiX1Jn9j5arZUC8EtU5mNCuTN8LyUunYb57tLQ',
    phone_number: '+91 98333 78901',
    tagline: 'Senior Pipefitter • 8 Years Exp.',
    bio: 'Precision-driven technician specializing in bathroom renovations, internal line leak tracing, and modern modular plumbing hardware.',
    experience_years: 8,
    rating: 4.9,
    reviews_count: 85,
    completed_jobs: 210,
    is_verified: true,
    is_available: true,
    distance_km: 3.1,
    city: 'Mumbai',
    base_inspection_fee: 49,
    min_est_price: 600,
    max_est_price: 900,
    skills: [
      { service_id: 'plumbing', service_name: 'Plumbing', skill_level: 'Expert', is_primary: true },
      { service_id: 'drainage-cleaning', service_name: 'Drainage Cleaning', skill_level: 'Expert' }
    ],
    certifications: [
      { title: 'Hydro-Jetting & Pipeline Inspection', issued_by: 'Skill India Mission', issue_date: 'Aug 2019' }
    ],
    reviews: [
      {
        id: 'rev-5',
        author_name: 'Deepak V.',
        rating: 5,
        date_ago: '1 week ago',
        comment: 'Priya diagnosed an under-floor leak using an acoustic tool and saved us from tearing down tiles!',
        is_verified_service: true
      }
    ]
  },
  {
    id: 'worker-amit-p',
    full_name: 'Amit P.',
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDz5Dw5GBGSa2KQ2mgSN1VqrgQfgZeDTQXtY4cnhU7T2hYlKC_AVMY6y9XkjBUGX906urWqJnUa8GNYXMwfF3fV-XDhP7a5d51Wd94tufRCFm1tihJ1byFO5YyYZ2mJuxQ7LVviax3-ax_viYBcc1ZcaXME77h0fWqp6bp-UepAslOA_A2HQOuy8S0ejhsspLu6MUS5ZTtne77zFoU0u37ILabUDRvXIcRqoPCi75JgjzdzZaxq0uZOJg',
    phone_number: '+91 98111 23456',
    tagline: 'Master Plumber • 15+ Years Exp.',
    bio: 'Over 15 years servicing high-rise complexes and bungalows. Complete plumbing solutions from solar water lines to underground sump pipelines.',
    experience_years: 15,
    rating: 4.7,
    reviews_count: 240,
    completed_jobs: 820,
    is_verified: true,
    is_available: true,
    distance_km: 4.5,
    city: 'Mumbai',
    base_inspection_fee: 49,
    min_est_price: 700,
    max_est_price: 1200,
    skills: [
      { service_id: 'plumbing', service_name: 'Plumbing', skill_level: 'Expert', is_primary: true },
      { service_id: 'general-handyman', service_name: 'General Handyman', skill_level: 'Intermediate' }
    ],
    certifications: [
      { title: 'Veteran Master Craftsman Certificate', issued_by: 'All India Vocational Council', issue_date: 'Jun 2011' }
    ],
    reviews: [
      {
        id: 'rev-6',
        author_name: 'Siddharth M.',
        rating: 5,
        date_ago: '2 weeks ago',
        comment: 'Incredible depth of knowledge. Solved water pressure issues across 3 bathrooms in our villa.',
        is_verified_service: true
      }
    ]
  },
  {
    id: 'worker-suresh-m',
    full_name: 'Suresh M.',
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoDqWvUlKzXphhyeu9GoVeX9RMdFUW3w8Tuz5NrBtJ1onuECzmegPNaVuwT5_Cku24qOu7vjNleqbRjV338iUHeWLXwyJVqZkCMd3JtE3PVrMwSp5eALRiDIzQJxz-PTWTsuG4P_TEkcyGRCTNzWn-26kg3qqZQ5ZkFOYQfOPzNNwKYwEJe11f7eFHtn0_HtCbpKC-N9P7PNcWLljWj70pf9xAfUYSswPowF9oRVSVWwYWmFXYmYbs8w',
    phone_number: '+91 97400 55667',
    tagline: 'Licensed Senior Electrician • 9 Years Exp.',
    bio: 'Government licensed Grade-A electrician. Expert in main distribution boards, short-circuit troubleshooting, heavy inverter setup, and smart lighting.',
    experience_years: 9,
    rating: 4.9,
    reviews_count: 145,
    completed_jobs: 460,
    is_verified: true,
    is_available: true,
    distance_km: 1.4,
    city: 'Bangalore',
    base_inspection_fee: 49,
    min_est_price: 450,
    max_est_price: 750,
    skills: [
      { service_id: 'electrical', service_name: 'Electrical', skill_level: 'Expert', is_primary: true },
      { service_id: 'ac-repair', service_name: 'AC Repair', skill_level: 'Intermediate' }
    ],
    certifications: [
      { title: 'Electrical Supervisor License Grade A', issued_by: 'Electrical Inspectorate', issue_date: 'Apr 2017' }
    ],
    reviews: []
  },
  {
    id: 'worker-vikram-r',
    full_name: 'Vikram R.',
    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlvHgr8XfeKA2DaQILiXH3WT0b8ywxaic6AuWb6EOqvo78MnKuqx9D6mkfxMlU0grmuKKbhzBWvoTbpHN3EORNViiuRqhfCKPvSewFjxUrl9hEW_YyaOKMRPUvmnp98HmD4j85CD152DeVuw7kXUVWTqnuOOhlfI5_qpWGL1nHiK5ruxZ6uNl77GOSg05hs0BgW0KiE1Ks3XZWmdrTCHvb2qUOJwbDGxDIy-CK_0YuTwz6Jl0lV_Y3Bw',
    phone_number: '+91 98860 99887',
    tagline: 'HVAC Specialist • 7 Years Exp.',
    bio: 'Certified heating & refrigeration engineer. Inverter AC PCB board repair, jet chemical foam washing, gas recharging, and copper piping installations.',
    experience_years: 7,
    rating: 4.8,
    reviews_count: 98,
    completed_jobs: 310,
    is_verified: true,
    is_available: true,
    distance_km: 3.5,
    city: 'Bangalore',
    base_inspection_fee: 49,
    min_est_price: 600,
    max_est_price: 1100,
    skills: [
      { service_id: 'ac-repair', service_name: 'AC Repair', skill_level: 'Expert', is_primary: true },
      { service_id: 'appliance-repair', service_name: 'Appliance Repair', skill_level: 'Intermediate' }
    ],
    certifications: [
      { title: 'Refrigerant & HVAC Handler Level 2', issued_by: 'Indian Society of Heating & Air Conditioning', issue_date: 'Nov 2018' }
    ],
    reviews: []
  }
];

// Initial Customer Data
export const initialCustomer = {
  id: 'cust-amit-1',
  full_name: 'Amit Sharma',
  phone_number: '+91 98765 43210',
  email: 'amit.sharma@example.com',
  avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCo0oY7rguwi0tHNuStMYQ7ALWYe2kSNQgSPF3keWpgWcf-C978DUwDcAN1ri1g3KM9W-wwrWPwsBXjtI2Z6YVVG_DuiMHGL_tvHH8iSm_XfX5dPpWG7VRFhhEp4Do--Vhp0wVfL4tpM760pxUFNlUcoDuycvhwmoVVPN55NV86XQ36ViHwmGbG4gN1OBQe0dW_ZGbzfm0F0y6n25o2qO9FCS8p9AfonUyPsxUZjFz00fZqjQ73oIucQ',
};

// Initial Saved Addresses
export const initialAddresses: Address[] = [
  {
    id: 'addr-1',
    label: 'Home',
    house_no: 'Apt 4B, Building 1',
    street_area: '123 Main Street, Downtown',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    is_default: true,
  },
  {
    id: 'addr-2',
    label: 'Work',
    house_no: 'Tech Hub Tower, Floor 12',
    street_area: '456 Market Road, Cyber City',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400051',
    is_default: false,
  }
];

// Initial Booking with realistic live status matching Stitch Dashboard
export const initialBookings: Booking[] = [
  {
    id: 'book-active-1',
    booking_code: 'LC-98274',
    customer_id: 'cust-amit-1',
    customer_name: 'Amit Sharma',
    customer_phone: '+91 98765 43210',
    worker_id: 'worker-rajesh-k',
    worker_name: 'Rajesh K.',
    worker_avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBTMLtFbR42f5cXPy7fk7LB8CspyzLDG4B1en-VGF3k5zP5vzn8p8mCv_3COch5cGOn-nI-_z6ACE8BUCBUVdjDSM9m05n8GY0Let2j7DpxaR1QlR9a9aqruzJ7JKk8Wn8z_wkq6JihEzd2daMIHgZuU2TsUWj5K94Hp3SnfOkRpRcwV2bjhm5RheHLVszxlATM1QUEpn_B-myzbWLFUqGbkdFFgcURCrWCpEIbVeiiLW6rQGo328yQcw',
    worker_rating: 4.8,
    worker_phone: '+91 98200 45678',
    service_id: 'plumbing',
    service_name: 'Plumbing Repair',
    service_icon: 'plumbing',
    address: initialAddresses[0],
    status: 'WORKER_TRAVELLING',
    problem_description: 'Continuous leak under the kitchen sink. Trap pipe is cracked and water is pooling on the cabinet floor.',
    ai_assessment: {
      identified_issue: 'Pipe leakage / drainage blockage',
      complexity: 'Medium',
      complexity_desc: 'Requires standard professional tools, part replacement likely.',
      recommended_expert: 'Professional Plumber (Verified Specialist)',
      risk_factors: ['Water Damage Risk', 'Indoor Plumbing'],
      analysis_time: '0.8s'
    },
    photos: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAdmT2ARjyf6Ttk_WpzP2CmTqdzeLC-jpOEmJR-MZFxHgUo2PrqhD73RrL3XQIIU6G-QXxf-dP2ivRHC_3xywzFf7F0uA_ieOiOZ08A4nNuCseUwi9MSUvGflKXEyoWtsfXU0KRdiw2p6tctnrZtl6nNSNOtao2PG4udkvhd47xCNZk4zS6FvfioUgH4EUZ9rbI4c5ODeUN1MX-Eol0jx4N5hrceSoVNEFapSVpdmu4eahWsSKQ86bz3g'
    ],
    preferred_date: new Date().toISOString().split('T')[0],
    preferred_time_slot: 'Morning (8AM - 12PM)',
    urgency: 'Standard',
    booking_fee: 49,
    min_est_price: 500,
    max_est_price: 800,
    eta_minutes: 15,
    status_history: [
      { status: 'PENDING', note: 'Booking request created with ₹49 fee paid.', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { status: 'WORKER_NOTIFIED', note: 'Worker Rajesh K. notified.', timestamp: new Date(Date.now() - 3000000).toISOString() },
      { status: 'ACCEPTED', note: 'Rajesh K. accepted the job.', timestamp: new Date(Date.now() - 2400000).toISOString() },
      { status: 'WORKER_TRAVELLING', note: 'Worker is on the way to your location (ETA ~15 mins).', timestamp: new Date(Date.now() - 600000).toISOString() }
    ],
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Initial In-App Notifications
export const initialNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Plumber is on the way',
    message: 'Rajesh K. is travelling to your location. Expected arrival in ~15 mins.',
    type: 'BOOKING_UPDATE',
    link_url: '/tracking/LC-98274',
    is_read: false,
    created_at: new Date(Date.now() - 600000).toISOString()
  },
  {
    id: 'notif-2',
    title: 'Payment Successful',
    message: '₹49 inspection fee received for Booking #LC-98274.',
    type: 'PAYMENT',
    link_url: '/tracking/LC-98274',
    is_read: true,
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'notif-3',
    title: 'Welcome to LabourConnect',
    message: 'Find verified skilled workers across 10+ categories in your city.',
    type: 'SYSTEM',
    is_read: true,
    created_at: new Date(Date.now() - 86400000).toISOString()
  }
];
