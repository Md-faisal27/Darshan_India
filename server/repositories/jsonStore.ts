import { findNearbyLandmarks as geoFindNearby } from "@/lib/geo";
import { activatePass, createPassesForOrder, refreshPassExpiry, todayIsoDate } from "@/lib/passes";
import { computeAnalytics, getDb, makeId, mutateDb } from "@/lib/store";
import type { DataRepository } from "./types";

export const jsonRepository: DataRepository = {
  backend: "json",

  async findUserById(id) {
    return getDb().users.find((u) => u.id === id) ?? null;
  },

  async findUserByEmail(email) {
    const target = email.toLowerCase();
    return getDb().users.find((u) => u.email?.toLowerCase() === target) ?? null;
  },

  async createUser(user) {
    return mutateDb((draft) => {
      draft.users.push(user);
      return user;
    });
  },

  async updateUserPreferences(userId, p) {
    return mutateDb((draft) => {
      const target = draft.users.find((u) => u.id === userId);
      if (!target) return null;
      if (p.ui_language !== undefined) target.preferences.ui_language = p.ui_language;
      if (p.theme !== undefined) target.preferences.theme = p.theme;
      if (p.speech_rate !== undefined) target.preferences.speech_rate = p.speech_rate;
      if (p.quiet_mode !== undefined) target.preferences.quiet_mode = p.quiet_mode;
      if (p.hands_free !== undefined) target.preferences.hands_free = p.hands_free;
      if (p.radius_m !== undefined) target.preferences.radius_m = p.radius_m;
      if (p.interests !== undefined) target.preferences.interests = p.interests;
      if (p.dpdp_consent === true && !target.preferences.dpdp_consent_at) {
        target.preferences.dpdp_consent_at = new Date().toISOString();
      }
      if (p.onboarding_completed !== undefined) {
        target.preferences.onboarding_completed = p.onboarding_completed;
      }
      if (p.demo_location !== undefined) target.preferences.demo_location = p.demo_location;
      return target;
    });
  },

  async bumpTokenVersion(userId) {
    mutateDb((draft) => {
      const target = draft.users.find((u) => u.id === userId);
      if (target) target.token_version = (target.token_version ?? 0) + 1;
    });
  },

  async incrementUserQuota(userId, { usedFreeQuota, isStaff }) {
    return mutateDb((draft) => {
      const u = draft.users.find((x) => x.id === userId);
      if (!u) return null;
      if (usedFreeQuota) {
        u.guest_questions_used += 1;
      } else if (!isStaff) {
        const today = todayIsoDate();
        if (u.daily_questions_date !== today) {
          u.daily_questions_date = today;
          u.daily_questions_used = 1;
        } else {
          u.daily_questions_used += 1;
        }
      }
      return u;
    });
  },

  async incrementUserNarrationPreview(userId) {
    mutateDb((draft) => {
      const u = draft.users.find((x) => x.id === userId);
      if (u) u.guest_narrations_previewed += 1;
    });
  },

  async exportUserData(userId) {
    const db = getDb();
    const interactions = db.interactions.filter((i) => i.user_id === userId);
    const interactionIds = new Set(interactions.map((i) => i.id));
    return {
      sessions: db.sessions.filter((s) => s.user_id === userId),
      interactions,
      menu_scans: db.menu_scans.filter((m) => interactionIds.has(m.interaction_id)),
      passes: db.passes.filter((p) => p.user_id === userId),
      orders: db.orders.filter((o) => o.user_id === userId),
      saved_items: db.saved_items.filter((s) => s.user_id === userId),
      reports: db.reports.filter(
        (r) => r.user_id === userId || interactionIds.has(r.interaction_id)
      ),
    };
  },

  async deleteUserData(user, scope) {
    return mutateDb((draft) => {
      const userInteractionIds = new Set(
        draft.interactions.filter((i) => i.user_id === user.id).map((i) => i.id)
      );

      const beforeScans = draft.menu_scans.length;
      draft.menu_scans = draft.menu_scans.filter((m) => !userInteractionIds.has(m.interaction_id));
      const menuScansDeleted = beforeScans - draft.menu_scans.length;

      draft.interactions = draft.interactions.filter((i) => i.user_id !== user.id);

      const beforeSessions = draft.sessions.length;
      draft.sessions = draft.sessions.filter((s) => s.user_id !== user.id);
      const sessionsDeleted = beforeSessions - draft.sessions.length;

      let savedDeleted = 0;
      let passesDeleted = 0;
      let ordersDeleted = 0;
      let reportsDeleted = 0;
      let otpDeleted = 0;
      let userDeleted = false;

      if (scope === "all" || scope === "account") {
        const beforeSaved = draft.saved_items.length;
        draft.saved_items = draft.saved_items.filter((s) => s.user_id !== user.id);
        savedDeleted = beforeSaved - draft.saved_items.length;

        const beforeReports = draft.reports.length;
        draft.reports = draft.reports.filter(
          (r) => r.user_id !== user.id && !userInteractionIds.has(r.interaction_id)
        );
        reportsDeleted = beforeReports - draft.reports.length;
      }

      if (scope === "account") {
        const beforePasses = draft.passes.length;
        draft.passes = draft.passes.filter((p) => p.user_id !== user.id);
        passesDeleted = beforePasses - draft.passes.length;

        const beforeOrders = draft.orders.length;
        draft.orders = draft.orders.filter((o) => o.user_id !== user.id);
        ordersDeleted = beforeOrders - draft.orders.length;

        if (user.phone && Array.isArray(draft.otp_challenges)) {
          const beforeOtp = draft.otp_challenges.length;
          draft.otp_challenges = draft.otp_challenges.filter((c) => c.phone !== user.phone);
          otpDeleted = beforeOtp - draft.otp_challenges.length;
        }

        const beforeUsers = draft.users.length;
        draft.users = draft.users.filter((u) => u.id !== user.id);
        userDeleted = draft.users.length < beforeUsers;
      }

      return {
        user_deleted: userDeleted,
        interactions_deleted: userInteractionIds.size,
        menu_scans_deleted: menuScansDeleted,
        sessions_deleted: sessionsDeleted,
        saved_deleted: savedDeleted,
        passes_deleted: passesDeleted,
        orders_deleted: ordersDeleted,
        reports_deleted: reportsDeleted,
        otp_challenges_deleted: otpDeleted,
      };
    });
  },

  async ensureActiveSession(userId, cityId) {
    return mutateDb((db) => {
      const existing = db.sessions.find((s) => s.user_id === userId && !s.ended_at);
      if (existing) {
        if (cityId && existing.city_id !== cityId) existing.city_id = cityId;
        return existing.id;
      }
      const id = makeId("sess");
      db.sessions.push({
        id,
        user_id: userId,
        city_id: cityId,
        started_at: new Date().toISOString(),
        ended_at: null,
      });
      return id;
    });
  },

  async listLiveCitiesWithCounts() {
    const db = getDb();
    return db.cities
      .filter((c) => c.is_live)
      .map((c) => ({
        ...c,
        landmark_count: db.landmarks.filter(
          (l) => l.city_slug === c.slug && l.status === "published"
        ).length,
      }));
  },

  async listAllCitiesWithCounts() {
    const db = getDb();
    return db.cities.map((c) => {
      const cityLandmarks = db.landmarks.filter((l) => l.city_slug === c.slug);
      return {
        ...c,
        landmark_count: cityLandmarks.filter((l) => l.status === "published").length,
        total_landmarks: cityLandmarks.length,
      };
    });
  },

  async findLiveCityBySlug(slug) {
    return getDb().cities.find((c) => c.slug === slug && c.is_live) ?? null;
  },

  async findCityBySlug(slug) {
    return getDb().cities.find((c) => c.slug === slug) ?? null;
  },

  async createCity(city) {
    return mutateDb((draft) => {
      draft.cities.push(city);
      return city;
    });
  },

  async updateCity(slug, patch) {
    return mutateDb((draft) => {
      const target = draft.cities.find((c) => c.slug === slug);
      if (!target) return null;
      if (patch.name !== undefined) target.name = patch.name;
      if (patch.name_hi !== undefined) target.name_hi = patch.name_hi;
      if (patch.state !== undefined) target.state = patch.state;
      if (patch.country !== undefined) target.country = patch.country;
      if (patch.tagline !== undefined) target.tagline = patch.tagline;
      if (patch.tagline_hi !== undefined) target.tagline_hi = patch.tagline_hi;
      if (patch.description !== undefined) target.description = patch.description;
      if (patch.description_hi !== undefined) target.description_hi = patch.description_hi;
      if (patch.is_live !== undefined) target.is_live = patch.is_live;
      if (patch.center !== undefined) target.center = patch.center;
      if (patch.map_bounds !== undefined) target.map_bounds = patch.map_bounds;
      if (patch.hero_gradient !== undefined) target.hero_gradient = patch.hero_gradient;
      if (patch.accent_hex !== undefined) target.accent_hex = patch.accent_hex;
      return target;
    });
  },

  async deleteCity(slug) {
    return mutateDb((draft) => {
      const idx = draft.cities.findIndex((c) => c.slug === slug);
      if (idx === -1) return "not_found" as const;
      if (draft.landmarks.some((l) => l.city_slug === slug)) {
        return "has_landmarks" as const;
      }
      draft.cities.splice(idx, 1);
      return "deleted" as const;
    });
  },

  async listPassProducts() {
    return getDb().pass_products;
  },

  async findPassProductByCode(code) {
    return getDb().pass_products.find((p) => p.code === code) ?? null;
  },

  async listLandmarks(filter) {
    let list = getDb().landmarks;
    if (filter?.citySlug) list = list.filter((l) => l.city_slug === filter.citySlug);
    if (filter?.status) list = list.filter((l) => l.status === filter.status);
    return list;
  },

  async findLandmarkById(id) {
    return getDb().landmarks.find((l) => l.id === id) ?? null;
  },

  async findNearbyLandmarks(lat, lng, options) {
    return geoFindNearby(getDb().landmarks, lat, lng, options);
  },

  async createLandmark(landmark) {
    return mutateDb((draft) => {
      draft.landmarks.unshift(landmark);
      return landmark;
    });
  },

  async updateLandmark(id, p, reviewerName) {
    const now = new Date().toISOString();
    return mutateDb((draft) => {
      const lm = draft.landmarks.find((l) => l.id === id);
      if (!lm) return null;
      if (p.name !== undefined) lm.name = p.name;
      if (p.name_hi !== undefined) lm.name_hi = p.name_hi;
      if (p.lat !== undefined) lm.lat = p.lat;
      if (p.lng !== undefined) lm.lng = p.lng;
      if (p.radius_m !== undefined) lm.radius_m = p.radius_m;
      if (p.status !== undefined) lm.status = p.status;
      if (p.visiting_hours !== undefined) lm.visiting_hours = p.visiting_hours;
      if (p.entry_note !== undefined) lm.entry_note = p.entry_note;
      if (p.en_script !== undefined) {
        lm.content.en.audio_script = p.en_script;
        lm.content.en.duration_seconds = Math.max(
          20,
          Math.min(45, Math.round(p.en_script.split(/\s+/).length / 2.4))
        );
        lm.content.en.updated_at = now;
      }
      if (p.en_facts !== undefined) {
        lm.content.en.fact_sheet = p.en_facts;
        lm.content.en.updated_at = now;
      }
      if (p.hi_script !== undefined) {
        lm.content.hi.audio_script = p.hi_script;
        lm.content.hi.updated_at = now;
      }
      if (p.hi_facts !== undefined) {
        lm.content.hi.fact_sheet = p.hi_facts;
        lm.content.hi.updated_at = now;
      }
      if (p.status === "published" || p.status === "reviewed") {
        lm.content.en.reviewed_by = reviewerName;
        lm.content.en.reviewed_at = now;
        lm.content.hi.reviewed_by = reviewerName;
        lm.content.hi.reviewed_at = now;
      }
      return lm;
    });
  },

  async deleteLandmark(id) {
    return mutateDb((draft) => {
      const before = draft.landmarks.length;
      draft.landmarks = draft.landmarks.filter((l) => l.id !== id);
      return draft.landmarks.length < before;
    });
  },

  async createInteraction(record) {
    mutateDb((draft) => {
      draft.interactions.unshift(record);
    });
  },

  async findInteractionById(id) {
    return getDb().interactions.find((i) => i.id === id) ?? null;
  },

  async countUserInteractionsByType(userId, type) {
    return getDb().interactions.filter((i) => i.user_id === userId && i.type === type).length;
  },

  async rateInteraction(id, rating) {
    return mutateDb((draft) => {
      const target = draft.interactions.find((i) => i.id === id);
      if (!target) return null;
      target.rating = rating;
      return target;
    });
  },

  async createMenuScan(record) {
    mutateDb((draft) => {
      draft.menu_scans.unshift(record);
    });
  },

  async createReport(record) {
    return mutateDb((draft) => {
      draft.reports.unshift(record);
      return record;
    });
  },

  async listReports() {
    return [...getDb().reports].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  },

  async updateReport(id, patch, resolverName) {
    return mutateDb((draft) => {
      const target = draft.reports.find((r) => r.id === id);
      if (!target) return null;
      target.status = patch.status;
      if (patch.resolution_note !== undefined) {
        target.resolution_note = patch.resolution_note;
      }
      if (patch.status === "resolved" || patch.status === "dismissed") {
        target.resolved_by = resolverName;
        target.resolved_at = new Date().toISOString();
      }
      return target;
    });
  },

  async listUserOrders(userId) {
    return getDb()
      .orders.filter((o) => o.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async listAdminOrdersEnriched() {
    const db = getDb();
    return [...db.orders]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((o) => {
        const owner = db.users.find((u) => u.id === o.user_id);
        return {
          ...o,
          customer_name: owner?.display_name ?? "Traveler",
          customer_contact: owner?.email ?? owner?.phone ?? "Guest",
          passes_count: db.passes.filter((p) => p.order_id === o.id).length,
        };
      });
  },

  async createOrder(order) {
    return mutateDb((draft) => {
      draft.orders.unshift(order);
      return order;
    });
  },

  async markOrderFailed(razorpayOrderId, paymentId) {
    mutateDb((draft) => {
      const order = draft.orders.find((o) => o.razorpay_order_id === razorpayOrderId);
      if (order && order.status === "created") {
        order.status = "failed";
        order.razorpay_payment_id = paymentId;
      }
    });
  },

  async captureOrderAndIssuePasses(razorpayOrderId, paymentId) {
    return mutateDb((draft) => {
      const order = draft.orders.find((o) => o.razorpay_order_id === razorpayOrderId);
      if (!order) return { state: "order_not_found" as const };
      if (order.status === "paid") {
        return {
          state: "ok" as const,
          order,
          passes: draft.passes.filter((p) => p.order_id === order.id),
          alreadyProcessed: true,
        };
      }
      const product = draft.pass_products.find((p) => p.id === order.product_id);
      if (!product) return { state: "product_not_found" as const };

      order.status = "paid";
      order.razorpay_payment_id = paymentId;
      order.paid_at = new Date().toISOString();

      const user = draft.users.find((u) => u.id === order.user_id);
      if (user && user.role === "guest") user.role = "traveler";

      const createdPasses = createPassesForOrder(order, product, {
        activateFirst: true,
        idFactory: () => makeId("pass"),
      });
      draft.passes.unshift(...createdPasses);
      return { state: "ok" as const, order, passes: createdPasses, alreadyProcessed: false };
    });
  },

  async refundOrderAndExpirePasses(orderId) {
    return mutateDb((draft) => {
      const target = draft.orders.find((o) => o.id === orderId);
      if (!target) return { state: "not_found" as const };
      if (target.status === "refunded") return { state: "already_refunded" as const };
      target.status = "refunded";
      target.refunded_at = new Date().toISOString();
      for (const p of draft.passes) {
        if (p.order_id === target.id && p.status !== "expired") {
          p.status = "expired";
          p.expires_at = new Date().toISOString();
        }
      }
      return { state: "ok" as const, order: target };
    });
  },

  async listUserPasses(userId) {
    return getDb()
      .passes.filter((p) => p.user_id === userId)
      .map((p) => refreshPassExpiry(p))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async activateUserPass(userId, passId) {
    return mutateDb((draft) => {
      const idx = draft.passes.findIndex((p) => p.id === passId && p.user_id === userId);
      if (idx === -1) return { status: "NOT_FOUND" as const };
      const current = draft.passes[idx];
      if (current.status !== "unused") {
        return { status: "ALREADY_USED" as const, pass: current };
      }
      const product = draft.pass_products.find((p) => p.id === current.product_id);
      const updated = activatePass(current, product?.duration_hours ?? 24);
      draft.passes[idx] = updated;
      return { status: "ACTIVATED" as const, pass: updated };
    });
  },

  async recordVisit({ date, path, isNewVisitorToday }) {
    mutateDb((draft) => {
      if (!draft.daily_visits) draft.daily_visits = [];
      let bucket = draft.daily_visits.find((v) => v.date === date);
      if (!bucket) {
        bucket = { date, views: 0, unique_visitors: 0, paths: {} };
        draft.daily_visits.push(bucket);
        // Keep last 90 days in local JSON store
        if (draft.daily_visits.length > 90) {
          draft.daily_visits.sort((a, b) => a.date.localeCompare(b.date));
          draft.daily_visits = draft.daily_visits.slice(-90);
        }
      }
      bucket.views += 1;
      if (isNewVisitorToday) bucket.unique_visitors += 1;
      bucket.paths[path] = (bucket.paths[path] ?? 0) + 1;
    });
  },

  async getAnalyticsSnapshot() {
    return computeAnalytics(getDb());
  },
};
