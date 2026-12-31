import { Router } from "express";
import { City as GeoCity, State as GeoState } from "country-state-city";
import { generateChimeWav } from "@/lib/audio-synth";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { isValidCoordinates } from "@/lib/geo";
import { hasActivePassAccess } from "@/lib/passes";
import { makeId } from "@/lib/store";
import type { UILanguage } from "@/types/domain";
import type { z } from "zod";
import {
  asyncHandler,
  enforceRateLimit,
  ensureActiveSession,
  getCurrentUser,
  sendApiError,
  validateBody,
} from "../lib/http";
import { visitSchema } from "../lib/schemas";
import { getRepo } from "../repositories";

export const catalogRouter = Router();

const INDIA_UT_CODES = new Set(["AN", "CH", "DH", "DL", "JK", "LA", "LD", "PY"]);

const INDIA_STATES_CACHE = GeoState.getStatesOfCountry("IN")
  .map((s) => ({
    code: s.isoCode,
    name: s.name,
    type: INDIA_UT_CODES.has(s.isoCode) ? ("ut" as const) : ("state" as const),
    lat: s.latitude ? Number(Number(s.latitude).toFixed(4)) : null,
    lng: s.longitude ? Number(Number(s.longitude).toFixed(4)) : null,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const INDIA_STATE_MAP = new Map(INDIA_STATES_CACHE.map((s) => [s.code, s]));
const INDIA_CITIES_CACHE = new Map<
  string,
  Array<{ name: string; lat: number | null; lng: number | null }>
>();

let liveCitiesCache: { cities: Awaited<ReturnType<ReturnType<typeof getRepo>["listLiveCitiesWithCounts"]>> } | null = null;
const cityDetailCache = new Map<string, Record<string, unknown>>();

export function invalidateCatalogCache(slug?: string): void {
  liveCitiesCache = null;
  if (slug) {
    cityDetailCache.delete(`${slug}:full`);
    cityDetailCache.delete(`${slug}:compact`);
  } else {
    cityDetailCache.clear();
  }
}

// GET /api/v1/geo/india/states — All 28 states & 8 union territories of India
catalogRouter.get("/geo/india/states", (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.json({
    states: INDIA_STATES_CACHE,
    total_states: INDIA_STATES_CACHE.filter((s) => s.type === "state").length,
    total_uts: INDIA_STATES_CACHE.filter((s) => s.type === "ut").length,
  });
});

// GET /api/v1/geo/india/cities?state=RJ — All cities in a selected Indian state/UT
catalogRouter.get("/geo/india/cities", (req, res) => {
  const stateCode = typeof req.query.state === "string" ? req.query.state.trim().toUpperCase() : "";
  const stateMeta = INDIA_STATE_MAP.get(stateCode);
  if (!stateMeta) {
    sendApiError(
      res,
      "INVALID_INPUT",
      "Provide a valid Indian state or union territory code (e.g. ?state=RJ).",
      400
    );
    return;
  }

  let cities = INDIA_CITIES_CACHE.get(stateCode);
  if (!cities) {
    const seen = new Set<string>();
    cities = GeoCity.getCitiesOfState("IN", stateCode)
      .filter((c) => {
        const key = c.name.trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((c) => ({
        name: c.name.trim(),
        lat: c.latitude ? Number(Number(c.latitude).toFixed(4)) : stateMeta.lat,
        lng: c.longitude ? Number(Number(c.longitude).toFixed(4)) : stateMeta.lng,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    INDIA_CITIES_CACHE.set(stateCode, cities);
  }

  res.setHeader("Cache-Control", "public, max-age=86400");
  res.json({ state: stateMeta, cities, total: cities.length });
});

// GET /api/v1/geo/search?q=Golden+Temple&city=Amritsar — Server-proxied Nominatim place lookup
catalogRouter.get(
  "/geo/search",
  asyncHandler(async (req, res) => {
    if (!enforceRateLimit(req, res, "geo-search", undefined, 25)) return;
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
    if (q.length < 2) {
      res.json({ results: [] });
      return;
    }

    const queryText = city ? `${q}, ${city}, India` : `${q}, India`;
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", queryText);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "5");
    url.searchParams.set("addressdetails", "0");

    try {
      const upstream = await fetch(url.toString(), {
        headers: {
          "User-Agent": "DarshanHeritageApp/1.0 (local-admin-map-picker)",
          "Accept-Language": "en",
        },
        signal: AbortSignal.timeout(8_000),
      });
      if (!upstream.ok) {
        sendApiError(res, "UPSTREAM_FAILED", "Place search is temporarily unavailable.", 502);
        return;
      }
      const rows = (await upstream.json()) as Array<{
        display_name?: string;
        lat?: string;
        lon?: string;
      }>;
      const results = rows
        .map((r) => ({
          label: r.display_name || q,
          lat: Number(Number(r.lat).toFixed(5)),
          lng: Number(Number(r.lon).toFixed(5)),
        }))
        .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng));

      res.json({ results });
    } catch {
      sendApiError(res, "UPSTREAM_FAILED", "Could not reach place search service.", 502);
    }
  })
);

// GET /api/v1/cities
catalogRouter.get(
  "/cities",
  asyncHandler(async (_req, res) => {
    if (!liveCitiesCache) {
      const cities = await getRepo().listLiveCitiesWithCounts();
      liveCitiesCache = { cities };
    }
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
    res.json(liveCitiesCache);
  })
);

// GET /api/v1/cities/:slug
catalogRouter.get(
  "/cities/:slug",
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug);
    const compact = req.query.compact === "1";
    const cacheKey = `${slug}:${compact ? "compact" : "full"}`;
    const cached = cityDetailCache.get(cacheKey);
    if (cached) {
      res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
      res.json(cached);
      return;
    }

    const repo = getRepo();
    const city = await repo.findLiveCityBySlug(slug);
    if (!city) {
      sendApiError(res, "NOT_FOUND", `City "${slug}" was not found.`, 404);
      return;
    }

    const published = await repo.listLandmarks({ citySlug: slug, status: "published" });
    const landmarks = compact
      ? published.map((l) => ({
          id: l.id,
          slug: l.slug,
          name: l.name,
          name_hi: l.name_hi,
          lat: l.lat,
          lng: l.lng,
          category: l.category,
          visiting_hours: l.visiting_hours,
          content: {
            en: { audio_script: l.content.en.audio_script },
            hi: { audio_script: l.content.hi.audio_script },
          },
        }))
      : published.map((l) => ({
          id: l.id,
          slug: l.slug,
          name: l.name,
          name_hi: l.name_hi,
          lat: l.lat,
          lng: l.lng,
          radius_m: l.radius_m,
          category: l.category,
          tags: l.tags,
          visiting_hours: l.visiting_hours,
          entry_note: l.entry_note,
          content: l.content,
        }));

    const payload = {
      city: { ...city, landmark_count: landmarks.length },
      landmarks,
      offline_pack: {
        city_slug: city.slug,
        version: "1.0.0",
        landmark_count: landmarks.length,
        estimated_mb: city.offline_pack_mb,
        generated_at: new Date().toISOString(),
      },
    };
    cityDetailCache.set(cacheKey, payload);
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
    res.json(payload);
  })
);

// GET /api/v1/products
catalogRouter.get(
  "/products",
  asyncHandler(async (_req, res) => {
    const products = await getRepo().listPassProducts();
    res.json({ products });
  })
);

// GET /api/v1/landmarks/nearby (public read — uses MongoDB $geoNear when configured)
catalogRouter.get(
  "/landmarks/nearby",
  asyncHandler(async (req, res) => {
    const user = await getCurrentUser(req);
    if (!enforceRateLimit(req, res, "nearby", user?.id, 90)) return;

    const hasLat = req.query.lat !== undefined;
    const hasLng = req.query.lng !== undefined;
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radius = req.query.radius !== undefined ? Number(req.query.radius) : undefined;
    const maxDistance = req.query.maxDistance !== undefined ? Number(req.query.maxDistance) : 18000;

    if (!hasLat || !hasLng || !isValidCoordinates(lat, lng)) {
      sendApiError(
        res,
        "INVALID_INPUT",
        "Valid lat in [-90, 90] and lng in [-180, 180] are required.",
        400
      );
      return;
    }

    if (radius !== undefined && (!Number.isFinite(radius) || radius < 10 || radius > 1000)) {
      sendApiError(res, "INVALID_INPUT", "Radius must be between 10 and 1000 meters.", 400);
      return;
    }

    const repo = getRepo();
    const interests = user?.preferences.interests ?? [];
    const nearby = await repo.findNearbyLandmarks(lat, lng, {
      radiusOverrideM: radius,
      maxSearchDistanceM: maxDistance,
      interests,
      limit: 20,
    });

    const offer = nearby.find((l) => l.within_radius) ?? null;

    let closestLandmark: { id: string; name: string; city_slug: string; distance_m: number } | null =
      null;
    if (nearby.length === 0) {
      const anyMatch = (
        await repo.findNearbyLandmarks(lat, lng, {
          radiusOverrideM: radius,
          maxSearchDistanceM: 25_000_000,
          interests,
          limit: 1,
        })
      )[0];
      if (anyMatch) {
        closestLandmark = {
          id: anyMatch.id,
          name: anyMatch.name,
          city_slug: anyMatch.city_slug,
          distance_m: anyMatch.distance_m,
        };
      }
    }

    const compact = req.query.compact === "1";
    const payloadLandmarks = compact
      ? nearby.map((lm) => ({
          id: lm.id,
          slug: lm.slug,
          city_slug: lm.city_slug,
          name: lm.name,
          name_hi: lm.name_hi,
          lat: lm.lat,
          lng: lm.lng,
          radius_m: lm.radius_m,
          category: lm.category,
          distance_m: lm.distance_m,
          within_radius: lm.within_radius,
          score: lm.score,
          content: {
            en: { duration_seconds: lm.content.en.duration_seconds },
            hi: { duration_seconds: lm.content.hi.duration_seconds },
          },
        }))
      : nearby;

    res.json({
      lat,
      lng,
      count: nearby.length,
      closest_landmark: closestLandmark,
      offer: offer
        ? {
            landmark_id: offer.id,
            name: offer.name,
            name_hi: offer.name_hi,
            distance_m: offer.distance_m,
            radius_m: radius ?? offer.radius_m,
            prompt_en: `You're near ${offer.name}. Want the 30-second story?`,
            prompt_hi: `आप ${offer.name_hi} के पास हैं। क्या आप 30 सेकंड की कहानी सुनना चाहेंगे?`,
          }
        : null,
      landmarks: payloadLandmarks,
    });
  })
);

// GET /api/v1/landmarks/:id/audio
catalogRouter.get(
  "/landmarks/:id/audio",
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const langParam = String(req.query.lang || "en");
    if (langParam !== "en" && langParam !== "hi") {
      sendApiError(res, "INVALID_INPUT", 'Parameter "lang" must be "en" or "hi".', 400);
      return;
    }
    const lang: UILanguage = langParam;
    const isStream = req.query.stream === "1";

    const repo = getRepo();
    const landmark = await repo.findLandmarkById(id);
    if (!landmark) {
      sendApiError(res, "NOT_FOUND", `Landmark "${id}" was not found.`, 404);
      return;
    }

    if (isStream) {
      const freq = landmark.city_slug === "varanasi" ? 392 : landmark.city_slug === "agra" ? 440 : 349;
      const wav = generateChimeWav(0.85, freq);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("Content-Length", String(wav.byteLength));
      res.status(200).send(Buffer.from(wav));
      return;
    }

    const user = await getCurrentUser(req);
    if (!user || user.role === "guest") {
      sendApiError(res, "UNAUTHENTICATED", "Please sign in to play landmark narrations.", 401, "OPEN_LOGIN");
      return;
    }

    const passes = await repo.listUserPasses(user.id);
    const hasPass = !PAYMENTS_ENABLED || hasActivePassAccess(user, passes);
    const canPreviewFree = user.guest_narrations_previewed < 2 || req.query.preview === "1";
    if (PAYMENTS_ENABLED && !hasPass && !canPreviewFree) {
      sendApiError(
        res,
        "PASS_REQUIRED",
        "Buy a Day Pass or Trip Pack to unlock unlimited landmark narrations.",
        402,
        "OPEN_PRICING"
      );
      return;
    }

    const content = landmark.content[lang];
    const sessionId = await ensureActiveSession(user.id, landmark.city_id);

    if (!hasPass && req.query.preview !== "1") {
      await repo.incrementUserNarrationPreview(user.id);
    }

    await repo.createInteraction({
      id: makeId("int"),
      session_id: sessionId,
      user_id: user.id,
      type: "narration",
      city_slug: landmark.city_slug,
      landmark_id: landmark.id,
      landmark_name: landmark.name,
      transcript_in: "[Narration played]",
      text_out: content.audio_script,
      language: lang,
      sources: content.sources,
      confidence: "high",
      latency_ms: 420,
      rating: null,
      created_at: new Date().toISOString(),
    });

    res.json({
      landmark_id: landmark.id,
      name: landmark.name,
      name_hi: landmark.name_hi,
      language: lang,
      audio_script: content.audio_script,
      audio_url: content.audio_url,
      duration_seconds: content.duration_seconds,
      sources: content.sources,
      quick_facts: content.quick_facts,
      etiquette_tips: content.etiquette_tips,
      visiting_hours: landmark.visiting_hours,
      entry_note: landmark.entry_note,
    });
  })
);

const CRAWLER_UA_RE =
  /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|semrushbot|ahrefsbot|facebookexternalhit|twitterbot/i;

function normalizeTrackedPath(raw: string): string | null {
  const withoutQuery = raw.split("?")[0].split("#")[0].trim();
  if (!withoutQuery.startsWith("/") || withoutQuery.startsWith("//")) return null;
  if (withoutQuery.startsWith("/admin") || withoutQuery.startsWith("/api")) return null;
  const cleaned = withoutQuery.length > 1 ? withoutQuery.replace(/\/+$/, "") : "/";
  if (!/^\/[a-zA-Z0-9/_-]*$/.test(cleaned)) return null;
  return cleaned.slice(0, 64);
}

// POST /api/v1/analytics/visit — Lightweight, privacy-friendly page-view counter
catalogRouter.post(
  "/analytics/visit",
  (req, res, next) => {
    if (!enforceRateLimit(req, res, "analytics-visit", undefined, 120)) return;
    next();
  },
  validateBody(visitSchema, "Invalid visit payload."),
  asyncHandler(async (req, res) => {
    const ua = req.header("user-agent") || "";
    if (CRAWLER_UA_RE.test(ua)) {
      res.status(204).end();
      return;
    }
    const body = req.body as z.infer<typeof visitSchema>;
    const normalizedPath = normalizeTrackedPath(body.path);
    if (!normalizedPath) {
      res.status(204).end();
      return;
    }
    const dateKey = new Date().toISOString().slice(0, 10);
    await getRepo().recordVisit({
      date: dateKey,
      path: normalizedPath,
      isNewVisitorToday: Boolean(body.is_new_today),
    });
    res.status(204).end();
  })
);
