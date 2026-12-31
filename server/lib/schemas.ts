import { z } from "zod";

export const supportedLanguageSchema = z.enum(["en", "hi", "es", "fr", "de", "ja"]);
export const uiLanguageSchema = z.enum(["en", "hi"]);
export const interestTagSchema = z.enum([
  "history",
  "food",
  "architecture",
  "spirituality",
  "culture",
]);

export const registerSchema = z.object({
  display_name: z.string().trim().min(2, "Enter your full name (at least 2 characters).").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

export const loginSchema = z.object({
  provider: z.enum(["password", "guest", "demo_admin", "demo_editor", "demo_traveler"]),
  email: z.string().trim().email("Enter a valid email address.").optional(),
  password: z.string().min(1, "Enter your password.").optional(),
});

export const preferencesPatchSchema = z.object({
  ui_language: uiLanguageSchema.optional(),
  theme: z.enum(["dark", "light"]).optional(),
  speech_rate: z.number().min(0.75).max(1.5).optional(),
  quiet_mode: z.boolean().optional(),
  hands_free: z.boolean().optional(),
  radius_m: z.number().min(30).max(200).optional(),
  interests: z.array(interestTagSchema).optional(),
  dpdp_consent: z.boolean().optional(),
  onboarding_completed: z.boolean().optional(),
  demo_location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      label: z.string().max(120),
      city_slug: z.string().max(40),
    })
    .nullable()
    .optional(),
});

export const askSchema = z.object({
  session_id: z.string().optional(),
  input: z.object({
    type: z.enum(["text", "audio"]),
    text: z.string().max(1000).optional(),
    format: z.string().optional(),
    data_base64: z.string().optional(),
    duration_s: z.number().max(30).optional(),
  }),
  context: z
    .object({
      lat: z.number().optional(),
      lng: z.number().optional(),
      landmark_id: z.string().nullable().optional(),
    })
    .optional(),
  language: uiLanguageSchema.default("en"),
});

export const translateSchema = z.object({
  text: z.string().min(1, "Enter or speak text to translate.").max(800),
  source_lang: supportedLanguageSchema,
  target_lang: supportedLanguageSchema,
  auto_detect: z.boolean().optional(),
  preview: z.boolean().optional(),
});

export const feedbackSchema = z.object({
  interaction_id: z.string().min(1),
  rating: z.enum(["up", "down"]).optional(),
  report: z
    .object({
      reason: z.string().min(2).max(100),
      details: z.string().max(600).default(""),
    })
    .optional(),
});

export const userReportSchema = z.object({
  reason: z.string().trim().min(2, "Select an issue type.").max(100),
  landmark_name: z.string().trim().max(120).optional(),
  details: z.string().trim().min(1, "Describe the issue.").max(1000),
});

export const orderCreateSchema = z.object({
  product_code: z.enum(["DAY", "TRIP7"]),
  payment_method: z.enum(["upi", "card", "demo"]).default("upi"),
});

export const citySlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens.")
  .min(2, "City slug must be at least 2 characters.")
  .max(40, "City slug is too long.");

export const cityCreateSchema = z.object({
  name: z.string().trim().min(1, "Enter the city name."),
  name_hi: z.string().trim().optional(),
  slug: citySlugSchema.optional(),
  state: z.string().trim().min(1, "Enter the state or region."),
  country: z.string().trim().min(1).default("India"),
  tagline: z.string().trim().min(1, "Enter a short tagline."),
  tagline_hi: z.string().trim().optional(),
  description: z.string().trim().min(1, "Enter a city description."),
  description_hi: z.string().trim().optional(),
  lat: z.number().min(-90, "Latitude must be between -90 and 90.").max(90),
  lng: z.number().min(-180, "Longitude must be between -180 and 180.").max(180),
  banner_theme: z
    .enum(["maroon", "teal", "burgundy", "forest"])
    .default("maroon"),
  is_live: z.boolean().default(true),
  offline_pack_mb: z.number().min(1).max(200).default(12),
});

export const cityPatchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  name_hi: z.string().trim().min(1).optional(),
  state: z.string().trim().min(1).optional(),
  country: z.string().trim().min(1).optional(),
  tagline: z.string().trim().min(1).optional(),
  tagline_hi: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  description_hi: z.string().trim().min(1).optional(),
  is_live: z.boolean().optional(),
});

export const landmarkCreateSchema = z.object({
  city_slug: citySlugSchema,
  name: z.string().trim().min(1, "Enter a landmark name."),
  name_hi: z.string().trim().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radius_m: z.number().min(20).max(300).default(60),
  category: z.enum([
    "ghat",
    "temple",
    "fort",
    "palace",
    "monument",
    "market",
    "garden",
    "museum",
    "observatory",
    "stepwell",
  ]),
  tags: z.array(interestTagSchema).default(["history"]),
  status: z.enum(["draft", "reviewed", "published"]).default("draft"),
  visiting_hours: z.string().default("Open daily"),
  entry_note: z.string().default("Check entrance board for current ticket rates"),
  en_script: z.string().trim().min(1, "Enter a narration script."),
  en_facts: z.string().trim().min(1, "Enter a fact sheet."),
  hi_script: z.string().trim().optional(),
  hi_facts: z.string().trim().optional(),
  source_label: z.string().trim().min(1, "Enter a source citation."),
  source_publisher: z.string().trim().default("Editorial Team"),
});

export const landmarkPatchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  name_hi: z.string().trim().min(1).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  radius_m: z.number().min(20).max(300).optional(),
  status: z.enum(["draft", "reviewed", "published"]).optional(),
  visiting_hours: z.string().optional(),
  entry_note: z.string().optional(),
  en_script: z.string().trim().min(1).optional(),
  en_facts: z.string().trim().min(1).optional(),
  hi_script: z.string().trim().optional(),
  hi_facts: z.string().trim().optional(),
});

export const reportPatchSchema = z.object({
  status: z.enum(["open", "reviewed", "resolved", "dismissed"]),
  resolution_note: z.string().optional(),
});

export const visitSchema = z.object({
  path: z.string().trim().min(1).max(120),
  is_new_today: z.boolean().default(false),
});
