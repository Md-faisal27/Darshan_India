export type UILanguage = "en" | "hi";

export type SupportedLanguage = "en" | "hi" | "es" | "fr" | "de" | "ja";

export type UserRole = "guest" | "traveler" | "editor" | "admin";

export type PassProductCode = "DAY" | "TRIP7";

export type PassStatus = "unused" | "active" | "expired";

export type LandmarkStatus = "draft" | "reviewed" | "published";

export type LandmarkCategory =
  | "ghat"
  | "temple"
  | "fort"
  | "palace"
  | "monument"
  | "market"
  | "garden"
  | "museum"
  | "observatory"
  | "stepwell";

export type InterestTag = "history" | "food" | "architecture" | "spirituality" | "culture";

export type InteractionType = "narration" | "qa" | "translate" | "scan";

export type ConfidenceLevel = "high" | "medium" | "low";

export type ReportStatus = "open" | "reviewed" | "resolved" | "dismissed";

export interface SourceCitation {
  id: string;
  label: string;
  publisher: string;
  url?: string;
  verified_at?: string;
  excerpt?: string;
}

export interface LandmarkContent {
  id: string;
  landmark_id: string;
  language: UILanguage;
  audio_script: string;
  fact_sheet: string;
  quick_facts: string[];
  etiquette_tips: string[];
  sources: SourceCitation[];
  audio_url: string;
  duration_seconds: number;
  reviewed_by: string;
  reviewed_at: string;
  updated_at: string;
}

export interface City {
  id: string;
  slug: "varanasi" | "agra" | "jaipur" | string;
  name: string;
  name_hi: string;
  state: string;
  country: string;
  tagline: string;
  tagline_hi: string;
  description: string;
  description_hi: string;
  languages: SupportedLanguage[];
  is_live: boolean;
  center: { lat: number; lng: number };
  map_bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number };
  hero_gradient: string;
  accent_hex: string;
  offline_pack_mb: number;
  landmark_count?: number;
}

export interface Landmark {
  id: string;
  city_id: string;
  city_slug: string;
  slug: string;
  name: string;
  name_hi: string;
  lat: number;
  lng: number;
  radius_m: number;
  category: LandmarkCategory;
  tags: InterestTag[];
  status: LandmarkStatus;
  visiting_hours: string;
  entry_note: string;
  content: {
    en: LandmarkContent;
    hi: LandmarkContent;
  };
}

export interface NearbyLandmark extends Landmark {
  distance_m: number;
  within_radius: boolean;
  score: number;
}

export interface PassProduct {
  id: string;
  code: PassProductCode;
  name: string;
  name_hi: string;
  description: string;
  description_hi: string;
  price_inr: number;
  duration_hours: number;
  passes_included: number;
  highlights: string[];
  highlights_hi: string[];
}

export interface PassRecord {
  id: string;
  user_id: string;
  product_id: string;
  product_code: PassProductCode;
  order_id: string;
  status: PassStatus;
  activated_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  user_id: string;
  product_id: string;
  product_code: PassProductCode;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_inr: number;
  payment_method: "upi" | "card" | "demo";
  status: "created" | "paid" | "failed" | "refunded";
  created_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  receipt_number: string;
}

export interface UserPreferences {
  ui_language: UILanguage;
  theme: "dark" | "light";
  speech_rate: number;
  quiet_mode: boolean;
  hands_free: boolean;
  radius_m: number;
  interests: InterestTag[];
  dpdp_consent_at: string | null;
  onboarding_completed: boolean;
  demo_location: { lat: number; lng: number; label: string; city_slug: string } | null;
}

export interface UserRecord {
  id: string;
  email: string | null;
  phone: string | null;
  display_name: string;
  role: UserRole;
  auth_provider: "guest" | "google" | "email" | "phone";
  password_hash?: string | null;
  token_version?: number;
  guest_questions_used: number;
  guest_narrations_previewed: number;
  daily_questions_used: number;
  daily_questions_date: string;
  preferences: UserPreferences;
  created_at: string;
}

export interface SessionRecord {
  id: string;
  user_id: string;
  city_id: string | null;
  started_at: string;
  ended_at: string | null;
}

export interface InteractionRecord {
  id: string;
  session_id: string;
  user_id: string;
  type: InteractionType;
  city_slug: string | null;
  landmark_id: string | null;
  landmark_name: string | null;
  transcript_in: string;
  text_out: string;
  language: SupportedLanguage;
  target_language?: SupportedLanguage;
  sources: SourceCitation[];
  confidence?: ConfidenceLevel;
  latency_ms: number;
  rating: "up" | "down" | null;
  created_at: string;
}

export interface MenuDishItem {
  id: string;
  original: string;
  translation: string;
  description: string;
  price?: string;
  veg: boolean;
  jain_possible: boolean;
  allergens: string[];
  spice_level?: "mild" | "medium" | "spicy";
  confidence: ConfidenceLevel;
}

export interface MenuScanRecord {
  id: string;
  interaction_id: string;
  source_lang: SupportedLanguage;
  target_lang: SupportedLanguage;
  items: MenuDishItem[];
  warnings: string[];
  prompt_injection_blocked: boolean;
  created_at: string;
}

export interface SavedItemRecord {
  id: string;
  user_id: string;
  type: "landmark" | "dish";
  ref_id: string;
  title: string;
  subtitle: string;
  city_slug?: string;
  note: string;
  metadata?: Record<string, string | boolean | number | undefined>;
  created_at: string;
}

export interface ReportRecord {
  id: string;
  interaction_id: string;
  user_id: string;
  landmark_id: string | null;
  landmark_name: string | null;
  question: string;
  answer_excerpt: string;
  reason: string;
  details: string;
  status: ReportStatus;
  resolved_by: string | null;
  resolved_at: string | null;
  resolution_note: string | null;
  created_at: string;
}

export interface DailyVisitRecord {
  date: string; // YYYY-MM-DD (UTC)
  views: number;
  unique_visitors: number;
  paths: Record<string, number>;
}

export interface AnalyticsSnapshot {
  total_users: number;
  total_page_views: number;
  today_page_views: number;
  unique_visitors_7d: number;
  total_interactions: number;
  total_ratings: number;
  guests_activated_pct: number;
  free_to_paid_pct: number;
  questions_per_pass_day: number;
  thumbs_up_pct: number;
  wrong_fact_rate_pct: number;
  open_reports: number;
  latency_p50_ms: number;
  latency_p95_ms: number;
  total_revenue_inr: number;
  refund_rate_pct: number;
  daily_visits: { date: string; day: string; views: number; unique_visitors: number }[];
  top_pages: { path: string; views: number }[];
  daily_activity: { day: string; qa: number; narrations: number; translations: number; scans: number }[];
  city_breakdown: { city: string; landmarks: number; published: number; interactions: number }[];
  revenue_breakdown: { product: PassProductCode; orders: number; revenue_inr: number }[];
}

export interface ApiErrorPayload {
  error: {
    code:
      | "INVALID_INPUT"
      | "UNAUTHENTICATED"
      | "FORBIDDEN"
      | "PASS_REQUIRED"
      | "NOT_FOUND"
      | "RATE_LIMITED"
      | "UPSTREAM_FAILED";
    message: string;
    action?: "OPEN_PRICING" | "OPEN_LOGIN" | "RETRY" | "ENABLE_PERMISSIONS";
  };
}

export interface WayVoiceDatabase {
  users: UserRecord[];
  cities: City[];
  landmarks: Landmark[];
  pass_products: PassProduct[];
  orders: OrderRecord[];
  passes: PassRecord[];
  sessions: SessionRecord[];
  interactions: InteractionRecord[];
  menu_scans: MenuScanRecord[];
  saved_items: SavedItemRecord[];
  reports: ReportRecord[];
  daily_visits?: DailyVisitRecord[];
  otp_challenges: { phone: string; code: string; expires_at: string }[];
  cms_site_content?: import("./cms").SiteContent;
  cms_services?: import("./cms").ServiceItem[];
  cms_blog_posts?: import("./cms").BlogPost[];
  cms_careers?: import("./cms").CareerOpening[];
  cms_applications?: import("./cms").JobApplication[];
  cms_enquiries?: import("./cms").ContactEnquiry[];
  cms_partners?: import("./cms").PartnerItem[];
  cms_testimonials?: import("./cms").TestimonialItem[];
  cms_faqs?: import("./cms").FaqItem[];
  cms_media?: import("./cms").MediaAsset[];
}
