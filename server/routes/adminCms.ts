import { Router } from "express";
import multer from "multer";
import type { z } from "zod";
import { estimateReadingMinutes, slugifyText } from "@/lib/cms-utils";
import { makeId } from "@/lib/store";
import type {
  BlogPost,
  CareerOpening,
  FaqItem,
  MediaAsset,
  PartnerItem,
  ServiceItem,
  TestimonialItem,
} from "@/types/cms";
import {
  asyncHandler,
  requireRole,
  sendApiError,
  validateBody,
  type AuthenticatedRequest,
} from "../lib/http";
import {
  applicationPatchSchema,
  blogCreateSchema,
  blogPatchSchema,
  careerCreateSchema,
  careerPatchSchema,
  enquiryPatchSchema,
  faqCreateSchema,
  faqPatchSchema,
  partnerCreateSchema,
  partnerPatchSchema,
  serviceCreateSchema,
  servicePatchSchema,
  siteContentPatchSchema,
  testimonialCreateSchema,
  testimonialPatchSchema,
} from "../lib/cms-schemas";
import {
  applicationStore,
  blogStore,
  careerStore,
  createMediaAsset,
  deleteMediaAsset,
  enquiryStore,
  faqStore,
  getCmsOverviewCounts,
  getSiteContent,
  listMediaSummaries,
  partnerStore,
  serviceStore,
  slugExists,
  testimonialStore,
  updateSiteContent,
} from "../repositories/cmsStore";

export const adminCmsRouter = Router();

const editorOrAdmin = requireRole(["editor", "admin"], "Editor or Admin role required.", "OPEN_LOGIN");
const adminOnly = requireRole(["admin"], "Admin role required.");

// Small compressed image upload for banners, logos, avatars (600 KB max, strict MIME + magic bytes)
const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 600 * 1024 },
});

function detectImageMime(buf: Buffer): MediaAsset["mime_type"] | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38
  ) {
    return "image/gif";
  }
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

// Overview counts
adminCmsRouter.get(
  "/overview",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    const counts = await getCmsOverviewCounts();
    res.json({ counts });
  })
);

// Site Content (Home, About, Contact, Legal, Banners/Videos, Team, Milestones, Achievements)
adminCmsRouter.get(
  "/site-content",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    const site_content = await getSiteContent();
    res.json({ site_content });
  })
);

adminCmsRouter.patch(
  "/site-content",
  editorOrAdmin,
  validateBody(siteContentPatchSchema, "Invalid site content update."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const patch = req.body as z.infer<typeof siteContentPatchSchema>;
    const site_content = await updateSiteContent(patch, req.user!.display_name);
    res.json({ site_content });
  })
);

// --- SERVICES / PRODUCTS ---
adminCmsRouter.get(
  "/services",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ services: await serviceStore.list() });
  })
);

adminCmsRouter.post(
  "/services",
  editorOrAdmin,
  validateBody(serviceCreateSchema, "Invalid service/product data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof serviceCreateSchema>;
    const baseSlug = d.slug || slugifyText(d.title, "service");
    const slug = (await slugExists("service", baseSlug))
      ? `${baseSlug}-${makeId("s").slice(-4)}`
      : baseSlug;
    const item: ServiceItem = {
      id: makeId("srv"),
      slug,
      kind: d.kind,
      title: d.title,
      subtitle: d.subtitle,
      description: d.description,
      features: d.features,
      price_label: d.price_label,
      badge: d.badge || "",
      image_url: d.image_url || "",
      video_url: d.video_url || "",
      cta_label: d.cta_label,
      cta_href: d.cta_href || "/contact",
      sort_order: d.sort_order,
      is_published: d.is_published,
      updated_at: new Date().toISOString(),
    };
    res.status(201).json({ service: await serviceStore.create(item) });
  })
);

adminCmsRouter.patch(
  "/services/:id",
  editorOrAdmin,
  validateBody(servicePatchSchema, "Invalid service update."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof servicePatchSchema>;
    const id = String(req.params.id);
    if (d.slug && (await slugExists("service", d.slug, id))) {
      sendApiError(res, "INVALID_INPUT", `Slug "${d.slug}" is already used.`, 409);
      return;
    }
    const service = await serviceStore.update(id, { ...d, updated_at: new Date().toISOString() });
    if (!service) {
      sendApiError(res, "NOT_FOUND", "Service not found.", 404);
      return;
    }
    res.json({ service });
  })
);

adminCmsRouter.delete(
  "/services/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await serviceStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Service not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- BLOG / INSIGHTS ---
adminCmsRouter.get(
  "/blog",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ posts: await blogStore.list() });
  })
);

adminCmsRouter.post(
  "/blog",
  editorOrAdmin,
  validateBody(blogCreateSchema, "Invalid article data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof blogCreateSchema>;
    const now = new Date().toISOString();
    const baseSlug = d.slug || slugifyText(d.title, "article");
    const slug = (await slugExists("blog", baseSlug))
      ? `${baseSlug}-${makeId("b").slice(-4)}`
      : baseSlug;
    const post: BlogPost = {
      id: makeId("post"),
      slug,
      title: d.title,
      excerpt: d.excerpt,
      body: d.body,
      category: d.category,
      author_name: d.author_name,
      author_role: d.author_role,
      cover_image_url: d.cover_image_url || "",
      video_url: d.video_url || "",
      tags: d.tags,
      reading_minutes: estimateReadingMinutes(d.body),
      is_featured: d.is_featured,
      is_published: d.is_published,
      published_at: d.published_at || now,
      updated_at: now,
    };
    res.status(201).json({ post: await blogStore.create(post) });
  })
);

adminCmsRouter.patch(
  "/blog/:id",
  editorOrAdmin,
  validateBody(blogPatchSchema, "Invalid article update."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof blogPatchSchema>;
    const id = String(req.params.id);
    if (d.slug && (await slugExists("blog", d.slug, id))) {
      sendApiError(res, "INVALID_INPUT", `Slug "${d.slug}" is already used.`, 409);
      return;
    }
    const patch: Partial<BlogPost> = { ...d, updated_at: new Date().toISOString() };
    if (d.body !== undefined) {
      patch.reading_minutes = estimateReadingMinutes(d.body);
    }
    const post = await blogStore.update(id, patch);
    if (!post) {
      sendApiError(res, "NOT_FOUND", "Article not found.", 404);
      return;
    }
    res.json({ post });
  })
);

adminCmsRouter.delete(
  "/blog/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await blogStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Article not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- CAREERS ---
adminCmsRouter.get(
  "/careers",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ openings: await careerStore.list() });
  })
);

adminCmsRouter.post(
  "/careers",
  editorOrAdmin,
  validateBody(careerCreateSchema, "Invalid career opening data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof careerCreateSchema>;
    const now = new Date().toISOString();
    const opening: CareerOpening = {
      id: makeId("job"),
      title: d.title,
      department: d.department,
      location: d.location,
      work_mode: d.work_mode,
      employment_type: d.employment_type,
      compensation: d.compensation,
      summary: d.summary,
      responsibilities: d.responsibilities,
      requirements: d.requirements,
      is_published: d.is_published,
      created_at: now,
      updated_at: now,
    };
    res.status(201).json({ opening: await careerStore.create(opening) });
  })
);

adminCmsRouter.patch(
  "/careers/:id",
  editorOrAdmin,
  validateBody(careerPatchSchema, "Invalid career update."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof careerPatchSchema>;
    const opening = await careerStore.update(String(req.params.id), {
      ...d,
      updated_at: new Date().toISOString(),
    });
    if (!opening) {
      sendApiError(res, "NOT_FOUND", "Opening not found.", 404);
      return;
    }
    res.json({ opening });
  })
);

adminCmsRouter.delete(
  "/careers/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await careerStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Opening not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- JOB APPLICATIONS ---
adminCmsRouter.get(
  "/applications",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ applications: await applicationStore.list() });
  })
);

adminCmsRouter.patch(
  "/applications/:id",
  editorOrAdmin,
  validateBody(applicationPatchSchema, "Invalid application status."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof applicationPatchSchema>;
    const application = await applicationStore.update(String(req.params.id), d);
    if (!application) {
      sendApiError(res, "NOT_FOUND", "Application not found.", 404);
      return;
    }
    res.json({ application });
  })
);

adminCmsRouter.delete(
  "/applications/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await applicationStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Application not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- CONTACT ENQUIRIES ---
adminCmsRouter.get(
  "/enquiries",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ enquiries: await enquiryStore.list() });
  })
);

adminCmsRouter.patch(
  "/enquiries/:id",
  editorOrAdmin,
  validateBody(enquiryPatchSchema, "Invalid enquiry status."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof enquiryPatchSchema>;
    const enquiry = await enquiryStore.update(String(req.params.id), d);
    if (!enquiry) {
      sendApiError(res, "NOT_FOUND", "Enquiry not found.", 404);
      return;
    }
    res.json({ enquiry });
  })
);

adminCmsRouter.delete(
  "/enquiries/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await enquiryStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Enquiry not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- PARTNERS / CLIENTS ---
adminCmsRouter.get(
  "/partners",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ partners: await partnerStore.list() });
  })
);

adminCmsRouter.post(
  "/partners",
  editorOrAdmin,
  validateBody(partnerCreateSchema, "Invalid partner data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof partnerCreateSchema>;
    const partner: PartnerItem = {
      id: makeId("prt"),
      name: d.name,
      kind: d.kind,
      category: d.category,
      logo_url: d.logo_url || "",
      description: d.description,
      website_url: d.website_url || "",
      is_featured: d.is_featured,
      sort_order: d.sort_order,
      is_published: d.is_published,
      updated_at: new Date().toISOString(),
    };
    res.status(201).json({ partner: await partnerStore.create(partner) });
  })
);

adminCmsRouter.patch(
  "/partners/:id",
  editorOrAdmin,
  validateBody(partnerPatchSchema, "Invalid partner update."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof partnerPatchSchema>;
    const partner = await partnerStore.update(String(req.params.id), {
      ...d,
      updated_at: new Date().toISOString(),
    });
    if (!partner) {
      sendApiError(res, "NOT_FOUND", "Partner not found.", 404);
      return;
    }
    res.json({ partner });
  })
);

adminCmsRouter.delete(
  "/partners/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await partnerStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Partner not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- TESTIMONIALS ---
adminCmsRouter.get(
  "/testimonials",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ testimonials: await testimonialStore.list() });
  })
);

adminCmsRouter.post(
  "/testimonials",
  editorOrAdmin,
  validateBody(testimonialCreateSchema, "Invalid testimonial data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof testimonialCreateSchema>;
    const testimonial: TestimonialItem = {
      id: makeId("tst"),
      author_name: d.author_name,
      author_role: d.author_role,
      company: d.company,
      city: d.city,
      rating: d.rating,
      quote: d.quote,
      story_title: d.story_title || "",
      avatar_url: d.avatar_url || "",
      is_featured: d.is_featured,
      sort_order: d.sort_order,
      is_published: d.is_published,
      created_at: new Date().toISOString(),
    };
    res.status(201).json({ testimonial: await testimonialStore.create(testimonial) });
  })
);

adminCmsRouter.patch(
  "/testimonials/:id",
  editorOrAdmin,
  validateBody(testimonialPatchSchema, "Invalid testimonial update."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof testimonialPatchSchema>;
    const testimonial = await testimonialStore.update(String(req.params.id), d);
    if (!testimonial) {
      sendApiError(res, "NOT_FOUND", "Testimonial not found.", 404);
      return;
    }
    res.json({ testimonial });
  })
);

adminCmsRouter.delete(
  "/testimonials/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await testimonialStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Testimonial not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- FAQs ---
adminCmsRouter.get(
  "/faqs",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ faqs: await faqStore.list() });
  })
);

adminCmsRouter.post(
  "/faqs",
  editorOrAdmin,
  validateBody(faqCreateSchema, "Invalid FAQ data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof faqCreateSchema>;
    const faq: FaqItem = {
      id: makeId("faq"),
      question: d.question,
      answer: d.answer,
      category: d.category,
      sort_order: d.sort_order,
      is_published: d.is_published,
      updated_at: new Date().toISOString(),
    };
    res.status(201).json({ faq: await faqStore.create(faq) });
  })
);

adminCmsRouter.patch(
  "/faqs/:id",
  editorOrAdmin,
  validateBody(faqPatchSchema, "Invalid FAQ update."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof faqPatchSchema>;
    const faq = await faqStore.update(String(req.params.id), {
      ...d,
      updated_at: new Date().toISOString(),
    });
    if (!faq) {
      sendApiError(res, "NOT_FOUND", "FAQ not found.", 404);
      return;
    }
    res.json({ faq });
  })
);

adminCmsRouter.delete(
  "/faqs/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await faqStore.remove(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "FAQ not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);

// --- MEDIA LIBRARY ---
adminCmsRouter.get(
  "/media",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    res.json({ media: await listMediaSummaries() });
  })
);

adminCmsRouter.post(
  "/media",
  editorOrAdmin,
  mediaUpload.single("image"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (!req.file) {
      sendApiError(res, "INVALID_INPUT", "Attach an image file under 600 KB.", 400);
      return;
    }
    const detectedMime = detectImageMime(req.file.buffer);
    if (!detectedMime) {
      sendApiError(
        res,
        "INVALID_INPUT",
        "Only valid JPEG, PNG, WebP, or GIF images are allowed.",
        400
      );
      return;
    }
    const safeName = req.file.originalname
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 80) || "image";
    const asset: MediaAsset = {
      id: makeId("img"),
      filename: safeName,
      mime_type: detectedMime,
      size_bytes: req.file.size,
      data_base64: req.file.buffer.toString("base64"),
      uploaded_by: req.user!.display_name,
      created_at: new Date().toISOString(),
    };
    const media = await createMediaAsset(asset);
    res.status(201).json({ media });
  })
);

adminCmsRouter.delete(
  "/media/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const ok = await deleteMediaAsset(String(req.params.id));
    if (!ok) {
      sendApiError(res, "NOT_FOUND", "Media asset not found.", 404);
      return;
    }
    res.json({ ok: true });
  })
);
