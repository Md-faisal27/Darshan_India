export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image_url?: string;
}

export interface MilestoneItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface AchievementItem {
  id: string;
  value: string;
  label: string;
}

export interface UspItem {
  id: string;
  title: string;
  description: string;
}

export interface LegalSection {
  id: string;
  heading: string;
  body: string;
}

export interface SiteContent {
  key: "default";
  company_name: string;
  tagline: string;
  home_hero_title: string;
  home_hero_subtitle: string;
  home_hero_banner_url?: string;
  home_hero_video_url?: string;
  home_cta_primary_label: string;
  home_cta_secondary_label: string;
  home_vision_title: string;
  home_vision_body: string;
  home_usps: UspItem[];
  about_hero_title: string;
  about_hero_subtitle: string;
  about_banner_url?: string;
  about_video_url?: string;
  about_background: string;
  about_mission: string;
  about_vision: string;
  about_team: TeamMember[];
  about_milestones: MilestoneItem[];
  about_achievements: AchievementItem[];
  services_hero_title: string;
  services_hero_subtitle: string;
  blog_hero_title: string;
  blog_hero_subtitle: string;
  careers_hero_title: string;
  careers_hero_subtitle: string;
  careers_perks: string[];
  partners_hero_title: string;
  partners_hero_subtitle: string;
  testimonials_hero_title: string;
  testimonials_hero_subtitle: string;
  faqs_hero_title: string;
  faqs_hero_subtitle: string;
  contact_hero_title: string;
  contact_hero_subtitle: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  contact_hours: string;
  contact_map_url?: string;
  social_links: {
    website?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
  legal_effective_date: string;
  privacy_sections: LegalSection[];
  terms_sections: LegalSection[];
  updated_at: string;
  updated_by?: string;
}

export type ServiceKind = "service" | "product" | "solution";

export interface ServiceItem {
  id: string;
  slug: string;
  kind: ServiceKind;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  price_label: string;
  badge?: string;
  image_url?: string;
  video_url?: string;
  cta_label: string;
  cta_href: string;
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  author_name: string;
  author_role: string;
  cover_image_url?: string;
  video_url?: string;
  tags: string[];
  reading_minutes: number;
  is_featured: boolean;
  is_published: boolean;
  published_at: string;
  updated_at: string;
}

export type EmploymentType = "full-time" | "part-time" | "internship" | "contract";
export type WorkMode = "onsite" | "hybrid" | "remote";

export interface CareerOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  work_mode: WorkMode;
  employment_type: EmploymentType;
  compensation: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus = "new" | "reviewing" | "shortlisted" | "rejected" | "hired";

export interface JobApplication {
  id: string;
  job_id: string;
  job_title: string;
  full_name: string;
  email: string;
  phone: string;
  portfolio_url?: string;
  experience_years: string;
  cover_letter: string;
  status: ApplicationStatus;
  notes: string;
  created_at: string;
}

export type EnquiryStatus = "new" | "in_progress" | "resolved" | "archived";

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  notes: string;
  created_at: string;
}

export type PartnerKind = "client" | "partner" | "alliance";

export interface PartnerItem {
  id: string;
  name: string;
  kind: PartnerKind;
  category: string;
  logo_url?: string;
  description: string;
  website_url?: string;
  is_featured: boolean;
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

export interface TestimonialItem {
  id: string;
  author_name: string;
  author_role: string;
  company: string;
  city: string;
  rating: number;
  quote: string;
  story_title?: string;
  avatar_url?: string;
  is_featured: boolean;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  mime_type: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
  size_bytes: number;
  data_base64: string;
  uploaded_by: string;
  created_at: string;
}

export interface MediaAssetSummary {
  id: string;
  filename: string;
  mime_type: MediaAsset["mime_type"];
  size_bytes: number;
  url: string;
  uploaded_by: string;
  created_at: string;
}

export interface PublicCmsBundle {
  site_content: SiteContent;
  services: ServiceItem[];
  partners: PartnerItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  recent_posts: BlogPost[];
  careers_count: number;
}

export interface CmsOverviewCounts {
  services: number;
  blog_posts: number;
  careers: number;
  applications_new: number;
  applications_total: number;
  enquiries_new: number;
  enquiries_total: number;
  partners: number;
  testimonials: number;
  faqs: number;
  media_assets: number;
}
