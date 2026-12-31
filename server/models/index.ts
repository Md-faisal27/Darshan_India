import mongoose, { Schema, type Model } from "mongoose";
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
