import { Router } from "express";
import type { z } from "zod";
import { makeId } from "@/lib/store";
import type { ContactEnquiry, JobApplication } from "@/types/cms";
import { asyncHandler, enforceRateLimit, sendApiError, validateBody } from "../lib/http";
import { contactEnquiryCreateSchema, jobApplicationCreateSchema } from "../lib/cms-schemas";
import {
  applicationStore,
  blogStore,
  careerStore,
  enquiryStore,
  faqStore,
  findMediaAssetById,
  findPublishedBlogBySlug,
  getPublicCmsBundle,
  getSiteContent,
  partnerStore,
  serviceStore,
  testimonialStore,
} from "../repositories/cmsStore";

export const cmsRouter = Router();

// GET /api/v1/cms/site — Cached public bundle for Home and interconnected navigation
cmsRouter.get(
  "/site",
  asyncHandler(async (_req, res) => {
    const bundle = await getPublicCmsBundle();
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json(bundle);
  })
);

// GET /api/v1/cms/content — Site text, banners, team, milestones, contact, legal
cmsRouter.get(
  "/content",
  asyncHandler(async (_req, res) => {
    const site_content = await getSiteContent();
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ site_content });
  })
);

// GET /api/v1/cms/services
cmsRouter.get(
  "/services",
  asyncHandler(async (_req, res) => {
    const services = await serviceStore.list({ publishedOnly: true });
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ services });
  })
);

// GET /api/v1/cms/blog?category=&q=
cmsRouter.get(
  "/blog",
  asyncHandler(async (req, res) => {
    const category = typeof req.query.category === "string" ? req.query.category.trim().toLowerCase() : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
    let posts = await blogStore.list({ publishedOnly: true });
    if (category && category !== "all") {
      posts = posts.filter((p) => p.category.toLowerCase() === category);
    }
    if (q) {
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ posts });
  })
);

// GET /api/v1/cms/blog/:slug
cmsRouter.get(
  "/blog/:slug",
  asyncHandler(async (req, res) => {
    const post = await findPublishedBlogBySlug(String(req.params.slug).trim().toLowerCase());
    if (!post) {
      sendApiError(res, "NOT_FOUND", "Article not found.", 404);
      return;
    }
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ post });
  })
);

// GET /api/v1/cms/careers
cmsRouter.get(
  "/careers",
  asyncHandler(async (_req, res) => {
    const [openings, content] = await Promise.all([
      careerStore.list({ publishedOnly: true }),
      getSiteContent(),
    ]);
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ openings, perks: content.careers_perks });
  })
);

// POST /api/v1/cms/careers/:id/apply — Rate-limited online job/internship application
cmsRouter.post(
  "/careers/:id/apply",
  (req, res, next) => {
    if (!enforceRateLimit(req, res, "cms-career-apply", undefined, 10)) return;
    next();
  },
  validateBody(jobApplicationCreateSchema, "Please complete all required application fields."),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof jobApplicationCreateSchema>;
    // Silent spam honeypot drop
    if (body.website && body.website.trim().length > 0) {
      res.status(201).json({ ok: true });
      return;
    }
    const job = await careerStore.findById(String(req.params.id));
    if (!job || !job.is_published) {
      sendApiError(res, "NOT_FOUND", "This opening is no longer accepting applications.", 404);
      return;
    }
    const app: JobApplication = {
      id: makeId("app"),
      job_id: job.id,
      job_title: job.title,
      full_name: body.full_name,
      email: body.email.toLowerCase(),
      phone: body.phone,
      portfolio_url: body.portfolio_url || "",
      experience_years: body.experience_years,
      cover_letter: body.cover_letter,
      status: "new",
      notes: "",
      created_at: new Date().toISOString(),
    };
    await applicationStore.create(app);
    res.status(201).json({
      ok: true,
      application_id: app.id,
      message: "Application received! Our team will review it shortly.",
    });
  })
);

// POST /api/v1/cms/contact — Rate-limited enquiry submission
cmsRouter.post(
  "/contact",
  (req, res, next) => {
    if (!enforceRateLimit(req, res, "cms-contact", undefined, 12)) return;
    next();
  },
  validateBody(contactEnquiryCreateSchema, "Please complete all required contact fields."),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof contactEnquiryCreateSchema>;
    if (body.website && body.website.trim().length > 0) {
      res.status(201).json({ ok: true });
      return;
    }
    const enquiry: ContactEnquiry = {
      id: makeId("enq"),
      name: body.name,
      email: body.email.toLowerCase(),
      phone: body.phone || "",
      subject: body.subject,
      message: body.message,
      status: "new",
      notes: "",
      created_at: new Date().toISOString(),
    };
    await enquiryStore.create(enquiry);
    res.status(201).json({
      ok: true,
      enquiry_id: enquiry.id,
      message: "Thank you for contacting us! We'll respond soon.",
    });
  })
);

// GET /api/v1/cms/partners
cmsRouter.get(
  "/partners",
  asyncHandler(async (_req, res) => {
    const partners = await partnerStore.list({ publishedOnly: true });
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ partners });
  })
);

// GET /api/v1/cms/testimonials
cmsRouter.get(
  "/testimonials",
  asyncHandler(async (_req, res) => {
    const testimonials = await testimonialStore.list({ publishedOnly: true });
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ testimonials });
  })
);

// GET /api/v1/cms/faqs
cmsRouter.get(
  "/faqs",
  asyncHandler(async (_req, res) => {
    const faqs = await faqStore.list({ publishedOnly: true });
    res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
    res.json({ faqs });
  })
);

// GET /api/v1/cms/media/:id — Serve uploaded CMS images safely
cmsRouter.get(
  "/media/:id",
  asyncHandler(async (req, res) => {
    const asset = await findMediaAssetById(String(req.params.id));
    if (!asset) {
      sendApiError(res, "NOT_FOUND", "Media asset not found.", 404);
      return;
    }
    const buf = Buffer.from(asset.data_base64, "base64");
    res.setHeader("Content-Type", asset.mime_type);
    res.setHeader("Content-Length", String(buf.byteLength));
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.status(200).send(buf);
  })
);
