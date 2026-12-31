import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { INITIAL_CITIES } from "@/data/cities";
import { INITIAL_LANDMARKS } from "@/data/landmarks";
import { INITIAL_PASS_PRODUCTS } from "@/data/products";
import type {
  AnalyticsSnapshot,
  PassProductCode,
  UserPreferences,
  UserRecord,
  WayVoiceDatabase,
} from "@/types/domain";
import { refreshPassExpiry, todayIsoDate } from "./passes";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "wayvoice.json");

export function defaultPreferences(): UserPreferences {
  return {
    ui_language: "en",
    theme: "light",
    speech_rate: 1.0,
    quiet_mode: false,
    hands_free: false,
    radius_m: 60,
    interests: ["history", "architecture", "food"],
    dpdp_consent_at: null,
    onboarding_completed: false,
    demo_location: null,
  };
}

function buildSeedDatabase(): WayVoiceDatabase {
  const now = Date.now();
  const isoAgo = (hours: number) => new Date(now - hours * 3600_000).toISOString();

  const adminUser: UserRecord = {
    id: "usr_admin",
    email: "admin@darshan.app",
    phone: "+919800000001",
    display_name: "Darshan Admin",
    role: "admin",
    auth_provider: "google",
    token_version: 0,
    guest_questions_used: 0,
    guest_narrations_previewed: 0,
    daily_questions_used: 0,
    daily_questions_date: todayIsoDate(),
    preferences: { ...defaultPreferences(), onboarding_completed: true, dpdp_consent_at: isoAgo(240) },
    created_at: isoAgo(720),
  };

  const editorUser: UserRecord = {
    id: "usr_editor",
    email: "editor@darshan.app",
    phone: "+919800000002",
    display_name: "Priya Sharma (Editor)",
    role: "editor",
    auth_provider: "google",
    token_version: 0,
    guest_questions_used: 0,
    guest_narrations_previewed: 0,
    daily_questions_used: 0,
    daily_questions_date: todayIsoDate(),
    preferences: { ...defaultPreferences(), onboarding_completed: true, dpdp_consent_at: isoAgo(200) },
    created_at: isoAgo(600),
  };

  const demoTraveler: UserRecord = {
    id: "usr_ananya",
    email: "ananya@example.com",
    phone: "+919876543210",
    display_name: "Ananya Rao",
    role: "traveler",
    auth_provider: "google",
    guest_questions_used: 3,
    guest_narrations_previewed: 1,
    daily_questions_used: 6,
    daily_questions_date: todayIsoDate(),
    preferences: {
      ...defaultPreferences(),
      onboarding_completed: true,
      dpdp_consent_at: isoAgo(48),
      interests: ["spirituality", "history", "food"],
    },
    created_at: isoAgo(120),
  };

  const demoMarkus: UserRecord = {
    id: "usr_markus",
    email: "markus@example.de",
    phone: null,
    display_name: "Markus Weber",
    role: "traveler",
    auth_provider: "google",
    guest_questions_used: 3,
    guest_narrations_previewed: 1,
    daily_questions_used: 4,
    daily_questions_date: todayIsoDate(),
    preferences: {
      ...defaultPreferences(),
      onboarding_completed: true,
      dpdp_consent_at: isoAgo(72),
      demo_location: {
        lat: 27.1751,
        lng: 78.0421,
        label: "Taj Mahal Main View, Agra",
        city_slug: "agra",
      },
    },
    created_at: isoAgo(180),
  };

  return {
    users: [adminUser, editorUser, demoTraveler, demoMarkus],
    cities: structuredClone(INITIAL_CITIES),
    landmarks: structuredClone(INITIAL_LANDMARKS),
    pass_products: structuredClone(INITIAL_PASS_PRODUCTS),
    orders: [],
    passes: [],
    sessions: [],
    interactions: [],
    menu_scans: [],
    saved_items: [],
    reports: [],
    daily_visits: [],
    otp_challenges: [],
  };
}

let cachedDb: WayVoiceDatabase | null = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getDb(): WayVoiceDatabase {
  if (cachedDb) {
    if (cachedDb.passes.length > 0) {
      cachedDb.passes = cachedDb.passes.map((p) => refreshPassExpiry(p));
    }
    return cachedDb;
  }

  ensureDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as WayVoiceDatabase;
      if (parsed && Array.isArray(parsed.landmarks) && parsed.landmarks.length > 0) {
        parsed.passes = (parsed.passes ?? []).map((p) => refreshPassExpiry(p));
        cachedDb = parsed;
        return cachedDb;
      }
    } catch (err) {
      // Preserve corrupted file for recovery instead of silently overwriting
      try {
        const backupPath = `${DB_FILE}.corrupt.${Date.now()}`;
        fs.copyFileSync(DB_FILE, backupPath);
        console.error(`[store] Corrupted DB backed up to ${backupPath}`, err);
      } catch {
        // ignore backup error
      }
    }
  }

  cachedDb = buildSeedDatabase();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: WayVoiceDatabase): void {
  ensureDir();
  cachedDb = db;
  const tmpFile = `${DB_FILE}.${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export function mutateDb<T>(mutator: (db: WayVoiceDatabase) => T): T {
  const db = getDb();
  const result = mutator(db);
  saveDb(db);
  return result;
}

export function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

export function computeAnalytics(db: WayVoiceDatabase): AnalyticsSnapshot {
  const paidOrders = db.orders.filter((o) => o.status === "paid");
  const refundedOrders = db.orders.filter((o) => o.status === "refunded");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.amount_inr, 0);
  const allFinalOrders = paidOrders.length + refundedOrders.length;

  const ratings = db.interactions.filter((i) => i.rating !== null);
  const upRatings = ratings.filter((i) => i.rating === "up").length;
  const thumbsUpPct = ratings.length > 0 ? Math.round((upRatings / ratings.length) * 100) : 0;

  const qaInteractions = db.interactions.filter((i) => i.type === "qa");
  const latencies = qaInteractions.map((i) => i.latency_ms).sort((a, b) => a - b);
  const percentile = (arr: number[], p: number) => {
    if (arr.length === 0) return 0;
    const idx = Math.min(arr.length - 1, Math.floor((p / 100) * arr.length));
    return arr[idx];
  };

  const openReports = db.reports.filter((r) => r.status === "open" || r.status === "reviewed").length;
  const wrongFactRate =
    qaInteractions.length > 0
      ? Number(((db.reports.length / qaInteractions.length) * 100).toFixed(1))
      : 0;

  const revenueMap = new Map<PassProductCode, { orders: number; revenue_inr: number }>();
  revenueMap.set("DAY", { orders: 0, revenue_inr: 0 });
  revenueMap.set("TRIP7", { orders: 0, revenue_inr: 0 });
  for (const o of paidOrders) {
    const entry = revenueMap.get(o.product_code) ?? { orders: 0, revenue_inr: 0 };
    entry.orders += 1;
    entry.revenue_inr += o.amount_inr;
    revenueMap.set(o.product_code, entry);
  }

  const cityBreakdown = db.cities.map((c) => {
    const cityLandmarks = db.landmarks.filter((l) => l.city_slug === c.slug);
    const cityInteractions = db.interactions.filter((i) => i.city_slug === c.slug).length;
    return {
      city: c.name,
      landmarks: cityLandmarks.length,
      published: cityLandmarks.filter((l) => l.status === "published").length,
      interactions: cityInteractions,
    };
  });

  const nonStaffUsers = db.users.filter((u) => u.role !== "admin" && u.role !== "editor").length;
  const usersWithOrders = new Set(paidOrders.map((o) => o.user_id)).size;
  const usersActivated = new Set(db.interactions.map((i) => i.user_id)).size;
  const activePassesCount = db.passes.filter((p) => p.status !== "unused").length;

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  const toDayKey = (d: Date) => d.toISOString().slice(0, 10);
  const todayKey = toDayKey(now);

  const dailyVisitsRaw = db.daily_visits ?? [];
  const visitByDate = new Map(dailyVisitsRaw.map((v) => [v.date, v]));
  const totalPageViews = dailyVisitsRaw.reduce((sum, v) => sum + (v.views || 0), 0);
  const todayPageViews = visitByDate.get(todayKey)?.views ?? 0;

  const dailyVisits = Array.from({ length: 7 }, (_, offset) => {
    const d = new Date(now);
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - (6 - offset));
    const dateKey = toDayKey(d);
    const rec = visitByDate.get(dateKey);
    return {
      date: dateKey,
      day: offset === 6 ? "Today" : dayNames[d.getUTCDay()],
      views: rec?.views ?? 0,
      unique_visitors: rec?.unique_visitors ?? 0,
    };
  });
  const uniqueVisitors7d = dailyVisits.reduce((sum, d) => sum + d.unique_visitors, 0);

  const pageTotals = new Map<string, number>();
  for (const rec of dailyVisitsRaw) {
    for (const [p, count] of Object.entries(rec.paths ?? {})) {
      pageTotals.set(p, (pageTotals.get(p) ?? 0) + (count || 0));
    }
  }
  const topPages = [...pageTotals.entries()]
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  const dailyActivity = Array.from({ length: 7 }, (_, offset) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - offset));
    const nextD = new Date(d);
    nextD.setDate(nextD.getDate() + 1);
    const dayItems = db.interactions.filter((i) => {
      const t = new Date(i.created_at).getTime();
      return t >= d.getTime() && t < nextD.getTime();
    });
    return {
      day: offset === 6 ? "Today" : dayNames[d.getDay()],
      qa: dayItems.filter((i) => i.type === "qa").length,
      narrations: dayItems.filter((i) => i.type === "narration").length,
      translations: dayItems.filter((i) => i.type === "translate").length,
      scans: dayItems.filter((i) => i.type === "scan").length,
    };
  });

  return {
    total_users: db.users.length,
    total_page_views: totalPageViews,
    today_page_views: todayPageViews,
    unique_visitors_7d: uniqueVisitors7d,
    total_interactions: db.interactions.length,
    total_ratings: ratings.length,
    guests_activated_pct:
      db.users.length > 0 && usersActivated > 0
        ? Math.min(100, Math.round((usersActivated / db.users.length) * 100))
        : 0,
    free_to_paid_pct:
      nonStaffUsers > 0 && usersWithOrders > 0
        ? Math.min(100, Math.round((usersWithOrders / nonStaffUsers) * 100))
        : 0,
    questions_per_pass_day:
      activePassesCount > 0 ? Number((qaInteractions.length / activePassesCount).toFixed(1)) : 0,
    thumbs_up_pct: thumbsUpPct,
    wrong_fact_rate_pct: wrongFactRate,
    open_reports: openReports,
    latency_p50_ms: percentile(latencies, 50),
    latency_p95_ms: percentile(latencies, 95),
    total_revenue_inr: totalRevenue,
    refund_rate_pct:
      allFinalOrders > 0 ? Number(((refundedOrders.length / allFinalOrders) * 100).toFixed(1)) : 0,
    daily_visits: dailyVisits,
    top_pages: topPages,
    daily_activity: dailyActivity,
    city_breakdown: cityBreakdown,
    revenue_breakdown: [
      { product: "DAY", ...(revenueMap.get("DAY") ?? { orders: 0, revenue_inr: 0 }) },
      { product: "TRIP7", ...(revenueMap.get("TRIP7") ?? { orders: 0, revenue_inr: 0 }) },
    ],
  };
}
