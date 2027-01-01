import mongoose, { Schema, type Model } from "mongoose";
import type {
  BlogPost,
  CareerOpening,
  ContactEnquiry,
  FaqItem,
  JobApplication,
  MediaAsset,
  PartnerItem,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from "@/types/cms";
import type {
  City,
  DailyVisitRecord,
  InteractionRecord,
  Landmark,
  MenuScanRecord,
  OrderRecord,
  PassProduct,
  PassRecord,
  ReportRecord,
  SavedItemRecord,
  SessionRecord,
  UserRecord,
} from "@/types/domain";

export interface LandmarkDoc extends Landmark {
  location: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
  };
}

const BaseSchemaOptions = {
  versionKey: false,
  timestamps: false,
  strict: true,
} as const;

const SourceCitationSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    publisher: { type: String, required: true },
    url: String,
    verified_at: String,
    excerpt: String,
  },
  { _id: false }
);

const LandmarkContentSchema = new Schema(
  {
    id: { type: String, required: true },
    landmark_id: { type: String, required: true },
    language: { type: String, enum: ["en", "hi"], required: true },
    audio_script: { type: String, required: true },
    fact_sheet: { type: String, required: true },
    quick_facts: { type: [String], default: [] },
    etiquette_tips: { type: [String], default: [] },
    sources: { type: [SourceCitationSchema], default: [] },
    audio_url: { type: String, required: true },
    duration_seconds: { type: Number, required: true },
    reviewed_by: { type: String, required: true },
    reviewed_at: { type: String, required: true },
    updated_at: { type: String, required: true },
  },
  { _id: false }
);

const UserSchema = new Schema<UserRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, default: null, lowercase: true, trim: true },
    phone: { type: String, default: null },
    display_name: { type: String, required: true, trim: true },
    role: { type: String, enum: ["guest", "traveler", "editor", "admin"], required: true, index: true },
    auth_provider: { type: String, enum: ["guest", "google", "email", "phone"], required: true },
    password_hash: { type: String, default: null },
    token_version: { type: Number, default: 0 },
    guest_questions_used: { type: Number, default: 0 },
    guest_narrations_previewed: { type: Number, default: 0 },
    daily_questions_used: { type: Number, default: 0 },
    daily_questions_date: { type: String, required: true },
    preferences: {
      ui_language: { type: String, enum: ["en", "hi"], default: "en" },
      theme: { type: String, enum: ["dark", "light"], default: "light" },
      speech_rate: { type: Number, default: 1.0 },
      quiet_mode: { type: Boolean, default: false },
      hands_free: { type: Boolean, default: false },
      radius_m: { type: Number, default: 60 },
      interests: { type: [String], default: ["history", "architecture", "food"] },
      dpdp_consent_at: { type: String, default: null },
      onboarding_completed: { type: Boolean, default: false },
      demo_location: {
        type: new Schema(
          {
            lat: Number,
            lng: Number,
            label: String,
            city_slug: String,
          },
          { _id: false }
        ),
        default: null,
      },
    },
    created_at: { type: String, required: true },
  },
  BaseSchemaOptions
);
UserSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: "string" } } }
);

const CitySchema = new Schema<City>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    name_hi: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    tagline: { type: String, required: true },
    tagline_hi: { type: String, required: true },
    description: { type: String, required: true },
    description_hi: { type: String, required: true },
    languages: { type: [String], default: ["en", "hi"] },
    is_live: { type: Boolean, default: true, index: true },
    center: { lat: Number, lng: Number },
    map_bounds: { minLat: Number, maxLat: Number, minLng: Number, maxLng: Number },
    hero_gradient: { type: String, required: true },
    accent_hex: { type: String, required: true },
    offline_pack_mb: { type: Number, required: true },
  },
  BaseSchemaOptions
);

const LandmarkSchema = new Schema<LandmarkDoc>(
  {
    id: { type: String, required: true, unique: true, index: true },
    city_id: { type: String, required: true },
    city_slug: { type: String, required: true, index: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    name_hi: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    location: {
      type: { type: String, enum: ["Point"], required: true, default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    radius_m: { type: Number, required: true, default: 60 },
    category: { type: String, required: true },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "reviewed", "published"], required: true, index: true },
    visiting_hours: { type: String, required: true },
    entry_note: { type: String, required: true },
    content: {
      en: { type: LandmarkContentSchema, required: true },
      hi: { type: LandmarkContentSchema, required: true },
    },
  },
  BaseSchemaOptions
);
LandmarkSchema.index({ city_slug: 1, status: 1 });
LandmarkSchema.index({ location: "2dsphere" });

const PassProductSchema = new Schema<PassProduct>(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, enum: ["DAY", "TRIP7"], required: true, unique: true },
    name: { type: String, required: true },
    name_hi: { type: String, required: true },
    description: { type: String, required: true },
    description_hi: { type: String, required: true },
    price_inr: { type: Number, required: true },
    duration_hours: { type: Number, required: true },
    passes_included: { type: Number, required: true },
    highlights: { type: [String], default: [] },
    highlights_hi: { type: [String], default: [] },
  },
  BaseSchemaOptions
);

const OrderSchema = new Schema<OrderRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    product_id: { type: String, required: true },
    product_code: { type: String, enum: ["DAY", "TRIP7"], required: true },
    razorpay_order_id: { type: String, required: true, unique: true },
    razorpay_payment_id: { type: String, default: null },
    amount_inr: { type: Number, required: true },
    payment_method: { type: String, enum: ["upi", "card", "demo"], required: true },
    status: { type: String, enum: ["created", "paid", "failed", "refunded"], required: true, index: true },
    created_at: { type: String, required: true, index: true },
    paid_at: { type: String, default: null },
    refunded_at: { type: String, default: null },
    receipt_number: { type: String, required: true },
  },
  BaseSchemaOptions
);

const PassSchema = new Schema<PassRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    product_id: { type: String, required: true },
    product_code: { type: String, enum: ["DAY", "TRIP7"], required: true },
    order_id: { type: String, required: true, index: true },
    status: { type: String, enum: ["unused", "active", "expired"], required: true },
    activated_at: { type: String, default: null },
    expires_at: { type: String, default: null },
    created_at: { type: String, required: true },
  },
  BaseSchemaOptions
);
PassSchema.index({ user_id: 1, status: 1 });

const SessionSchema = new Schema<SessionRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    city_id: { type: String, default: null },
    started_at: { type: String, required: true },
    ended_at: { type: String, default: null },
  },
  BaseSchemaOptions
);

const InteractionSchema = new Schema<InteractionRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    session_id: { type: String, required: true, index: true },
    user_id: { type: String, required: true, index: true },
    type: { type: String, enum: ["narration", "qa", "translate", "scan"], required: true, index: true },
    city_slug: { type: String, default: null, index: true },
    landmark_id: { type: String, default: null },
    landmark_name: { type: String, default: null },
    transcript_in: { type: String, required: true },
    text_out: { type: String, required: true },
    language: { type: String, required: true },
    target_language: { type: String, default: undefined },
    sources: { type: [SourceCitationSchema], default: [] },
    confidence: { type: String, enum: ["high", "medium", "low"], default: undefined },
    latency_ms: { type: Number, required: true },
    rating: { type: String, enum: ["up", "down", null], default: null },
    created_at: { type: String, required: true, index: true },
  },
  BaseSchemaOptions
);
InteractionSchema.index({ user_id: 1, created_at: -1 });
InteractionSchema.index({ user_id: 1, type: 1 });

const MenuScanSchema = new Schema<MenuScanRecord>(
  {
    id: { type: String, required: true, unique: true },
    interaction_id: { type: String, required: true, unique: true, index: true },
    source_lang: { type: String, required: true },
    target_lang: { type: String, required: true },
    items: { type: Schema.Types.Mixed, default: [] },
    warnings: { type: [String], default: [] },
    prompt_injection_blocked: { type: Boolean, default: false },
    created_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const SavedItemSchema = new Schema<SavedItemRecord>(
  {
    id: { type: String, required: true, unique: true },
    user_id: { type: String, required: true, index: true },
    type: { type: String, enum: ["landmark", "dish"], required: true },
    ref_id: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    city_slug: { type: String, default: undefined },
    note: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: undefined },
    created_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const ReportSchema = new Schema<ReportRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    interaction_id: { type: String, required: true, index: true },
    user_id: { type: String, required: true, index: true },
    landmark_id: { type: String, default: null },
    landmark_name: { type: String, default: null },
    question: { type: String, required: true },
    answer_excerpt: { type: String, required: true },
    reason: { type: String, required: true },
    details: { type: String, default: "" },
    status: { type: String, enum: ["open", "reviewed", "resolved", "dismissed"], required: true, index: true },
    resolved_by: { type: String, default: null },
    resolved_at: { type: String, default: null },
    resolution_note: { type: String, default: null },
    created_at: { type: String, required: true, index: true },
  },
  BaseSchemaOptions
);

const DailyVisitSchema = new Schema<DailyVisitRecord>(
  {
    date: { type: String, required: true, unique: true, index: true },
    views: { type: Number, default: 0 },
    unique_visitors: { type: Number, default: 0 },
    paths: { type: Schema.Types.Mixed, default: {} },
  },
  BaseSchemaOptions
);

const SiteContentSchema = new Schema<SiteContent>(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    company_name: { type: String, required: true },
    tagline: { type: String, default: "" },
    home_hero_title: { type: String, required: true },
    home_hero_subtitle: { type: String, default: "" },
    home_hero_banner_url: { type: String, default: "" },
    home_hero_video_url: { type: String, default: "" },
    home_cta_primary_label: { type: String, default: "Explore" },
    home_cta_secondary_label: { type: String, default: "Play 20s demo" },
    home_vision_title: { type: String, default: "" },
    home_vision_body: { type: String, default: "" },
    home_usps: { type: Schema.Types.Mixed, default: [] },
    about_hero_title: { type: String, default: "About Darshan" },
    about_hero_subtitle: { type: String, default: "" },
    about_banner_url: { type: String, default: "" },
    about_video_url: { type: String, default: "" },
    about_background: { type: String, default: "" },
    about_mission: { type: String, default: "" },
    about_vision: { type: String, default: "" },
    about_team: { type: Schema.Types.Mixed, default: [] },
    about_milestones: { type: Schema.Types.Mixed, default: [] },
    about_achievements: { type: Schema.Types.Mixed, default: [] },
    services_hero_title: { type: String, default: "Services & Products" },
    services_hero_subtitle: { type: String, default: "" },
    blog_hero_title: { type: String, default: "Blog & Insights" },
    blog_hero_subtitle: { type: String, default: "" },
    careers_hero_title: { type: String, default: "Careers" },
    careers_hero_subtitle: { type: String, default: "" },
    careers_perks: { type: [String], default: [] },
    partners_hero_title: { type: String, default: "Clients & Partners" },
    partners_hero_subtitle: { type: String, default: "" },
    testimonials_hero_title: { type: String, default: "Testimonials & Reviews" },
    testimonials_hero_subtitle: { type: String, default: "" },
    faqs_hero_title: { type: String, default: "Frequently Asked Questions" },
    faqs_hero_subtitle: { type: String, default: "" },
    contact_hero_title: { type: String, default: "Contact Us" },
    contact_hero_subtitle: { type: String, default: "" },
    contact_email: { type: String, default: "" },
    contact_phone: { type: String, default: "" },
    contact_address: { type: String, default: "" },
    contact_hours: { type: String, default: "" },
    contact_map_url: { type: String, default: "" },
    social_links: { type: Schema.Types.Mixed, default: {} },
    legal_effective_date: { type: String, default: "" },
    privacy_sections: { type: Schema.Types.Mixed, default: [] },
    terms_sections: { type: Schema.Types.Mixed, default: [] },
    updated_at: { type: String, required: true },
    updated_by: { type: String, default: "" },
  },
  BaseSchemaOptions
);

const ServiceItemSchema = new Schema<ServiceItem>(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    kind: { type: String, enum: ["service", "product", "solution"], default: "service" },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    description: { type: String, required: true },
    features: { type: [String], default: [] },
    price_label: { type: String, default: "" },
    badge: { type: String, default: "" },
    image_url: { type: String, default: "" },
    video_url: { type: String, default: "" },
    cta_label: { type: String, default: "Learn more" },
    cta_href: { type: String, default: "/contact" },
    sort_order: { type: Number, default: 10, index: true },
    is_published: { type: Boolean, default: true, index: true },
    updated_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const BlogPostSchema = new Schema<BlogPost>(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    excerpt: { type: String, required: true },
    body: { type: String, required: true },
    category: { type: String, default: "Company News", index: true },
    author_name: { type: String, default: "Darshan Editorial" },
    author_role: { type: String, default: "Editorial Team" },
    cover_image_url: { type: String, default: "" },
    video_url: { type: String, default: "" },
    tags: { type: [String], default: [] },
    reading_minutes: { type: Number, default: 2 },
    is_featured: { type: Boolean, default: false },
    is_published: { type: Boolean, default: true, index: true },
    published_at: { type: String, required: true, index: true },
    updated_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const CareerOpeningSchema = new Schema<CareerOpening>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    department: { type: String, default: "General", index: true },
    location: { type: String, default: "India" },
    work_mode: { type: String, enum: ["onsite", "hybrid", "remote"], default: "hybrid" },
    employment_type: {
      type: String,
      enum: ["full-time", "part-time", "internship", "contract"],
      default: "full-time",
      index: true,
    },
    compensation: { type: String, default: "Competitive" },
    summary: { type: String, required: true },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    is_published: { type: Boolean, default: true, index: true },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const JobApplicationSchema = new Schema<JobApplication>(
  {
    id: { type: String, required: true, unique: true, index: true },
    job_id: { type: String, required: true, index: true },
    job_title: { type: String, required: true },
    full_name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    portfolio_url: { type: String, default: "" },
    experience_years: { type: String, default: "" },
    cover_letter: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "rejected", "hired"],
      default: "new",
      index: true,
    },
    notes: { type: String, default: "" },
    created_at: { type: String, required: true, index: true },
  },
  BaseSchemaOptions
);

const ContactEnquirySchema = new Schema<ContactEnquiry>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "in_progress", "resolved", "archived"],
      default: "new",
      index: true,
    },
    notes: { type: String, default: "" },
    created_at: { type: String, required: true, index: true },
  },
  BaseSchemaOptions
);

const PartnerItemSchema = new Schema<PartnerItem>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    kind: { type: String, enum: ["client", "partner", "alliance"], default: "partner", index: true },
    category: { type: String, default: "Partner" },
    logo_url: { type: String, default: "" },
    description: { type: String, default: "" },
    website_url: { type: String, default: "" },
    is_featured: { type: Boolean, default: false },
    sort_order: { type: Number, default: 10, index: true },
    is_published: { type: Boolean, default: true, index: true },
    updated_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const TestimonialItemSchema = new Schema<TestimonialItem>(
  {
    id: { type: String, required: true, unique: true, index: true },
    author_name: { type: String, required: true },
    author_role: { type: String, default: "" },
    company: { type: String, default: "" },
    city: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true },
    story_title: { type: String, default: "" },
    avatar_url: { type: String, default: "" },
    is_featured: { type: Boolean, default: false },
    sort_order: { type: Number, default: 10, index: true },
    is_published: { type: Boolean, default: true, index: true },
    created_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const FaqItemSchema = new Schema<FaqItem>(
  {
    id: { type: String, required: true, unique: true, index: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: "General", index: true },
    sort_order: { type: Number, default: 10, index: true },
    is_published: { type: Boolean, default: true, index: true },
    updated_at: { type: String, required: true },
  },
  BaseSchemaOptions
);

const MediaAssetSchema = new Schema<MediaAsset>(
  {
    id: { type: String, required: true, unique: true, index: true },
    filename: { type: String, required: true },
    mime_type: {
      type: String,
      enum: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      required: true,
    },
    size_bytes: { type: Number, required: true },
    data_base64: { type: String, required: true },
    uploaded_by: { type: String, default: "Admin" },
    created_at: { type: String, required: true, index: true },
  },
  BaseSchemaOptions
);

function getOrCreateModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}

export const UserModel = getOrCreateModel<UserRecord>("User", UserSchema);
export const CityModel = getOrCreateModel<City>("City", CitySchema);
export const LandmarkModel = getOrCreateModel<LandmarkDoc>("Landmark", LandmarkSchema);
export const PassProductModel = getOrCreateModel<PassProduct>("PassProduct", PassProductSchema);
export const OrderModel = getOrCreateModel<OrderRecord>("Order", OrderSchema);
export const PassModel = getOrCreateModel<PassRecord>("Pass", PassSchema);
export const SessionModel = getOrCreateModel<SessionRecord>("Session", SessionSchema);
export const InteractionModel = getOrCreateModel<InteractionRecord>("Interaction", InteractionSchema);
export const MenuScanModel = getOrCreateModel<MenuScanRecord>("MenuScan", MenuScanSchema);
export const SavedItemModel = getOrCreateModel<SavedItemRecord>("SavedItem", SavedItemSchema);
export const ReportModel = getOrCreateModel<ReportRecord>("Report", ReportSchema);
export const DailyVisitModel = getOrCreateModel<DailyVisitRecord>("DailyVisit", DailyVisitSchema);
export const SiteContentModel = getOrCreateModel<SiteContent>("SiteContent", SiteContentSchema);
export const ServiceItemModel = getOrCreateModel<ServiceItem>("ServiceItem", ServiceItemSchema);
export const BlogPostModel = getOrCreateModel<BlogPost>("BlogPost", BlogPostSchema);
export const CareerOpeningModel = getOrCreateModel<CareerOpening>("CareerOpening", CareerOpeningSchema);
export const JobApplicationModel = getOrCreateModel<JobApplication>("JobApplication", JobApplicationSchema);
export const ContactEnquiryModel = getOrCreateModel<ContactEnquiry>("ContactEnquiry", ContactEnquirySchema);
export const PartnerItemModel = getOrCreateModel<PartnerItem>("PartnerItem", PartnerItemSchema);
export const TestimonialModel = getOrCreateModel<TestimonialItem>("TestimonialItem", TestimonialItemSchema);
export const FaqItemModel = getOrCreateModel<FaqItem>("FaqItem", FaqItemSchema);
export const MediaAssetModel = getOrCreateModel<MediaAsset>("MediaAsset", MediaAssetSchema);
