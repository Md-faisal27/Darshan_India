import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CAREERS,
  DEFAULT_FAQS,
  DEFAULT_PARTNERS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TESTIMONIALS,
} from "@/data/cms-defaults";
import { getDb, mutateDb } from "@/lib/store";
import type {
  BlogPost,
  CareerOpening,
  CmsOverviewCounts,
  ContactEnquiry,
  FaqItem,
  JobApplication,
  MediaAsset,
  MediaAssetSummary,
  PartnerItem,
  PublicCmsBundle,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from "@/types/cms";
import {
  BlogPostModel,
  CareerOpeningModel,
  ContactEnquiryModel,
  FaqItemModel,
  JobApplicationModel,
  MediaAssetModel,
  PartnerItemModel,
  ServiceItemModel,
  SiteContentModel,
  TestimonialModel,
} from "../models";
import { getRepo } from "./index";

function stripId<T extends object>(doc: T & { _id?: unknown; __v?: unknown }): T {
  const { _id: _ignoreId, __v: _ignoreV, ...rest } = doc;
  void _ignoreId;
  void _ignoreV;
  return rest as T;
}

function isMongoBackend(): boolean {
  return getRepo().backend === "mongodb";
}

function sortByOrder<T extends { sort_order?: number; updated_at?: string; created_at?: string }>(
  list: T[]
): T[] {
  return [...list].sort((a, b) => (a.sort_order ?? 10) - (b.sort_order ?? 10));
}

function sortByDateDesc<T extends { published_at?: string; created_at?: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const ta = new Date(a.published_at ?? a.created_at ?? 0).getTime();
    const tb = new Date(b.published_at ?? b.created_at ?? 0).getTime();
    return tb - ta;
  });
}

// Public CMS response cache (invalidated immediately on any Admin mutation)
let publicBundleCache: { value: PublicCmsBundle; expiresAt: number } | null = null;
const CACHE_TTL_MS = 30_000;

export function invalidateCmsCache(): void {
  publicBundleCache = null;
}

export async function seedCmsMongoIfNeeded(): Promise<void> {
  await Promise.all([
    SiteContentModel.syncIndexes(),
    ServiceItemModel.syncIndexes(),
    BlogPostModel.syncIndexes(),
    CareerOpeningModel.syncIndexes(),
    JobApplicationModel.syncIndexes(),
    ContactEnquiryModel.syncIndexes(),
    PartnerItemModel.syncIndexes(),
    TestimonialModel.syncIndexes(),
    FaqItemModel.syncIndexes(),
    MediaAssetModel.syncIndexes(),
  ]);

  const existingContent = await SiteContentModel.exists({ key: "default" });
  if (!existingContent) {
    await SiteContentModel.create(DEFAULT_SITE_CONTENT);
  }
  if (DEFAULT_SERVICES.length > 0 && (await ServiceItemModel.countDocuments()) === 0) {
    await ServiceItemModel.insertMany(DEFAULT_SERVICES);
  }
  if (DEFAULT_BLOG_POSTS.length > 0 && (await BlogPostModel.countDocuments()) === 0) {
    await BlogPostModel.insertMany(DEFAULT_BLOG_POSTS);
  }
  if (DEFAULT_CAREERS.length > 0 && (await CareerOpeningModel.countDocuments()) === 0) {
    await CareerOpeningModel.insertMany(DEFAULT_CAREERS);
  }
  if (DEFAULT_PARTNERS.length > 0 && (await PartnerItemModel.countDocuments()) === 0) {
    await PartnerItemModel.insertMany(DEFAULT_PARTNERS);
  }
  if (DEFAULT_TESTIMONIALS.length > 0 && (await TestimonialModel.countDocuments()) === 0) {
    await TestimonialModel.insertMany(DEFAULT_TESTIMONIALS);
  }
  if (DEFAULT_FAQS.length > 0 && (await FaqItemModel.countDocuments()) === 0) {
    await FaqItemModel.insertMany(DEFAULT_FAQS);
  }
}

function ensureJsonCmsSeeded() {
  const db = getDb();
  if (
    db.cms_site_content &&
    db.cms_services &&
    db.cms_blog_posts &&
    db.cms_careers &&
    db.cms_partners &&
    db.cms_testimonials &&
    db.cms_faqs
  ) {
    return;
  }
  mutateDb((draft) => {
    if (!draft.cms_site_content) draft.cms_site_content = structuredClone(DEFAULT_SITE_CONTENT);
    if (!draft.cms_services) draft.cms_services = structuredClone(DEFAULT_SERVICES);
    if (!draft.cms_blog_posts) draft.cms_blog_posts = structuredClone(DEFAULT_BLOG_POSTS);
    if (!draft.cms_careers) draft.cms_careers = structuredClone(DEFAULT_CAREERS);
    if (!draft.cms_applications) draft.cms_applications = [];
    if (!draft.cms_enquiries) draft.cms_enquiries = [];
    if (!draft.cms_partners) draft.cms_partners = structuredClone(DEFAULT_PARTNERS);
    if (!draft.cms_testimonials) draft.cms_testimonials = structuredClone(DEFAULT_TESTIMONIALS);
    if (!draft.cms_faqs) draft.cms_faqs = structuredClone(DEFAULT_FAQS);
    if (!draft.cms_media) draft.cms_media = [];
  });
}

// --- Site Content ---
export async function getSiteContent(): Promise<SiteContent> {
  if (isMongoBackend()) {
    const doc = await SiteContentModel.findOne({ key: "default" }).lean<SiteContent>();
    if (doc) return { ...DEFAULT_SITE_CONTENT, ...stripId(doc) };
    await SiteContentModel.create(DEFAULT_SITE_CONTENT);
    return DEFAULT_SITE_CONTENT;
  }
  ensureJsonCmsSeeded();
  return { ...DEFAULT_SITE_CONTENT, ...(getDb().cms_site_content ?? {}) };
}

export async function updateSiteContent(
  patch: Partial<SiteContent>,
  updatedBy: string
): Promise<SiteContent> {
  const now = new Date().toISOString();
  const payload = { ...patch, key: "default" as const, updated_at: now, updated_by: updatedBy };
  if (isMongoBackend()) {
    const existing = await getSiteContent();
    const merged: SiteContent = {
      ...existing,
      ...payload,
      social_links: patch.social_links
        ? { ...existing.social_links, ...patch.social_links }
        : existing.social_links,
    };
    await SiteContentModel.updateOne({ key: "default" }, { $set: merged }, { upsert: true });
    invalidateCmsCache();
    return merged;
  }
  ensureJsonCmsSeeded();
  const updated = mutateDb((draft) => {
    const current = draft.cms_site_content ?? structuredClone(DEFAULT_SITE_CONTENT);
    draft.cms_site_content = {
      ...current,
      ...payload,
      social_links: patch.social_links
        ? { ...current.social_links, ...patch.social_links }
        : current.social_links,
    };
    return draft.cms_site_content;
  });
  invalidateCmsCache();
  return updated;
}

// --- Generic reusable CRUD factory for dual-backend collections ---
function createCollectionStore<T extends { id: string }>(options: {
  model: () => typeof ServiceItemModel;
  jsonKey:
    | "cms_services"
    | "cms_blog_posts"
    | "cms_careers"
    | "cms_applications"
    | "cms_enquiries"
    | "cms_partners"
    | "cms_testimonials"
    | "cms_faqs";
  sortFn: (items: T[]) => T[];
}) {
  return {
    async list(filter?: { publishedOnly?: boolean }): Promise<T[]> {
      if (isMongoBackend()) {
        const query = filter?.publishedOnly ? { is_published: true } : {};
        const docs = await (options.model() as unknown as {
          find: (q: Record<string, unknown>) => { lean: () => Promise<Array<T & { _id?: unknown }>> };
        })
          .find(query)
          .lean();
        return options.sortFn(docs.map(stripId));
      }
      ensureJsonCmsSeeded();
      const raw = (getDb()[options.jsonKey] ?? []) as unknown as T[];
      const filtered = filter?.publishedOnly
        ? raw.filter((item) => Boolean((item as { is_published?: boolean }).is_published))
        : raw;
      return options.sortFn(filtered);
    },

    async findById(id: string): Promise<T | null> {
      if (isMongoBackend()) {
        const doc = await (options.model() as unknown as {
          findOne: (q: Record<string, unknown>) => { lean: () => Promise<(T & { _id?: unknown }) | null> };
        })
          .findOne({ id })
          .lean();
        return doc ? stripId(doc) : null;
      }
      ensureJsonCmsSeeded();
      const raw = (getDb()[options.jsonKey] ?? []) as unknown as T[];
      return raw.find((item) => item.id === id) ?? null;
    },

    async create(item: T): Promise<T> {
      if (isMongoBackend()) {
        await (options.model() as unknown as { create: (doc: T) => Promise<unknown> }).create(item);
        invalidateCmsCache();
        return item;
      }
      ensureJsonCmsSeeded();
      mutateDb((draft) => {
        const arr = (draft[options.jsonKey] ?? []) as unknown as T[];
        arr.push(item);
        (draft as unknown as Record<string, unknown>)[options.jsonKey] = arr;
      });
      invalidateCmsCache();
      return item;
    },

    async update(id: string, patch: Partial<T>): Promise<T | null> {
      if (isMongoBackend()) {
        const doc = await (options.model() as unknown as {
          findOneAndUpdate: (
            q: Record<string, unknown>,
            u: Record<string, unknown>,
            o: Record<string, unknown>
          ) => { lean: () => Promise<(T & { _id?: unknown }) | null> };
        })
          .findOneAndUpdate({ id }, { $set: patch }, { new: true })
          .lean();
        invalidateCmsCache();
        return doc ? stripId(doc) : null;
      }
      ensureJsonCmsSeeded();
      const updated = mutateDb((draft) => {
        const arr = (draft[options.jsonKey] ?? []) as unknown as T[];
        const idx = arr.findIndex((item) => item.id === id);
        if (idx === -1) return null;
        arr[idx] = { ...arr[idx], ...patch };
        return arr[idx];
      });
      invalidateCmsCache();
      return updated;
    },

    async remove(id: string): Promise<boolean> {
      if (isMongoBackend()) {
        const res = await (options.model() as unknown as {
          deleteOne: (q: Record<string, unknown>) => Promise<{ deletedCount?: number }>;
        }).deleteOne({ id });
        invalidateCmsCache();
        return (res.deletedCount ?? 0) > 0;
      }
      ensureJsonCmsSeeded();
      const removed = mutateDb((draft) => {
        const arr = (draft[options.jsonKey] ?? []) as unknown as T[];
        const next = arr.filter((item) => item.id !== id);
        (draft as unknown as Record<string, unknown>)[options.jsonKey] = next;
        return next.length < arr.length;
      });
      invalidateCmsCache();
      return removed;
    },
  };
}

export const serviceStore = createCollectionStore<ServiceItem>({
  model: () => ServiceItemModel,
  jsonKey: "cms_services",
  sortFn: sortByOrder,
});

export const blogStore = createCollectionStore<BlogPost>({
  model: () => BlogPostModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_blog_posts",
  sortFn: sortByDateDesc,
});

export const careerStore = createCollectionStore<CareerOpening>({
  model: () => CareerOpeningModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_careers",
  sortFn: sortByDateDesc,
});

export const applicationStore = createCollectionStore<JobApplication>({
  model: () => JobApplicationModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_applications",
  sortFn: sortByDateDesc,
});

export const enquiryStore = createCollectionStore<ContactEnquiry>({
  model: () => ContactEnquiryModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_enquiries",
  sortFn: sortByDateDesc,
});

export const partnerStore = createCollectionStore<PartnerItem>({
  model: () => PartnerItemModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_partners",
  sortFn: sortByOrder,
});

export const testimonialStore = createCollectionStore<TestimonialItem>({
  model: () => TestimonialModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_testimonials",
  sortFn: sortByOrder,
});

export const faqStore = createCollectionStore<FaqItem>({
  model: () => FaqItemModel as unknown as typeof ServiceItemModel,
  jsonKey: "cms_faqs",
  sortFn: sortByOrder,
});

export async function findPublishedBlogBySlug(slug: string): Promise<BlogPost | null> {
  if (isMongoBackend()) {
    const doc = await BlogPostModel.findOne({ slug, is_published: true }).lean<BlogPost>();
    return doc ? stripId(doc) : null;
  }
  ensureJsonCmsSeeded();
  return (getDb().cms_blog_posts ?? []).find((p) => p.slug === slug && p.is_published) ?? null;
}

export async function slugExists(
  resource: "service" | "blog",
  slug: string,
  excludeId?: string
): Promise<boolean> {
  if (isMongoBackend()) {
    const model = resource === "service" ? ServiceItemModel : BlogPostModel;
    const query: Record<string, unknown> = { slug };
    if (excludeId) query.id = { $ne: excludeId };
    return Boolean(await (model as unknown as { exists: (q: Record<string, unknown>) => Promise<unknown> }).exists(query));
  }
  ensureJsonCmsSeeded();
  const list = resource === "service" ? getDb().cms_services ?? [] : getDb().cms_blog_posts ?? [];
  return list.some((item) => item.slug === slug && item.id !== excludeId);
}

// --- Media Assets ---
export async function listMediaSummaries(): Promise<MediaAssetSummary[]> {
  if (isMongoBackend()) {
    const docs = await MediaAssetModel.find({}, { data_base64: 0, _id: 0 })
      .sort({ created_at: -1 })
      .lean<Array<Omit<MediaAsset, "data_base64">>>();
    return docs.map((d) => ({ ...d, url: `/api/v1/cms/media/${d.id}` }));
  }
  ensureJsonCmsSeeded();
  return sortByDateDesc(getDb().cms_media ?? []).map((m) => ({
    id: m.id,
    filename: m.filename,
    mime_type: m.mime_type,
    size_bytes: m.size_bytes,
    url: `/api/v1/cms/media/${m.id}`,
    uploaded_by: m.uploaded_by,
    created_at: m.created_at,
  }));
}

export async function createMediaAsset(asset: MediaAsset): Promise<MediaAssetSummary> {
  if (isMongoBackend()) {
    await MediaAssetModel.create(asset);
  } else {
    ensureJsonCmsSeeded();
    mutateDb((draft) => {
      if (!draft.cms_media) draft.cms_media = [];
      draft.cms_media.unshift(asset);
    });
  }
  return {
    id: asset.id,
    filename: asset.filename,
    mime_type: asset.mime_type,
    size_bytes: asset.size_bytes,
    url: `/api/v1/cms/media/${asset.id}`,
    uploaded_by: asset.uploaded_by,
    created_at: asset.created_at,
  };
}

export async function findMediaAssetById(id: string): Promise<MediaAsset | null> {
  if (isMongoBackend()) {
    const doc = await MediaAssetModel.findOne({ id }).lean<MediaAsset>();
    return doc ? stripId(doc) : null;
  }
  ensureJsonCmsSeeded();
  return (getDb().cms_media ?? []).find((m) => m.id === id) ?? null;
}

export async function deleteMediaAsset(id: string): Promise<boolean> {
  if (isMongoBackend()) {
    const res = await MediaAssetModel.deleteOne({ id });
    return (res.deletedCount ?? 0) > 0;
  }
  ensureJsonCmsSeeded();
  return mutateDb((draft) => {
    const arr = draft.cms_media ?? [];
    const next = arr.filter((m) => m.id !== id);
    draft.cms_media = next;
    return next.length < arr.length;
  });
}

// --- Cached Public Bundle & Admin Overview ---
export async function getPublicCmsBundle(): Promise<PublicCmsBundle> {
  if (publicBundleCache && Date.now() < publicBundleCache.expiresAt) {
    return publicBundleCache.value;
  }
  const [site_content, services, partners, testimonials, faqs, posts, careers] = await Promise.all([
    getSiteContent(),
    serviceStore.list({ publishedOnly: true }),
    partnerStore.list({ publishedOnly: true }),
    testimonialStore.list({ publishedOnly: true }),
    faqStore.list({ publishedOnly: true }),
    blogStore.list({ publishedOnly: true }),
    careerStore.list({ publishedOnly: true }),
  ]);
  const value: PublicCmsBundle = {
    site_content,
    services,
    partners,
    testimonials,
    faqs,
    recent_posts: posts.slice(0, 6),
    careers_count: careers.length,
  };
  publicBundleCache = { value, expiresAt: Date.now() + CACHE_TTL_MS };
  return value;
}

export async function getCmsOverviewCounts(): Promise<CmsOverviewCounts> {
  const [services, posts, careers, applications, enquiries, partners, testimonials, faqs, media] =
    await Promise.all([
      serviceStore.list(),
      blogStore.list(),
      careerStore.list(),
      applicationStore.list(),
      enquiryStore.list(),
      partnerStore.list(),
      testimonialStore.list(),
      faqStore.list(),
      listMediaSummaries(),
    ]);
  return {
    services: services.length,
    blog_posts: posts.length,
    careers: careers.length,
    applications_new: applications.filter((a) => a.status === "new").length,
    applications_total: applications.length,
    enquiries_new: enquiries.filter((e) => e.status === "new").length,
    enquiries_total: enquiries.length,
    partners: partners.length,
    testimonials: testimonials.length,
    faqs: faqs.length,
    media_assets: media.length,
  };
}
