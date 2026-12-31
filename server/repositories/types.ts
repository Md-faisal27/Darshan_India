import type {
  AnalyticsSnapshot,
  City,
  InterestTag,
  InteractionRecord,
  InteractionType,
  Landmark,
  LandmarkStatus,
  MenuScanRecord,
  NearbyLandmark,
  OrderRecord,
  PassProduct,
  PassProductCode,
  PassRecord,
  ReportRecord,
  SavedItemRecord,
  SessionRecord,
  UserPreferences,
  UserRecord,
} from "@/types/domain";

export interface EnrichedOrder extends OrderRecord {
  customer_name: string;
  customer_contact: string;
  passes_count: number;
}

export interface CitySummary extends City {
  landmark_count: number;
  total_landmarks: number;
}

export interface CityPatch {
  name?: string;
  name_hi?: string;
  state?: string;
  country?: string;
  tagline?: string;
  tagline_hi?: string;
  description?: string;
  description_hi?: string;
  is_live?: boolean;
  center?: { lat: number; lng: number };
  map_bounds?: { minLat: number; maxLat: number; minLng: number; maxLng: number };
  hero_gradient?: string;
  accent_hex?: string;
}

export interface PreferencesPatch {
  ui_language?: UserPreferences["ui_language"];
  theme?: UserPreferences["theme"];
  speech_rate?: number;
  quiet_mode?: boolean;
  hands_free?: boolean;
  radius_m?: number;
  interests?: InterestTag[];
  dpdp_consent?: boolean;
  onboarding_completed?: boolean;
  demo_location?: UserPreferences["demo_location"];
}

export interface DeleteDataCounts {
  user_deleted: boolean;
  interactions_deleted: number;
  menu_scans_deleted: number;
  sessions_deleted: number;
  saved_deleted: number;
  passes_deleted: number;
  orders_deleted: number;
  reports_deleted: number;
  otp_challenges_deleted: number;
}

export interface UserExportData {
  sessions: SessionRecord[];
  interactions: InteractionRecord[];
  menu_scans: MenuScanRecord[];
  passes: PassRecord[];
  orders: OrderRecord[];
  saved_items: SavedItemRecord[];
  reports: ReportRecord[];
}

export interface LandmarkPatch {
  name?: string;
  name_hi?: string;
  lat?: number;
  lng?: number;
  radius_m?: number;
  status?: LandmarkStatus;
  visiting_hours?: string;
  entry_note?: string;
  en_script?: string;
  en_facts?: string;
  hi_script?: string;
  hi_facts?: string;
}

export interface CaptureOrderResult {
  state: "ok" | "order_not_found" | "product_not_found";
  order?: OrderRecord;
  passes?: PassRecord[];
  alreadyProcessed?: boolean;
}

export interface RefundOrderResult {
  state: "ok" | "not_found" | "already_refunded";
  order?: OrderRecord;
}

export interface ActivatePassResult {
  status: "ACTIVATED" | "NOT_FOUND" | "ALREADY_USED";
  pass?: PassRecord;
}

export interface DataRepository {
  readonly backend: "mongodb" | "json";

  // Users
  findUserById(id: string): Promise<UserRecord | null>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  createUser(user: UserRecord): Promise<UserRecord>;
  updateUserPreferences(userId: string, patch: PreferencesPatch): Promise<UserRecord | null>;
  bumpTokenVersion(userId: string): Promise<void>;
  incrementUserQuota(userId: string, options: { usedFreeQuota: boolean; isStaff: boolean }): Promise<UserRecord | null>;
  incrementUserNarrationPreview(userId: string): Promise<void>;
  exportUserData(userId: string): Promise<UserExportData>;
  deleteUserData(user: UserRecord, scope: "history" | "all" | "account"): Promise<DeleteDataCounts>;

  // Sessions
  ensureActiveSession(userId: string, cityId: string | null): Promise<string>;

  // Catalog
  listLiveCitiesWithCounts(): Promise<City[]>;
  listAllCitiesWithCounts(): Promise<CitySummary[]>;
  findLiveCityBySlug(slug: string): Promise<City | null>;
  findCityBySlug(slug: string): Promise<City | null>;
  createCity(city: City): Promise<City>;
  updateCity(slug: string, patch: CityPatch): Promise<City | null>;
  deleteCity(slug: string): Promise<"deleted" | "not_found" | "has_landmarks">;
  listPassProducts(): Promise<PassProduct[]>;
  findPassProductByCode(code: PassProductCode): Promise<PassProduct | null>;

  // Landmarks
  listLandmarks(filter?: { citySlug?: string; status?: LandmarkStatus }): Promise<Landmark[]>;
  findLandmarkById(id: string): Promise<Landmark | null>;
  findNearbyLandmarks(
    lat: number,
    lng: number,
    options?: {
      radiusOverrideM?: number;
      maxSearchDistanceM?: number;
      interests?: InterestTag[];
      limit?: number;
    }
  ): Promise<NearbyLandmark[]>;
  createLandmark(landmark: Landmark): Promise<Landmark>;
  updateLandmark(id: string, patch: LandmarkPatch, reviewerName: string): Promise<Landmark | null>;
  deleteLandmark(id: string): Promise<boolean>;

  // Interactions & Scans
  createInteraction(record: InteractionRecord): Promise<void>;
  findInteractionById(id: string): Promise<InteractionRecord | null>;
  countUserInteractionsByType(userId: string, type: InteractionType): Promise<number>;
  rateInteraction(id: string, rating: "up" | "down"): Promise<InteractionRecord | null>;
  createMenuScan(record: MenuScanRecord): Promise<void>;

  // Reports
  createReport(record: ReportRecord): Promise<ReportRecord>;
  listReports(): Promise<ReportRecord[]>;
  updateReport(
    id: string,
    patch: { status: ReportRecord["status"]; resolution_note?: string },
    resolverName: string
  ): Promise<ReportRecord | null>;

  // Orders & Passes
  listUserOrders(userId: string): Promise<OrderRecord[]>;
  listAdminOrdersEnriched(): Promise<EnrichedOrder[]>;
  createOrder(order: OrderRecord): Promise<OrderRecord>;
  markOrderFailed(razorpayOrderId: string, paymentId: string): Promise<void>;
  captureOrderAndIssuePasses(razorpayOrderId: string, paymentId: string): Promise<CaptureOrderResult>;
  refundOrderAndExpirePasses(orderId: string): Promise<RefundOrderResult>;
  listUserPasses(userId: string): Promise<PassRecord[]>;
  activateUserPass(userId: string, passId: string): Promise<ActivatePassResult>;

  // Analytics & Visits
  recordVisit(input: { date: string; path: string; isNewVisitorToday: boolean }): Promise<void>;
  getAnalyticsSnapshot(): Promise<AnalyticsSnapshot>;
}
