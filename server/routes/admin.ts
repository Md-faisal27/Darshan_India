import { Router } from "express";
import type { z } from "zod";
import { makeId } from "@/lib/store";
import type { City, Landmark, LandmarkStatus } from "@/types/domain";
import {
  asyncHandler,
  requireRole,
  sendApiError,
  validateBody,
  type AuthenticatedRequest,
} from "../lib/http";
import {
  cityCreateSchema,
  cityPatchSchema,
  citySlugSchema,
  landmarkCreateSchema,
  landmarkPatchSchema,
  reportPatchSchema,
} from "../lib/schemas";
import { getRepo } from "../repositories";
import { invalidateCatalogCache } from "./catalog";

export const adminRouter = Router();

const editorOrAdmin = requireRole(["editor", "admin"], "Editor or Admin role required.", "OPEN_LOGIN");
const adminOnly = requireRole(["admin"], "Admin role required.");

const CITY_BANNER_THEMES: Record<
  "maroon" | "teal" | "burgundy" | "forest",
  { hero_gradient: string; accent_hex: string }
> = {
  maroon: { hero_gradient: "bg-[#6B1E2E]", accent_hex: "#6B1E2E" },
  teal: { hero_gradient: "bg-[#1F4E4A]", accent_hex: "#1F4E4A" },
  burgundy: { hero_gradient: "bg-[#541926]", accent_hex: "#541926" },
  forest: { hero_gradient: "bg-[#244743]", accent_hex: "#244743" },
};

// GET /api/v1/admin/cities
adminRouter.get(
  "/cities",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    const cities = await getRepo().listAllCitiesWithCounts();
    res.json({ cities, total: cities.length });
  })
);

// POST /api/v1/admin/cities
adminRouter.post(
  "/cities",
  adminOnly,
  validateBody(cityCreateSchema, "Invalid city data."),
  asyncHandler(async (req, res) => {
    const d = req.body as z.infer<typeof cityCreateSchema>;
    const rawSlug =
      d.slug ||
      d.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const slug = rawSlug || makeId("city").replace(/_/g, "-");

    const repo = getRepo();
    if (await repo.findCityBySlug(slug)) {
      sendApiError(res, "INVALID_INPUT", `A city with slug "${slug}" already exists.`, 409);
      return;
    }

    const theme = CITY_BANNER_THEMES[d.banner_theme];
    const city: City = {
      id: `city_${slug.replace(/-/g, "_")}`,
      slug,
      name: d.name,
      name_hi: d.name_hi?.trim() || d.name,
      state: d.state,
      country: d.country,
      tagline: d.tagline,
      tagline_hi: d.tagline_hi?.trim() || d.tagline,
      description: d.description,
      description_hi: d.description_hi?.trim() || d.description,
      languages: ["en", "hi", "es", "fr", "de", "ja"],
      is_live: d.is_live,
      center: { lat: d.lat, lng: d.lng },
      map_bounds: {
        minLat: Number((d.lat - 0.05).toFixed(4)),
        maxLat: Number((d.lat + 0.05).toFixed(4)),
        minLng: Number((d.lng - 0.05).toFixed(4)),
        maxLng: Number((d.lng + 0.05).toFixed(4)),
      },
      hero_gradient: theme.hero_gradient,
      accent_hex: theme.accent_hex,
      offline_pack_mb: d.offline_pack_mb,
    };

    const created = await repo.createCity(city);
    invalidateCatalogCache(created.slug);
    res.status(201).json({ city: { ...created, landmark_count: 0, total_landmarks: 0 } });
  })
);

// PATCH /api/v1/admin/cities/:slug
adminRouter.patch(
  "/cities/:slug",
  adminOnly,
  validateBody(cityPatchSchema, "Invalid city update."),
  asyncHandler(async (req, res) => {
    const slugCheck = citySlugSchema.safeParse(String(req.params.slug));
    if (!slugCheck.success) {
      sendApiError(res, "INVALID_INPUT", "Invalid city slug.", 400);
      return;
    }
    const slug = slugCheck.data;
    const patch = req.body as z.infer<typeof cityPatchSchema>;
    const updated = await getRepo().updateCity(slug, patch);
    if (!updated) {
      sendApiError(res, "NOT_FOUND", `City "${slug}" not found.`, 404);
      return;
    }
    invalidateCatalogCache(slug);
    res.json({ city: updated });
  })
);

// DELETE /api/v1/admin/cities/:slug
adminRouter.delete(
  "/cities/:slug",
  adminOnly,
  asyncHandler(async (req, res) => {
    const slugCheck = citySlugSchema.safeParse(String(req.params.slug));
    if (!slugCheck.success) {
      sendApiError(res, "INVALID_INPUT", "Invalid city slug.", 400);
      return;
    }
    const slug = slugCheck.data;
    const outcome = await getRepo().deleteCity(slug);
    if (outcome === "not_found") {
      sendApiError(res, "NOT_FOUND", `City "${slug}" not found.`, 404);
      return;
    }
    if (outcome === "has_landmarks") {
      sendApiError(
        res,
        "INVALID_INPUT",
        "Remove or reassign all landmarks in this city before deleting it.",
        409
      );
      return;
    }
    invalidateCatalogCache(slug);
    res.json({ ok: true });
  })
);

// GET /api/v1/admin/analytics
adminRouter.get(
  "/analytics",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    const analytics = await getRepo().getAnalyticsSnapshot();
    res.json({ analytics });
  })
);

// GET /api/v1/admin/landmarks
adminRouter.get(
  "/landmarks",
  editorOrAdmin,
  asyncHandler(async (req, res) => {
    const citySlug = typeof req.query.city === "string" ? req.query.city : undefined;
    const status = typeof req.query.status === "string" ? (req.query.status as LandmarkStatus) : undefined;
    const landmarks = await getRepo().listLandmarks({ citySlug, status });
    res.json({ landmarks, total: landmarks.length });
  })
);

// POST /api/v1/admin/landmarks
adminRouter.post(
  "/landmarks",
  editorOrAdmin,
  validateBody(landmarkCreateSchema, "Invalid landmark data."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const d = req.body as z.infer<typeof landmarkCreateSchema>;
    const now = new Date().toISOString();
    const id = makeId("lm");
    const rawSlug = d.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = rawSlug || id;

    const repo = getRepo();
    const city = await repo.findCityBySlug(d.city_slug);
    if (!city) {
      sendApiError(res, "INVALID_INPUT", `City "${d.city_slug}" does not exist. Add it first.`, 400);
      return;
    }
    const created: Landmark = {
      id,
      city_id: city.id,
      city_slug: d.city_slug,
      slug,
      name: d.name,
      name_hi: d.name_hi,
      lat: d.lat,
      lng: d.lng,
      radius_m: d.radius_m,
      category: d.category,
      tags: d.tags,
      status: d.status,
      visiting_hours: d.visiting_hours,
      entry_note: d.entry_note,
      content: {
        en: {
          id: makeId("lc"),
          landmark_id: id,
          language: "en",
          audio_script: d.en_script,
          fact_sheet: d.en_facts,
          quick_facts: [d.en_facts.slice(0, 140)],
          etiquette_tips: ["Follow local signage and heritage conservation guidelines."],
          sources: [
            {
              id: makeId("src"),
              label: d.source_label,
              publisher: d.source_publisher,
              verified_at: now,
            },
          ],
          audio_url: `/api/v1/landmarks/${id}/audio?lang=en&stream=1`,
          duration_seconds: Math.max(
            20,
            Math.min(45, Math.round(d.en_script.split(/\s+/).length / 2.4))
          ),
          reviewed_by: user.display_name,
          reviewed_at: now,
          updated_at: now,
        },
        hi: {
          id: makeId("lc"),
          landmark_id: id,
          language: "hi",
          audio_script: d.hi_script ?? d.en_script,
          fact_sheet: d.hi_facts ?? d.en_facts,
          quick_facts: [(d.hi_facts ?? d.en_facts).slice(0, 140)],
          etiquette_tips: ["स्थानीय निर्देशों और धरोहर संरक्षण नियमों का पालन करें।"],
          sources: [
            {
              id: makeId("src"),
              label: d.source_label,
              publisher: d.source_publisher,
              verified_at: now,
            },
          ],
          audio_url: `/api/v1/landmarks/${id}/audio?lang=hi&stream=1`,
          duration_seconds: Math.max(
            20,
            Math.min(45, Math.round((d.hi_script ?? d.en_script).split(/\s+/).length / 2.2))
          ),
          reviewed_by: user.display_name,
          reviewed_at: now,
          updated_at: now,
        },
      },
    };

    const landmark = await repo.createLandmark(created);
    invalidateCatalogCache(d.city_slug);
    res.status(201).json({ landmark });
  })
);

// PATCH /api/v1/admin/landmarks/:id
adminRouter.patch(
  "/landmarks/:id",
  editorOrAdmin,
  validateBody(landmarkPatchSchema, "Invalid update."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const p = req.body as z.infer<typeof landmarkPatchSchema>;
    const updated = await getRepo().updateLandmark(id, p, req.user!.display_name);

    if (!updated) {
      sendApiError(res, "NOT_FOUND", "Landmark not found.", 404);
      return;
    }
    invalidateCatalogCache(updated.city_slug);
    res.json({
      landmark: updated,
      audio_regenerated: p.status === "published" || Boolean(p.en_script),
    });
  })
);

// DELETE /api/v1/admin/landmarks/:id
adminRouter.delete(
  "/landmarks/:id",
  adminOnly,
  asyncHandler(async (req, res) => {
    const removed = await getRepo().deleteLandmark(String(req.params.id));
    if (!removed) {
      sendApiError(res, "NOT_FOUND", "Landmark not found.", 404);
      return;
    }
    invalidateCatalogCache();
    res.json({ ok: true });
  })
);

// GET /api/v1/admin/reports
adminRouter.get(
  "/reports",
  editorOrAdmin,
  asyncHandler(async (_req, res) => {
    const reports = await getRepo().listReports();
    res.json({ reports });
  })
);

// PATCH /api/v1/admin/reports/:id
adminRouter.patch(
  "/reports/:id",
  editorOrAdmin,
  validateBody(reportPatchSchema, "Invalid report status."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const body = req.body as z.infer<typeof reportPatchSchema>;
    const report = await getRepo().updateReport(
      String(req.params.id),
      body,
      req.user!.display_name
    );
    if (!report) {
      sendApiError(res, "NOT_FOUND", "Report not found.", 404);
      return;
    }
    res.json({ report });
  })
);

// GET /api/v1/admin/orders
adminRouter.get(
  "/orders",
  adminOnly,
  asyncHandler(async (_req, res) => {
    const orders = await getRepo().listAdminOrdersEnriched();
    res.json({ orders });
  })
);

// POST /api/v1/admin/orders/:id/refund
adminRouter.post(
  "/orders/:id/refund",
  adminOnly,
  asyncHandler(async (req, res) => {
    const result = await getRepo().refundOrderAndExpirePasses(String(req.params.id));
    if (result.state === "not_found") {
      sendApiError(res, "NOT_FOUND", "Order not found.", 404);
      return;
    }
    if (result.state === "already_refunded") {
      sendApiError(res, "INVALID_INPUT", "Order has already been refunded.", 409);
      return;
    }
    res.json({ ok: true, order: result.order });
  })
);
