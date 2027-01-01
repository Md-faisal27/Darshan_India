import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "../../src/lib/cms-utils.ts";

const safeUrlSchema = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine((v) => isSafeHttpOrRelativeUrl(v), "URL must start with https://, http://, or /.")
  .optional()
  .default("");

const optionalUrlPatchSchema = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine((v) => isSafeHttpOrRelativeUrl(v), "URL must start with https://, http://, or /.")
  .optional();

export const cmsSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens.")
  .min(2)
  .max(80);

const teamMemberSchema = z.object({
  id: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1, "Team member name is required.").max(120),
  role: z.string().trim().min(1, "Role is required.").max(120),
  bio: z.string().trim().max(1000).default(""),
  image_url: optionalUrlPatchSchema,
});

const milestoneSchema = z.object({
  id: z.string().trim().min(1).max(60),
  year: z.string().trim().min(1, "Year is required.").max(32),
  title: z.string().trim().min(1, "Title is required.").max(140),
  description: z.string().trim().max(1000).default(""),
});

const achievementSchema = z.object({
  id: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1, "Value is required.").max(40),
  label: z.string().trim().min(1, "Label is required.").max(100),
});

const uspSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1, "USP title is required.").max(140),
  description: z.string().trim().max(800).default(""),
});

const legalSectionSchema = z.object({
  id: z.string().trim().min(1).max(60),
  heading: z.string().trim().min(1, "Section heading is required.").max(160),
  body: z.string().trim().min(1, "Section content is required.").max(8000),
});

export const siteContentPatchSchema = z.object({
  company_name: z.string().trim().min(1).max(80).optional(),
  tagline: z.string().trim().max(180).optional(),
  home_hero_title: z.string().trim().min(1).max(200).optional(),
  home_hero_subtitle: z.string().trim().max(600).optional(),
  home_hero_banner_url: optionalUrlPatchSchema,
  home_hero_video_url: optionalUrlPatchSchema,
  home_cta_primary_label: z.string().trim().min(1).max(60).optional(),
  home_cta_secondary_label: z.string().trim().min(1).max(60).optional(),
  home_vision_title: z.string().trim().max(200).optional(),
  home_vision_body: z.string().trim().max(1500).optional(),
  home_usps: z.array(uspSchema).max(12).optional(),
  about_hero_title: z.string().trim().min(1).max(160).optional(),
  about_hero_subtitle: z.string().trim().max(600).optional(),
  about_banner_url: optionalUrlPatchSchema,
  about_video_url: optionalUrlPatchSchema,
  about_background: z.string().trim().max(4000).optional(),
  about_mission: z.string().trim().max(1500).optional(),
  about_vision: z.string().trim().max(1500).optional(),
  about_team: z.array(teamMemberSchema).max(30).optional(),
  about_milestones: z.array(milestoneSchema).max(25).optional(),
  about_achievements: z.array(achievementSchema).max(12).optional(),
  services_hero_title: z.string().trim().min(1).max(160).optional(),
  services_hero_subtitle: z.string().trim().max(600).optional(),
  blog_hero_title: z.string().trim().min(1).max(160).optional(),
  blog_hero_subtitle: z.string().trim().max(600).optional(),
  careers_hero_title: z.string().trim().min(1).max(160).optional(),
  careers_hero_subtitle: z.string().trim().max(600).optional(),
  careers_perks: z.array(z.string().trim().min(1).max(240)).max(20).optional(),
  partners_hero_title: z.string().trim().min(1).max(160).optional(),
  partners_hero_subtitle: z.string().trim().max(600).optional(),
  testimonials_hero_title: z.string().trim().min(1).max(160).optional(),
  testimonials_hero_subtitle: z.string().trim().max(600).optional(),
  faqs_hero_title: z.string().trim().min(1).max(160).optional(),
  faqs_hero_subtitle: z.string().trim().max(600).optional(),
  contact_hero_title: z.string().trim().min(1).max(160).optional(),
  contact_hero_subtitle: z.string().trim().max(600).optional(),
  contact_email: z
    .union([z.literal(""), z.string().trim().email("Enter a valid contact email.")])
    .optional(),
  contact_phone: z.string().trim().max(60).optional(),
  contact_address: z.string().trim().max(500).optional(),
  contact_hours: z.string().trim().max(200).optional(),
  contact_map_url: optionalUrlPatchSchema,
  social_links: z
    .object({
      website: optionalUrlPatchSchema,
      linkedin: optionalUrlPatchSchema,
      twitter: optionalUrlPatchSchema,
      instagram: optionalUrlPatchSchema,
    })
    .optional(),
  legal_effective_date: z.string().trim().max(80).optional(),
  privacy_sections: z.array(legalSectionSchema).max(30).optional(),
  terms_sections: z.array(legalSectionSchema).max(30).optional(),
});

export const serviceCreateSchema = z.object({
  slug: cmsSlugSchema.optional(),
  kind: z.enum(["service", "product", "solution"]).default("service"),
  title: z.string().trim().min(1, "Enter a title.").max(140),
  subtitle: z.string().trim().max(240).default(""),
  description: z.string().trim().min(1, "Enter a description.").max(3000),
  features: z.array(z.string().trim().min(1).max(240)).max(20).default([]),
  price_label: z.string().trim().max(80).default("Contact us"),
  badge: z.string().trim().max(40).optional().default(""),
  image_url: safeUrlSchema,
  video_url: safeUrlSchema,
  cta_label: z.string().trim().max(60).default("Learn more"),
  cta_href: safeUrlSchema.default("/contact"),
  sort_order: z.number().int().min(0).max(999).default(10),
  is_published: z.boolean().default(true),
});
export const servicePatchSchema = serviceCreateSchema.partial();

export const blogCreateSchema = z.object({
  slug: cmsSlugSchema.optional(),
  title: z.string().trim().min(1, "Enter an article title.").max(180),
  excerpt: z.string().trim().min(1, "Enter a short summary.").max(500),
  body: z.string().trim().min(1, "Enter the article content.").max(30000),
  category: z.string().trim().min(1).max(80).default("Company News"),
  author_name: z.string().trim().min(1).max(100).default("Darshan Editorial"),
  author_role: z.string().trim().max(100).default("Editorial Team"),
  cover_image_url: safeUrlSchema,
  video_url: safeUrlSchema,
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  published_at: z.string().trim().optional(),
});
export const blogPatchSchema = blogCreateSchema.partial();

export const careerCreateSchema = z.object({
  title: z.string().trim().min(1, "Enter the role title.").max(160),
  department: z.string().trim().min(1).max(80).default("General"),
  location: z.string().trim().min(1).max(120).default("Remote / India"),
  work_mode: z.enum(["onsite", "hybrid", "remote"]).default("hybrid"),
  employment_type: z
    .enum(["full-time", "part-time", "internship", "contract"])
    .default("full-time"),
  compensation: z.string().trim().max(120).default("Competitive"),
  summary: z.string().trim().min(1, "Enter a role summary.").max(2000),
  responsibilities: z.array(z.string().trim().min(1).max(400)).max(25).default([]),
  requirements: z.array(z.string().trim().min(1).max(400)).max(25).default([]),
  is_published: z.boolean().default(true),
});
export const careerPatchSchema = careerCreateSchema.partial();

export const jobApplicationCreateSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(6, "Enter a valid phone number.").max(30),
  portfolio_url: safeUrlSchema,
  experience_years: z.string().trim().max(40).default("Fresher / Student"),
  cover_letter: z.string().trim().min(10, "Please add a short note about yourself.").max(4000),
  website: z.string().max(200).optional(), // honeypot
});

export const applicationPatchSchema = z.object({
  status: z.enum(["new", "reviewing", "shortlisted", "rejected", "hired"]),
  notes: z.string().trim().max(1000).optional(),
});

export const contactEnquiryCreateSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().max(30).optional().default(""),
  subject: z.string().trim().min(2, "Enter a subject.").max(160),
  message: z.string().trim().min(10, "Please write at least a short message.").max(4000),
  website: z.string().max(200).optional(), // honeypot
});

export const enquiryPatchSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved", "archived"]),
  notes: z.string().trim().max(1000).optional(),
});

export const partnerCreateSchema = z.object({
  name: z.string().trim().min(1, "Enter the organization name.").max(140),
  kind: z.enum(["client", "partner", "alliance"]).default("partner"),
  category: z.string().trim().min(1).max(80).default("Partner"),
  logo_url: safeUrlSchema,
  description: z.string().trim().max(1000).default(""),
  website_url: safeUrlSchema,
  is_featured: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(999).default(10),
  is_published: z.boolean().default(true),
});
export const partnerPatchSchema = partnerCreateSchema.partial();

export const testimonialCreateSchema = z.object({
  author_name: z.string().trim().min(1, "Enter the reviewer's name.").max(120),
  author_role: z.string().trim().max(100).default("Traveler"),
  company: z.string().trim().max(120).default(""),
  city: z.string().trim().max(80).default(""),
  rating: z.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(5, "Enter the testimonial quote.").max(2000),
  story_title: z.string().trim().max(160).optional().default(""),
  avatar_url: safeUrlSchema,
  is_featured: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(999).default(10),
  is_published: z.boolean().default(true),
});
export const testimonialPatchSchema = testimonialCreateSchema.partial();

export const faqCreateSchema = z.object({
  question: z.string().trim().min(3, "Enter a question.").max(300),
  answer: z.string().trim().min(3, "Enter an answer.").max(4000),
  category: z.string().trim().min(1).max(80).default("General"),
  sort_order: z.number().int().min(0).max(999).default(10),
  is_published: z.boolean().default(true),
});
export const faqPatchSchema = faqCreateSchema.partial();
