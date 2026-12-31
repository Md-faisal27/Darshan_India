import { activatePass, createPassesForOrder, refreshPassExpiry, todayIsoDate } from "@/lib/passes";
import { makeId } from "@/lib/store";
import type {
  AnalyticsSnapshot,
  Landmark,
  MenuScanRecord,
  NearbyLandmark,
  PassProductCode,
  UserRecord,
} from "@/types/domain";
import {
  CityModel,
  DailyVisitModel,
  InteractionModel,
  LandmarkModel,
  MenuScanModel,
  OrderModel,
  PassModel,
  PassProductModel,
  ReportModel,
  SavedItemModel,
  SessionModel,
  UserModel,
  type LandmarkDoc,
} from "../models";
import type { DataRepository, EnrichedOrder } from "./types";

function stripLandmarkDoc(doc: LandmarkDoc & { _id?: unknown }): Landmark {
  const { location: _loc, _id: _mongoId, ...rest } = doc as LandmarkDoc & {
    _id?: unknown;
    location?: unknown;
  };
  void _loc;
  void _mongoId;
  return rest;
}

function stripMongoId<T extends object>(doc: T & { _id?: unknown; __v?: unknown }): T {
  const { _id: _ignored, __v: _ignoredV, ...rest } = doc;
  void _ignored;
  void _ignoredV;
  return rest as T;
}

export const mongoRepository: DataRepository = {
  backend: "mongodb",

  async findUserById(id) {
    const doc = await UserModel.findOne({ id }).lean<UserRecord & { _id?: unknown }>();
    return doc ? stripMongoId(doc) : null;
  },

  async findUserByEmail(email) {
    const doc = await UserModel.findOne({ email: email.toLowerCase() }).lean<
      UserRecord & { _id?: unknown }
    >();
    return doc ? stripMongoId(doc) : null;
  },

  async createUser(user) {
    await UserModel.create(user);
    return user;
  },

  async updateUserPreferences(userId, p) {
    const set: Record<string, unknown> = {};
    if (p.ui_language !== undefined) set["preferences.ui_language"] = p.ui_language;
    if (p.theme !== undefined) set["preferences.theme"] = p.theme;
    if (p.speech_rate !== undefined) set["preferences.speech_rate"] = p.speech_rate;
    if (p.quiet_mode !== undefined) set["preferences.quiet_mode"] = p.quiet_mode;
    if (p.hands_free !== undefined) set["preferences.hands_free"] = p.hands_free;
    if (p.radius_m !== undefined) set["preferences.radius_m"] = p.radius_m;
    if (p.interests !== undefined) set["preferences.interests"] = p.interests;
    if (p.onboarding_completed !== undefined) {
      set["preferences.onboarding_completed"] = p.onboarding_completed;
    }
    if (p.demo_location !== undefined) set["preferences.demo_location"] = p.demo_location;

    if (p.dpdp_consent === true) {
      await UserModel.updateOne(
        { id: userId, "preferences.dpdp_consent_at": null },
        { $set: { "preferences.dpdp_consent_at": new Date().toISOString() } }
      );
    }

    const updated =
      Object.keys(set).length > 0
        ? await UserModel.findOneAndUpdate(
            { id: userId },
            { $set: set },
            { new: true }
          ).lean<UserRecord & { _id?: unknown }>()
        : await UserModel.findOne({ id: userId }).lean<UserRecord & { _id?: unknown }>();
    return updated ? stripMongoId(updated) : null;
  },

  async bumpTokenVersion(userId) {
    await UserModel.updateOne({ id: userId }, { $inc: { token_version: 1 } });
  },

  async incrementUserQuota(userId, { usedFreeQuota, isStaff }) {
    if (usedFreeQuota) {
      const updated = await UserModel.findOneAndUpdate(
        { id: userId },
        { $inc: { guest_questions_used: 1 } },
        { new: true }
      ).lean<UserRecord & { _id?: unknown }>();
      return updated ? stripMongoId(updated) : null;
    }
    if (!isStaff) {
      const today = todayIsoDate();
      const user = await UserModel.findOne({ id: userId }).lean<UserRecord>();
      if (!user) return null;
      const update =
        user.daily_questions_date !== today
          ? { $set: { daily_questions_date: today, daily_questions_used: 1 } }
          : { $inc: { daily_questions_used: 1 } };
      const updated = await UserModel.findOneAndUpdate({ id: userId }, update, {
        new: true,
      }).lean<UserRecord & { _id?: unknown }>();
      return updated ? stripMongoId(updated) : null;
    }
    return this.findUserById(userId);
  },

  async incrementUserNarrationPreview(userId) {
    await UserModel.updateOne({ id: userId }, { $inc: { guest_narrations_previewed: 1 } });
  },

  async exportUserData(userId) {
    const interactionsRaw = await InteractionModel.find({ user_id: userId })
      .sort({ created_at: -1 })
      .lean();
    const interactionIds = interactionsRaw.map((i) => i.id);
    const [sessions, menu_scans, passes, orders, saved_items, reports] = await Promise.all([
      SessionModel.find({ user_id: userId }).lean(),
      interactionIds.length
        ? MenuScanModel.find({ interaction_id: { $in: interactionIds } }).lean<MenuScanRecord[]>()
        : Promise.resolve<MenuScanRecord[]>([]),
      PassModel.find({ user_id: userId }).lean(),
      OrderModel.find({ user_id: userId }).lean(),
      SavedItemModel.find({ user_id: userId }).lean(),
      ReportModel.find({
        $or: [
          { user_id: userId },
          ...(interactionIds.length ? [{ interaction_id: { $in: interactionIds } }] : []),
        ],
      }).lean(),
    ]);
    return {
      sessions: sessions.map(stripMongoId),
      interactions: interactionsRaw.map(stripMongoId),
      menu_scans: menu_scans.map(stripMongoId),
      passes: passes.map(stripMongoId),
      orders: orders.map(stripMongoId),
      saved_items: saved_items.map(stripMongoId),
      reports: reports.map(stripMongoId),
    };
  },

  async deleteUserData(user, scope) {
    const interactionDocs = await InteractionModel.find(
      { user_id: user.id },
      { id: 1, _id: 0 }
    ).lean();
    const interactionIds = interactionDocs.map((d) => d.id);

    const [scanDel, intDel, sessDel] = await Promise.all([
      interactionIds.length
        ? MenuScanModel.deleteMany({ interaction_id: { $in: interactionIds } })
        : Promise.resolve({ deletedCount: 0 }),
      InteractionModel.deleteMany({ user_id: user.id }),
      SessionModel.deleteMany({ user_id: user.id }),
    ]);

    let savedDeleted = 0;
    let reportsDeleted = 0;
    let passesDeleted = 0;
    let ordersDeleted = 0;
    let userDeleted = false;

    if (scope === "all" || scope === "account") {
      const [savDel, repDel] = await Promise.all([
        SavedItemModel.deleteMany({ user_id: user.id }),
        ReportModel.deleteMany({
          $or: [
            { user_id: user.id },
            ...(interactionIds.length ? [{ interaction_id: { $in: interactionIds } }] : []),
          ],
        }),
      ]);
      savedDeleted = savDel.deletedCount ?? 0;
      reportsDeleted = repDel.deletedCount ?? 0;
    }

    if (scope === "account") {
      const [pDel, oDel, uDel] = await Promise.all([
        PassModel.deleteMany({ user_id: user.id }),
        OrderModel.deleteMany({ user_id: user.id }),
        UserModel.deleteOne({ id: user.id }),
      ]);
      passesDeleted = pDel.deletedCount ?? 0;
      ordersDeleted = oDel.deletedCount ?? 0;
      userDeleted = (uDel.deletedCount ?? 0) > 0;
    }

    return {
      user_deleted: userDeleted,
      interactions_deleted: intDel.deletedCount ?? 0,
      menu_scans_deleted: scanDel.deletedCount ?? 0,
      sessions_deleted: sessDel.deletedCount ?? 0,
      saved_deleted: savedDeleted,
      passes_deleted: passesDeleted,
      orders_deleted: ordersDeleted,
      reports_deleted: reportsDeleted,
      otp_challenges_deleted: 0,
    };
  },

  async ensureActiveSession(userId, cityId) {
    const existing = await SessionModel.findOne({ user_id: userId, ended_at: null });
    if (existing) {
      if (cityId && existing.city_id !== cityId) {
        existing.city_id = cityId;
        await existing.save();
      }
      return existing.id;
    }
    const id = makeId("sess");
    await SessionModel.create({
      id,
      user_id: userId,
      city_id: cityId,
      started_at: new Date().toISOString(),
      ended_at: null,
    });
    return id;
  },

  async listLiveCitiesWithCounts() {
    const [cities, counts] = await Promise.all([
      CityModel.find({ is_live: true }).lean(),
      LandmarkModel.aggregate<{ _id: string; count: number }>([
        { $match: { status: "published" } },
        { $group: { _id: "$city_slug", count: { $sum: 1 } } },
      ]),
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    return cities.map((c) => ({
      ...stripMongoId(c),
      landmark_count: countMap.get(c.slug) ?? 0,
    }));
  },

  async listAllCitiesWithCounts() {
    const [cities, counts] = await Promise.all([
      CityModel.find().lean(),
      LandmarkModel.aggregate<{ _id: string; total: number; published: number }>([
        {
          $group: {
            _id: "$city_slug",
            total: { $sum: 1 },
            published: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } },
          },
        },
      ]),
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c]));
    return cities.map((c) => {
      const entry = countMap.get(c.slug);
      return {
        ...stripMongoId(c),
        landmark_count: entry?.published ?? 0,
        total_landmarks: entry?.total ?? 0,
      };
    });
  },

  async findLiveCityBySlug(slug) {
    const doc = await CityModel.findOne({ slug, is_live: true }).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async findCityBySlug(slug) {
    const doc = await CityModel.findOne({ slug }).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async createCity(city) {
    await CityModel.create(city);
    return city;
  },

  async updateCity(slug, patch) {
    const doc = await CityModel.findOneAndUpdate(
      { slug },
      { $set: patch },
      { new: true }
    ).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async deleteCity(slug) {
    const exists = await CityModel.exists({ slug });
    if (!exists) return "not_found";
    const hasLandmarks = await LandmarkModel.exists({ city_slug: slug });
    if (hasLandmarks) return "has_landmarks";
    await CityModel.deleteOne({ slug });
    return "deleted";
  },

  async listPassProducts() {
    const docs = await PassProductModel.find().lean();
    return docs.map(stripMongoId);
  },

  async findPassProductByCode(code) {
    const doc = await PassProductModel.findOne({ code }).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async listLandmarks(filter) {
    const query: Record<string, unknown> = {};
    if (filter?.citySlug) query.city_slug = filter.citySlug;
    if (filter?.status) query.status = filter.status;
    const docs = await LandmarkModel.find(query).lean<Array<LandmarkDoc & { _id?: unknown }>>();
    return docs.map(stripLandmarkDoc);
  },

  async findLandmarkById(id) {
    const doc = await LandmarkModel.findOne({ id }).lean<LandmarkDoc & { _id?: unknown }>();
    return doc ? stripLandmarkDoc(doc) : null;
  },

  async findNearbyLandmarks(lat, lng, options) {
    const maxDist = options?.maxSearchDistanceM ?? 15_000;
    const interests = options?.interests ?? [];
    const limit = options?.limit ?? 15;

    const docs = await LandmarkModel.aggregate<LandmarkDoc & { distance_m_raw: number }>([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lng, lat] },
          distanceField: "distance_m_raw",
          maxDistance: maxDist,
          query: { status: "published" },
          spherical: true,
        },
      },
      { $limit: Math.max(limit * 3, 30) },
    ]);

    const ranked: NearbyLandmark[] = docs.map((doc) => {
      const distance = Math.round(doc.distance_m_raw);
      const effectiveRadius = options?.radiusOverrideM ?? doc.radius_m;
      const withinRadius = distance <= effectiveRadius;
      const interestOverlap =
        interests.length > 0 ? doc.tags.filter((tag) => interests.includes(tag)).length : 0;
      const score = (withinRadius ? 0 : 1000) + distance - interestOverlap * 25;
      return {
        ...stripLandmarkDoc(doc),
        distance_m: distance,
        within_radius: withinRadius,
        score,
      };
    });

    return ranked.sort((a, b) => a.score - b.score).slice(0, limit);
  },

  async createLandmark(landmark) {
    await LandmarkModel.create({
      ...landmark,
      location: { type: "Point", coordinates: [landmark.lng, landmark.lat] },
    });
    return landmark;
  },

  async updateLandmark(id, p, reviewerName) {
    const existing = await LandmarkModel.findOne({ id });
    if (!existing) return null;
    const now = new Date().toISOString();
    if (p.name !== undefined) existing.name = p.name;
    if (p.name_hi !== undefined) existing.name_hi = p.name_hi;
    if (p.lat !== undefined) existing.lat = p.lat;
    if (p.lng !== undefined) existing.lng = p.lng;
    if (p.lat !== undefined || p.lng !== undefined) {
      existing.location = { type: "Point", coordinates: [existing.lng, existing.lat] };
    }
    if (p.radius_m !== undefined) existing.radius_m = p.radius_m;
    if (p.status !== undefined) existing.status = p.status;
    if (p.visiting_hours !== undefined) existing.visiting_hours = p.visiting_hours;
    if (p.entry_note !== undefined) existing.entry_note = p.entry_note;
    if (p.en_script !== undefined) {
      existing.content.en.audio_script = p.en_script;
      existing.content.en.duration_seconds = Math.max(
        20,
        Math.min(45, Math.round(p.en_script.split(/\s+/).length / 2.4))
      );
      existing.content.en.updated_at = now;
    }
    if (p.en_facts !== undefined) {
      existing.content.en.fact_sheet = p.en_facts;
      existing.content.en.updated_at = now;
    }
    if (p.hi_script !== undefined) {
      existing.content.hi.audio_script = p.hi_script;
      existing.content.hi.updated_at = now;
    }
    if (p.hi_facts !== undefined) {
      existing.content.hi.fact_sheet = p.hi_facts;
      existing.content.hi.updated_at = now;
    }
    if (p.status === "published" || p.status === "reviewed") {
      existing.content.en.reviewed_by = reviewerName;
      existing.content.en.reviewed_at = now;
      existing.content.hi.reviewed_by = reviewerName;
      existing.content.hi.reviewed_at = now;
    }
    existing.markModified("content");
    await existing.save();
    return stripLandmarkDoc(existing.toObject() as LandmarkDoc & { _id?: unknown });
  },

  async deleteLandmark(id) {
    const res = await LandmarkModel.deleteOne({ id });
    return (res.deletedCount ?? 0) > 0;
  },

  async createInteraction(record) {
    await InteractionModel.create(record);
  },

  async findInteractionById(id) {
    const doc = await InteractionModel.findOne({ id }).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async countUserInteractionsByType(userId, type) {
    return InteractionModel.countDocuments({ user_id: userId, type });
  },

  async rateInteraction(id, rating) {
    const doc = await InteractionModel.findOneAndUpdate(
      { id },
      { $set: { rating } },
      { new: true }
    ).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async createMenuScan(record) {
    await MenuScanModel.create(record);
  },

  async createReport(record) {
    await ReportModel.create(record);
    return record;
  },

  async listReports() {
    const docs = await ReportModel.find().sort({ created_at: -1 }).lean();
    return docs.map(stripMongoId);
  },

  async updateReport(id, patch, resolverName) {
    const set: Record<string, unknown> = { status: patch.status };
    if (patch.resolution_note !== undefined) set.resolution_note = patch.resolution_note;
    if (patch.status === "resolved" || patch.status === "dismissed") {
      set.resolved_by = resolverName;
      set.resolved_at = new Date().toISOString();
    }
    const doc = await ReportModel.findOneAndUpdate(
      { id },
      { $set: set },
      { new: true }
    ).lean();
    return doc ? stripMongoId(doc) : null;
  },

  async listUserOrders(userId) {
    const docs = await OrderModel.find({ user_id: userId }).sort({ created_at: -1 }).lean();
    return docs.map(stripMongoId);
  },

  async listAdminOrdersEnriched(): Promise<EnrichedOrder[]> {
    const [orders, passCounts] = await Promise.all([
      OrderModel.find().sort({ created_at: -1 }).lean(),
      PassModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$order_id", count: { $sum: 1 } } },
      ]),
    ]);
    const userIds = [...new Set(orders.map((o) => o.user_id))];
    const users = userIds.length
      ? await UserModel.find({ id: { $in: userIds } }, { id: 1, display_name: 1, email: 1, phone: 1, _id: 0 }).lean()
      : [];
    const userMap = new Map(users.map((u) => [u.id, u]));
    const passCountMap = new Map(passCounts.map((p) => [p._id, p.count]));

    return orders.map((o) => {
      const owner = userMap.get(o.user_id);
      return {
        ...stripMongoId(o),
        customer_name: owner?.display_name ?? "Traveler",
        customer_contact: owner?.email ?? owner?.phone ?? "Guest",
        passes_count: passCountMap.get(o.id) ?? 0,
      };
    });
  },

  async createOrder(order) {
    await OrderModel.create(order);
    return order;
  },

  async markOrderFailed(razorpayOrderId, paymentId) {
    await OrderModel.updateOne(
      { razorpay_order_id: razorpayOrderId, status: "created" },
      { $set: { status: "failed", razorpay_payment_id: paymentId } }
    );
  },

  async captureOrderAndIssuePasses(razorpayOrderId, paymentId) {
    const order = await OrderModel.findOne({ razorpay_order_id: razorpayOrderId });
    if (!order) return { state: "order_not_found" };
    if (order.status === "paid") {
      const existingPasses = await PassModel.find({ order_id: order.id }).lean();
      return {
        state: "ok",
        order: stripMongoId(order.toObject()),
        passes: existingPasses.map(stripMongoId),
        alreadyProcessed: true,
      };
    }

    const product = await PassProductModel.findOne({ id: order.product_id }).lean();
    if (!product) return { state: "product_not_found" };

    order.status = "paid";
    order.razorpay_payment_id = paymentId;
    order.paid_at = new Date().toISOString();
    await order.save();

    await UserModel.updateOne({ id: order.user_id, role: "guest" }, { $set: { role: "traveler" } });
    const createdPasses = createPassesForOrder(stripMongoId(order.toObject()), stripMongoId(product), {
      activateFirst: true,
      idFactory: () => makeId("pass"),
    });
    if (createdPasses.length > 0) {
      await PassModel.insertMany(createdPasses);
    }

    return {
      state: "ok",
      order: stripMongoId(order.toObject()),
      passes: createdPasses,
      alreadyProcessed: false,
    };
  },

  async refundOrderAndExpirePasses(orderId) {
    const target = await OrderModel.findOne({ id: orderId });
    if (!target) return { state: "not_found" };
    if (target.status === "refunded") return { state: "already_refunded" };
    const now = new Date().toISOString();
    target.status = "refunded";
    target.refunded_at = now;
    await target.save();
    await PassModel.updateMany(
      { order_id: target.id, status: { $ne: "expired" } },
      { $set: { status: "expired", expires_at: now } }
    );
    return { state: "ok", order: stripMongoId(target.toObject()) };
  },

  async listUserPasses(userId) {
    const docs = await PassModel.find({ user_id: userId }).sort({ created_at: -1 }).lean();
    const refreshed = [];
    for (const doc of docs) {
      const clean = stripMongoId(doc);
      const next = refreshPassExpiry(clean);
      if (next.status !== clean.status) {
        await PassModel.updateOne({ id: clean.id }, { $set: { status: next.status } });
      }
      refreshed.push(next);
    }
    return refreshed;
  },

  async activateUserPass(userId, passId) {
    const current = await PassModel.findOne({ id: passId, user_id: userId });
    if (!current) return { status: "NOT_FOUND" };
    if (current.status !== "unused") {
      return { status: "ALREADY_USED", pass: stripMongoId(current.toObject()) };
    }
    const product = await PassProductModel.findOne({ id: current.product_id }).lean();
    const updated = activatePass(stripMongoId(current.toObject()), product?.duration_hours ?? 24);
    await PassModel.updateOne({ id: passId }, { $set: updated });
    return { status: "ACTIVATED", pass: updated };
  },

  async recordVisit({ date, path, isNewVisitorToday }): Promise<void> {
    const safePath = path.replace(/\./g, "_");
    const inc: Record<string, number> = {
      views: 1,
      [`paths.${safePath}`]: 1,
    };
    if (isNewVisitorToday) {
      inc.unique_visitors = 1;
    }
    await DailyVisitModel.updateOne(
      { date },
      { $inc: inc, $setOnInsert: { date } },
      { upsert: true }
    );
  },

  async getAnalyticsSnapshot(): Promise<AnalyticsSnapshot> {
    const [
      totalUsers,
      nonStaffUsers,
      activePassesCount,
      openReports,
      totalReports,
      totalInteractions,
      orderAgg,
      interactionAgg,
      cities,
      landmarkCounts,
      cityInteractionCounts,
      dailyVisitDocs,
    ] = await Promise.all([
      UserModel.countDocuments(),
      UserModel.countDocuments({ role: { $nin: ["admin", "editor"] } }),
      PassModel.countDocuments({ status: { $ne: "unused" } }),
      ReportModel.countDocuments({ status: { $in: ["open", "reviewed"] } }),
      ReportModel.countDocuments(),
      InteractionModel.countDocuments(),
      OrderModel.aggregate<{
        paid: Array<{ total: number; count: number; users: string[] }>;
        refunded: Array<{ count: number }>;
        byProduct: Array<{ _id: PassProductCode; orders: number; revenue_inr: number }>;
      }>([
        {
          $facet: {
            paid: [
              { $match: { status: "paid" } },
              {
                $group: {
                  _id: null,
                  total: { $sum: "$amount_inr" },
                  count: { $sum: 1 },
                  users: { $addToSet: "$user_id" },
                },
              },
            ],
            refunded: [{ $match: { status: "refunded" } }, { $count: "count" }],
            byProduct: [
              { $match: { status: "paid" } },
              {
                $group: {
                  _id: "$product_code",
                  orders: { $sum: 1 },
                  revenue_inr: { $sum: "$amount_inr" },
                },
              },
            ],
          },
        },
      ]),
      InteractionModel.aggregate<{
        ratings: Array<{ total: number; up: number }>;
        qaLatencies: Array<{ latency_ms: number }>;
        activatedUsers: Array<{ users: string[] }>;
      }>([
        {
          $facet: {
            ratings: [
              { $match: { rating: { $in: ["up", "down"] } } },
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  up: { $sum: { $cond: [{ $eq: ["$rating", "up"] }, 1, 0] } },
                },
              },
            ],
            qaLatencies: [
              { $match: { type: "qa" } },
              { $sort: { latency_ms: 1 } },
              { $project: { _id: 0, latency_ms: 1 } },
            ],
            activatedUsers: [
              { $group: { _id: null, users: { $addToSet: "$user_id" } } },
            ],
          },
        },
      ]),
      CityModel.find().lean(),
      LandmarkModel.aggregate<{ _id: string; total: number; published: number }>([
        {
          $group: {
            _id: "$city_slug",
            total: { $sum: 1 },
            published: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } },
          },
        },
      ]),
      InteractionModel.aggregate<{ _id: string; count: number }>([
        { $match: { city_slug: { $ne: null } } },
        { $group: { _id: "$city_slug", count: { $sum: 1 } } },
      ]),
      DailyVisitModel.find().lean(),
    ]);

    const orderFacet = orderAgg[0] ?? { paid: [], refunded: [], byProduct: [] };
    const paidSummary = orderFacet.paid[0] ?? { total: 0, count: 0, users: [] };
    const refundedCount = orderFacet.refunded[0]?.count ?? 0;
    const allFinalOrders = paidSummary.count + refundedCount;

    const intFacet = interactionAgg[0] ?? { ratings: [], qaLatencies: [], activatedUsers: [] };
    const ratingSummary = intFacet.ratings[0] ?? { total: 0, up: 0 };
    const latencies = intFacet.qaLatencies.map((x) => x.latency_ms);
    const percentile = (arr: number[], p: number) => {
      if (arr.length === 0) return 0;
      return arr[Math.min(arr.length - 1, Math.floor((p / 100) * arr.length))];
    };
    const usersActivated = intFacet.activatedUsers[0]?.users.length ?? 0;

    const lmMap = new Map(landmarkCounts.map((c) => [c._id, c]));
    const ciMap = new Map(cityInteractionCounts.map((c) => [c._id, c.count]));
    const revMap = new Map(orderFacet.byProduct.map((p) => [p._id, p]));

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const toDayKey = (d: Date) => d.toISOString().slice(0, 10);
    const todayKey = toDayKey(now);

    const visitByDate = new Map(dailyVisitDocs.map((v) => [v.date, v]));
    const totalPageViews = dailyVisitDocs.reduce((sum, v) => sum + (v.views || 0), 0);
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
    for (const rec of dailyVisitDocs) {
      for (const [p, count] of Object.entries((rec.paths as Record<string, number>) ?? {})) {
        pageTotals.set(p, (pageTotals.get(p) ?? 0) + (count || 0));
      }
    }
    const topPages = [...pageTotals.entries()]
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    const startWindow = new Date(now);
    startWindow.setHours(0, 0, 0, 0);
    startWindow.setDate(startWindow.getDate() - 6);
    const recentInts = await InteractionModel.find(
      { created_at: { $gte: startWindow.toISOString() } },
      { type: 1, created_at: 1, _id: 0 }
    ).lean();

    const dailyActivity = Array.from({ length: 7 }, (_, offset) => {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - offset));
      const nextD = new Date(d);
      nextD.setDate(nextD.getDate() + 1);
      const dayItems = recentInts.filter((i) => {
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
      total_users: totalUsers,
      total_page_views: totalPageViews,
      today_page_views: todayPageViews,
      unique_visitors_7d: uniqueVisitors7d,
      total_interactions: totalInteractions,
      total_ratings: ratingSummary.total,
      guests_activated_pct:
        totalUsers > 0 && usersActivated > 0
          ? Math.min(100, Math.round((usersActivated / totalUsers) * 100))
          : 0,
      free_to_paid_pct:
        nonStaffUsers > 0 && paidSummary.users.length > 0
          ? Math.min(100, Math.round((paidSummary.users.length / nonStaffUsers) * 100))
          : 0,
      questions_per_pass_day:
        activePassesCount > 0 ? Number((latencies.length / activePassesCount).toFixed(1)) : 0,
      thumbs_up_pct:
        ratingSummary.total > 0 ? Math.round((ratingSummary.up / ratingSummary.total) * 100) : 0,
      wrong_fact_rate_pct:
        latencies.length > 0 ? Number(((totalReports / latencies.length) * 100).toFixed(1)) : 0,
      open_reports: openReports,
      latency_p50_ms: percentile(latencies, 50),
      latency_p95_ms: percentile(latencies, 95),
      total_revenue_inr: paidSummary.total,
      refund_rate_pct:
        allFinalOrders > 0 ? Number(((refundedCount / allFinalOrders) * 100).toFixed(1)) : 0,
      daily_visits: dailyVisits,
      top_pages: topPages,
      daily_activity: dailyActivity,
      city_breakdown: cities.map((c) => {
        const lm = lmMap.get(c.slug);
        return {
          city: c.name,
          landmarks: lm?.total ?? 0,
          published: lm?.published ?? 0,
          interactions: ciMap.get(c.slug) ?? 0,
        };
      }),
      revenue_breakdown: [
        {
          product: "DAY",
          orders: revMap.get("DAY")?.orders ?? 0,
          revenue_inr: revMap.get("DAY")?.revenue_inr ?? 0,
        },
        {
          product: "TRIP7",
          orders: revMap.get("TRIP7")?.orders ?? 0,
          revenue_inr: revMap.get("TRIP7")?.revenue_inr ?? 0,
        },
      ],
    };
  },
};
