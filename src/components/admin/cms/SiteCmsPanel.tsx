"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Briefcase,
  Check,
  Copy,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Layers,
  Loader2,
  MessageSquareQuote,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
  Handshake,
} from "lucide-react";
import { ConfirmDialog, Modal } from "@/components/ui";
import { apiFetch, apiJson, extractErrorMessage } from "@/lib/api-client";
import { arrayToLines, formatShortDate, linesToArray } from "@/lib/cms-utils";
import type {
  ApplicationStatus,
  BlogPost,
  CareerOpening,
  CmsOverviewCounts,
  ContactEnquiry,
  EnquiryStatus,
  FaqItem,
  JobApplication,
  MediaAssetSummary,
  PartnerItem,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from "@/types/cms";
import { SitePagesEditor } from "./SitePagesEditor";

type CmsSubTab =
  | "pages"
  | "services"
  | "blog"
  | "careers"
  | "applications"
  | "enquiries"
  | "partners"
  | "testimonials"
  | "faqs"
  | "media";

type EditableResource = "services" | "blog" | "careers" | "partners" | "testimonials" | "faqs";

const INPUT_CLS =
  "mt-1 min-h-[40px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm text-[var(--wv-text)]";
const TEXTAREA_CLS =
  "mt-1 w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3 text-sm text-[var(--wv-text)]";
const LABEL_CLS = "block text-xs font-medium text-[var(--wv-text-muted)]";

export function SiteCmsPanel({
  userRole,
  showToast,
}: {
  userRole: "admin" | "editor";
  showToast: (msg: string, tone?: "info" | "success" | "error") => void;
}) {
  const isAdmin = userRole === "admin";
  const [subTab, setSubTab] = useState<CmsSubTab>("pages");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [counts, setCounts] = useState<CmsOverviewCounts | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [careers, setCareers] = useState<CareerOpening[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [media, setMedia] = useState<MediaAssetSummary[]>([]);

  const [editorKind, setEditorKind] = useState<EditableResource | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, string | number | boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<{
    endpoint: string;
    label: string;
    refresh: () => Promise<void>;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, sc, sv, bl, cr, ap, eq, pt, ts, fq, md] = await Promise.all([
        apiFetch<{ counts: CmsOverviewCounts }>("/api/v1/admin/cms/overview"),
        apiFetch<{ site_content: SiteContent }>("/api/v1/admin/cms/site-content"),
        apiFetch<{ services: ServiceItem[] }>("/api/v1/admin/cms/services"),
        apiFetch<{ posts: BlogPost[] }>("/api/v1/admin/cms/blog"),
        apiFetch<{ openings: CareerOpening[] }>("/api/v1/admin/cms/careers"),
        apiFetch<{ applications: JobApplication[] }>("/api/v1/admin/cms/applications"),
        apiFetch<{ enquiries: ContactEnquiry[] }>("/api/v1/admin/cms/enquiries"),
        apiFetch<{ partners: PartnerItem[] }>("/api/v1/admin/cms/partners"),
        apiFetch<{ testimonials: TestimonialItem[] }>("/api/v1/admin/cms/testimonials"),
        apiFetch<{ faqs: FaqItem[] }>("/api/v1/admin/cms/faqs"),
        apiFetch<{ media: MediaAssetSummary[] }>("/api/v1/admin/cms/media"),
      ]);
      setCounts(ov.counts);
      setSiteContent(sc.site_content);
      setServices(sv.services);
      setPosts(bl.posts);
      setCareers(cr.openings);
      setApplications(ap.applications);
      setEnquiries(eq.enquiries);
      setPartners(pt.partners);
      setTestimonials(ts.testimonials);
      setFaqs(fq.faqs);
      setMedia(md.media);
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not load CMS data."), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAll]);

  const handleSaveSiteContent = async (patch: Partial<SiteContent>) => {
    setSaving(true);
    try {
      const res = await apiJson<{ site_content: SiteContent }>(
        "/api/v1/admin/cms/site-content",
        "PATCH",
        patch
      );
      setSiteContent(res.site_content);
      showToast("Website content saved & live!", "success");
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not save site content."), "error");
    } finally {
      setSaving(false);
    }
  };

  const openEditor = (kind: EditableResource, item?: Record<string, unknown>) => {
    setEditorKind(kind);
    setEditingId(item ? String(item.id) : null);

    if (kind === "services") {
      setFormState({
        kind: String(item?.kind ?? "service"),
        title: String(item?.title ?? ""),
        subtitle: String(item?.subtitle ?? ""),
        description: String(item?.description ?? ""),
        features_text: arrayToLines(item?.features as string[] | undefined),
        price_label: String(item?.price_label ?? "Free right now"),
        badge: String(item?.badge ?? ""),
        image_url: String(item?.image_url ?? ""),
        video_url: String(item?.video_url ?? ""),
        cta_label: String(item?.cta_label ?? "Learn more"),
        cta_href: String(item?.cta_href ?? "/contact"),
        sort_order: Number(item?.sort_order ?? services.length + 1),
        is_published: item?.is_published !== false,
      });
    } else if (kind === "blog") {
      setFormState({
        title: String(item?.title ?? ""),
        slug: String(item?.slug ?? ""),
        category: String(item?.category ?? "Company News"),
        author_name: String(item?.author_name ?? "Darshan Editorial"),
        author_role: String(item?.author_role ?? "Editorial Team"),
        excerpt: String(item?.excerpt ?? ""),
        body: String(item?.body ?? ""),
        cover_image_url: String(item?.cover_image_url ?? ""),
        video_url: String(item?.video_url ?? ""),
        tags_text: ((item?.tags as string[] | undefined) ?? []).join(", "),
        is_featured: Boolean(item?.is_featured),
        is_published: item?.is_published !== false,
      });
    } else if (kind === "careers") {
      setFormState({
        title: String(item?.title ?? ""),
        department: String(item?.department ?? "Editorial"),
        location: String(item?.location ?? "Remote / India"),
        work_mode: String(item?.work_mode ?? "hybrid"),
        employment_type: String(item?.employment_type ?? "full-time"),
        compensation: String(item?.compensation ?? "Competitive"),
        summary: String(item?.summary ?? ""),
        responsibilities_text: arrayToLines(item?.responsibilities as string[] | undefined),
        requirements_text: arrayToLines(item?.requirements as string[] | undefined),
        is_published: item?.is_published !== false,
      });
    } else if (kind === "partners") {
      setFormState({
        name: String(item?.name ?? ""),
        kind: String(item?.kind ?? "partner"),
        category: String(item?.category ?? "Partner"),
        logo_url: String(item?.logo_url ?? ""),
        website_url: String(item?.website_url ?? ""),
        description: String(item?.description ?? ""),
        sort_order: Number(item?.sort_order ?? partners.length + 1),
        is_featured: Boolean(item?.is_featured),
        is_published: item?.is_published !== false,
      });
    } else if (kind === "testimonials") {
      setFormState({
        author_name: String(item?.author_name ?? ""),
        author_role: String(item?.author_role ?? "Traveler"),
        company: String(item?.company ?? ""),
        city: String(item?.city ?? ""),
        rating: Number(item?.rating ?? 5),
        story_title: String(item?.story_title ?? ""),
        quote: String(item?.quote ?? ""),
        avatar_url: String(item?.avatar_url ?? ""),
        sort_order: Number(item?.sort_order ?? testimonials.length + 1),
        is_featured: Boolean(item?.is_featured),
        is_published: item?.is_published !== false,
      });
    } else if (kind === "faqs") {
      setFormState({
        question: String(item?.question ?? ""),
        answer: String(item?.answer ?? ""),
        category: String(item?.category ?? "General"),
        sort_order: Number(item?.sort_order ?? faqs.length + 1),
        is_published: item?.is_published !== false,
      });
    }
  };

  const buildPayload = (kind: EditableResource): Record<string, unknown> => {
    if (kind === "services") {
      return {
        kind: formState.kind,
        title: formState.title,
        subtitle: formState.subtitle,
        description: formState.description,
        features: linesToArray(String(formState.features_text ?? "")),
        price_label: formState.price_label,
        badge: formState.badge,
        image_url: formState.image_url,
        video_url: formState.video_url,
        cta_label: formState.cta_label,
        cta_href: formState.cta_href,
        sort_order: Number(formState.sort_order) || 1,
        is_published: Boolean(formState.is_published),
      };
    }
    if (kind === "blog") {
      const slug = String(formState.slug ?? "").trim();
      return {
        title: formState.title,
        ...(slug ? { slug } : {}),
        category: formState.category,
        author_name: formState.author_name,
        author_role: formState.author_role,
        excerpt: formState.excerpt,
        body: formState.body,
        cover_image_url: formState.cover_image_url,
        video_url: formState.video_url,
        tags: String(formState.tags_text ?? "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        is_featured: Boolean(formState.is_featured),
        is_published: Boolean(formState.is_published),
      };
    }
    if (kind === "careers") {
      return {
        title: formState.title,
        department: formState.department,
        location: formState.location,
        work_mode: formState.work_mode,
        employment_type: formState.employment_type,
        compensation: formState.compensation,
        summary: formState.summary,
        responsibilities: linesToArray(String(formState.responsibilities_text ?? "")),
        requirements: linesToArray(String(formState.requirements_text ?? "")),
        is_published: Boolean(formState.is_published),
      };
    }
    if (kind === "partners") {
      return {
        name: formState.name,
        kind: formState.kind,
        category: formState.category,
        logo_url: formState.logo_url,
        website_url: formState.website_url,
        description: formState.description,
        sort_order: Number(formState.sort_order) || 1,
        is_featured: Boolean(formState.is_featured),
        is_published: Boolean(formState.is_published),
      };
    }
    if (kind === "testimonials") {
      return {
        author_name: formState.author_name,
        author_role: formState.author_role,
        company: formState.company,
        city: formState.city,
        rating: Math.max(1, Math.min(5, Number(formState.rating) || 5)),
        story_title: formState.story_title,
        quote: formState.quote,
        avatar_url: formState.avatar_url,
        sort_order: Number(formState.sort_order) || 1,
        is_featured: Boolean(formState.is_featured),
        is_published: Boolean(formState.is_published),
      };
    }
    return {
      question: formState.question,
      answer: formState.answer,
      category: formState.category,
      sort_order: Number(formState.sort_order) || 1,
      is_published: Boolean(formState.is_published),
    };
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorKind || saving) return;
    setSaving(true);
    try {
      const url = editingId
        ? `/api/v1/admin/cms/${editorKind}/${encodeURIComponent(editingId)}`
        : `/api/v1/admin/cms/${editorKind}`;
      await apiJson(url, editingId ? "PATCH" : "POST", buildPayload(editorKind));
      showToast(editingId ? "Updated & live!" : "Created & live!", "success");
      setEditorKind(null);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not save item."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await apiFetch(deleteTarget.endpoint, { method: "DELETE" });
      showToast(`Deleted "${deleteTarget.label}".`, "success");
      setDeleteTarget(null);
      await deleteTarget.refresh();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not delete item."), "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadMedia = async (file: File) => {
    if (file.size > 600 * 1024) {
      showToast("Please upload an image under 600 KB.", "error");
      return;
    }
    const fd = new FormData();
    fd.append("image", file);
    try {
      await apiFetch("/api/v1/admin/cms/media", { method: "POST", body: fd });
      showToast("Image uploaded to Media Library!", "success");
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err, "Image upload failed."), "error");
    }
  };

  const subTabs: Array<{ id: CmsSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "pages", label: "Pages & Copy", icon: Layers },
    { id: "services", label: `Services (${counts?.services ?? services.length})`, icon: Briefcase },
    { id: "blog", label: `Blog (${counts?.blog_posts ?? posts.length})`, icon: FileText },
    { id: "careers", label: `Careers (${counts?.careers ?? careers.length})`, icon: Users },
    {
      id: "applications",
      label: `Applications (${counts?.applications_new ?? 0} new)`,
      icon: Inbox,
    },
    {
      id: "enquiries",
      label: `Enquiries (${counts?.enquiries_new ?? 0} new)`,
      icon: Inbox,
    },
    { id: "partners", label: `Partners (${counts?.partners ?? partners.length})`, icon: Handshake },
    {
      id: "testimonials",
      label: `Reviews (${counts?.testimonials ?? testimonials.length})`,
      icon: MessageSquareQuote,
    },
    { id: "faqs", label: `FAQs (${counts?.faqs ?? faqs.length})`, icon: HelpCircle },
    { id: "media", label: `Media (${counts?.media_assets ?? media.length})`, icon: ImageIcon },
  ];

  const renderPublishBadge = (published: boolean) => (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
        published
          ? "bg-[var(--wv-success-bg)] text-[var(--wv-success)]"
          : "bg-[var(--wv-surface-elevated)] text-[var(--wv-text-muted)]"
      }`}
    >
      {published ? "Live" : "Draft"}
    </span>
  );

  if (loading && !siteContent) {
    return (
      <div className="wv-card-flat flex items-center justify-center gap-2 p-10 text-sm text-[var(--wv-text-muted)]">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading Website CMS…
      </div>
    );
  }

  return (
    <section className="space-y-5">
      {/* Sub-navigation pills */}
      <div className="flex flex-wrap gap-1.5">
        {subTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition ${
              subTab === id
                ? "border-[var(--color-teal)] bg-[var(--color-teal)] text-[var(--color-ivory)]"
                : "border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)] hover:border-[var(--color-maroon)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* PAGES & COPY */}
      {subTab === "pages" && siteContent && (
        <SitePagesEditor
          key={siteContent.updated_at}
          initial={siteContent}
          saving={saving}
          onSave={handleSaveSiteContent}
        />
      )}

      {/* SERVICES */}
      {subTab === "services" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" onClick={() => openEditor("services")} className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Service / Product
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {services.map((s) => (
              <div key={s.id} className="wv-card-flat flex flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {renderPublishBadge(s.is_published)}
                    <span className="text-xs capitalize text-[var(--wv-text-muted)]">{s.kind}</span>
                    <span className="text-xs font-semibold text-[var(--color-maroon)]">{s.price_label}</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-[var(--wv-text)]">{s.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--wv-text-muted)]">{s.description}</p>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => openEditor("services", s as unknown as Record<string, unknown>)} className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Delete ${s.title}`}
                      onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/services/${s.id}`, label: s.title, refresh: loadAll })}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)] hover:bg-[var(--wv-error-bg)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOG */}
      {subTab === "blog" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" onClick={() => openEditor("blog")} className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" /> New Article
            </button>
          </div>
          <div className="space-y-3">
            {posts.map((p) => (
              <div key={p.id} className="wv-card-flat flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {renderPublishBadge(p.is_published)}
                    <span className="text-[var(--color-teal)]">{p.category}</span>
                    <span className="text-[var(--wv-text-muted)]">{formatShortDate(p.published_at)}</span>
                  </div>
                  <h3 className="mt-1.5 font-semibold text-[var(--wv-text)]">{p.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--wv-text-muted)]">{p.excerpt}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openEditor("blog", p as unknown as Record<string, unknown>)} className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/blog/${p.id}`, label: p.title, refresh: loadAll })}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)] hover:bg-[var(--wv-error-bg)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CAREERS */}
      {subTab === "careers" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" onClick={() => openEditor("careers")} className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Opening
            </button>
          </div>
          <div className="space-y-3">
            {careers.map((job) => (
              <div key={job.id} className="wv-card-flat flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {renderPublishBadge(job.is_published)}
                    <span className="capitalize text-[var(--color-teal)]">{job.employment_type}</span>
                    <span className="text-[var(--wv-text-muted)]">{job.department} · {job.location}</span>
                  </div>
                  <h3 className="mt-1.5 font-semibold">{job.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--wv-text-muted)]">{job.summary}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openEditor("careers", job as unknown as Record<string, unknown>)} className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Delete ${job.title}`}
                      onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/careers/${job.id}`, label: job.title, refresh: loadAll })}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)] hover:bg-[var(--wv-error-bg)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOB APPLICATIONS */}
      {subTab === "applications" && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <p className="wv-card-flat p-6 text-sm text-[var(--wv-text-muted)]">No job applications received yet.</p>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="wv-card-flat space-y-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--wv-text)]">{app.full_name} — <span className="text-[var(--color-maroon)]">{app.job_title}</span></p>
                    <p className="text-xs text-[var(--wv-text-muted)]">{app.email} · {app.phone} · {app.experience_years} · {formatShortDate(app.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${app.full_name}`}
                      value={app.status}
                      onChange={async (e) => {
                        const status = e.target.value as ApplicationStatus;
                        try {
                          await apiJson(`/api/v1/admin/cms/applications/${app.id}`, "PATCH", { status });
                          showToast(`Application marked ${status}.`, "success");
                          await loadAll();
                        } catch (err) {
                          showToast(extractErrorMessage(err, "Update failed."), "error");
                        }
                      }}
                      className="min-h-[34px] rounded-lg border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="hired">Hired</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    {isAdmin && (
                      <button
                        type="button"
                        aria-label={`Delete application from ${app.full_name}`}
                        onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/applications/${app.id}`, label: app.full_name, refresh: loadAll })}
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="rounded-lg bg-[var(--color-ivory)]/80 p-2.5 text-xs whitespace-pre-line">{app.cover_letter}</p>
                {app.portfolio_url && (
                  <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-medium text-[var(--color-maroon)] underline">
                    Portfolio / Resume link
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* CONTACT ENQUIRIES */}
      {subTab === "enquiries" && (
        <div className="space-y-3">
          {enquiries.length === 0 ? (
            <p className="wv-card-flat p-6 text-sm text-[var(--wv-text-muted)]">No contact enquiries received yet.</p>
          ) : (
            enquiries.map((eq) => (
              <div key={eq.id} className="wv-card-flat space-y-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--wv-text)]">{eq.subject}</p>
                    <p className="text-xs text-[var(--wv-text-muted)]">{eq.name} ({eq.email}{eq.phone ? ` · ${eq.phone}` : ""}) · {formatShortDate(eq.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${eq.subject}`}
                      value={eq.status}
                      onChange={async (e) => {
                        const status = e.target.value as EnquiryStatus;
                        try {
                          await apiJson(`/api/v1/admin/cms/enquiries/${eq.id}`, "PATCH", { status });
                          showToast(`Enquiry marked ${status}.`, "success");
                          await loadAll();
                        } catch (err) {
                          showToast(extractErrorMessage(err, "Update failed."), "error");
                        }
                      }}
                      className="min-h-[34px] rounded-lg border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="archived">Archived</option>
                    </select>
                    {isAdmin && (
                      <button
                        type="button"
                        aria-label={`Delete enquiry ${eq.subject}`}
                        onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/enquiries/${eq.id}`, label: eq.subject, refresh: loadAll })}
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="rounded-lg bg-[var(--color-ivory)]/80 p-2.5 text-xs whitespace-pre-line">{eq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* PARTNERS */}
      {subTab === "partners" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" onClick={() => openEditor("partners")} className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Client / Partner
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {partners.map((p) => (
              <div key={p.id} className="wv-card-flat flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {renderPublishBadge(p.is_published)}
                    <span className="capitalize text-[var(--color-teal)]">{p.kind}</span>
                    <span className="text-[var(--wv-text-muted)]">{p.category}</span>
                  </div>
                  <h3 className="mt-1.5 font-semibold">{p.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--wv-text-muted)]">{p.description}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => openEditor("partners", p as unknown as Record<string, unknown>)} className="wv-btn-secondary inline-flex min-h-[34px] items-center px-3 text-xs">Edit</button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Delete ${p.name}`}
                      onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/partners/${p.id}`, label: p.name, refresh: loadAll })}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {subTab === "testimonials" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" onClick={() => openEditor("testimonials")} className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Review
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {testimonials.map((t) => (
              <div key={t.id} className="wv-card-flat flex flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    {renderPublishBadge(t.is_published)}
                    <span className="font-semibold text-[#B08D57]">{t.rating}/5 ★</span>
                    <span className="text-[var(--wv-text-muted)]">{t.city}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed">“{t.quote}”</p>
                  <p className="mt-1.5 text-xs font-semibold text-[var(--color-maroon)]">{t.author_name} <span className="font-normal text-[var(--wv-text-muted)]">· {t.author_role}</span></p>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => openEditor("testimonials", t as unknown as Record<string, unknown>)} className="wv-btn-secondary inline-flex min-h-[34px] items-center px-3 text-xs">Edit</button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Delete review by ${t.author_name}`}
                      onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/testimonials/${t.id}`, label: t.author_name, refresh: loadAll })}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS */}
      {subTab === "faqs" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button type="button" onClick={() => openEditor("faqs")} className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add FAQ
            </button>
          </div>
          <div className="space-y-2.5">
            {faqs.map((f) => (
              <div key={f.id} className="wv-card-flat flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    {renderPublishBadge(f.is_published)}
                    <span className="text-[var(--color-teal)]">{f.category}</span>
                  </div>
                  <p className="mt-1 font-semibold text-sm">{f.question}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--wv-text-muted)]">{f.answer}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openEditor("faqs", f as unknown as Record<string, unknown>)} className="wv-btn-secondary inline-flex min-h-[34px] items-center px-3 text-xs">Edit</button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Delete FAQ ${f.question}`}
                      onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/faqs/${f.id}`, label: f.question.slice(0, 32), refresh: loadAll })}
                      className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MEDIA LIBRARY */}
      {subTab === "media" && (
        <div className="space-y-4">
          <div className="wv-card-flat flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-xs text-[var(--wv-text-muted)]">
              Upload compressed images (JPEG, PNG, WebP, GIF · max 600 KB). Copy the URL into any banner, logo, team photo, or blog article.
            </p>
            <label className="wv-btn-accent inline-flex cursor-pointer items-center gap-1.5 px-4 text-xs">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadMedia(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {media.length === 0 ? (
            <p className="wv-card-flat p-6 text-sm text-[var(--wv-text-muted)]">No uploaded images yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {media.map((m) => (
                <div key={m.id} className="wv-card-flat space-y-2 overflow-hidden p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.filename} className="h-24 w-full rounded-lg bg-[var(--color-ivory)] object-cover" />
                  <p className="truncate text-[11px] font-medium">{m.filename}</p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(m.url).catch(() => undefined);
                        setCopiedId(m.id);
                        showToast("Image URL copied!", "info");
                        window.setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="wv-btn-secondary inline-flex min-h-[30px] flex-1 items-center justify-center gap-1 px-2 text-[11px]"
                    >
                      {copiedId === m.id ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                      Copy URL
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        aria-label={`Delete ${m.filename}`}
                        onClick={() => setDeleteTarget({ endpoint: `/api/v1/admin/cms/media/${m.id}`, label: m.filename, refresh: loadAll })}
                        className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--color-maroon)]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* REUSABLE CREATE / EDIT MODAL */}
      <Modal
        open={Boolean(editorKind)}
        title={editorKind ? `${editingId ? "Edit" : "Add"} ${editorKind.slice(0, -1).replace(/^\w/, (c) => c.toUpperCase())}` : "Edit"}
        titleId="cms-record-editor-title"
        closeDisabled={saving}
        maxWidthClass="max-w-xl"
        onClose={() => setEditorKind(null)}
      >
        <form onSubmit={(e) => void handleSaveRecord(e)} className="space-y-3">
          {editorKind === "services" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLS}>Type</label>
                  <select className={INPUT_CLS} value={String(formState.kind ?? "service")} onChange={(e) => setFormState((s) => ({ ...s, kind: e.target.value }))}>
                    <option value="product">Product</option>
                    <option value="service">Service</option>
                    <option value="solution">Solution</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLS}>Price / Plan Label</label>
                  <input className={INPUT_CLS} value={String(formState.price_label ?? "")} onChange={(e) => setFormState((s) => ({ ...s, price_label: e.target.value }))} />
                </div>
              </div>
              <div><label className={LABEL_CLS}>Title *</label><input required className={INPUT_CLS} value={String(formState.title ?? "")} onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Subtitle</label><input className={INPUT_CLS} value={String(formState.subtitle ?? "")} onChange={(e) => setFormState((s) => ({ ...s, subtitle: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Description *</label><textarea rows={3} required className={TEXTAREA_CLS} value={String(formState.description ?? "")} onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Features (one per line)</label><textarea rows={3} className={TEXTAREA_CLS} value={String(formState.features_text ?? "")} onChange={(e) => setFormState((s) => ({ ...s, features_text: e.target.value }))} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Badge (optional)</label><input className={INPUT_CLS} value={String(formState.badge ?? "")} onChange={(e) => setFormState((s) => ({ ...s, badge: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Sort Order</label><input type="number" className={INPUT_CLS} value={Number(formState.sort_order ?? 1)} onChange={(e) => setFormState((s) => ({ ...s, sort_order: Number(e.target.value) }))} /></div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>CTA Label</label><input className={INPUT_CLS} value={String(formState.cta_label ?? "")} onChange={(e) => setFormState((s) => ({ ...s, cta_label: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>CTA Link</label><input className={INPUT_CLS} value={String(formState.cta_href ?? "")} onChange={(e) => setFormState((s) => ({ ...s, cta_href: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Image URL</label><input className={INPUT_CLS} value={String(formState.image_url ?? "")} onChange={(e) => setFormState((s) => ({ ...s, image_url: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Video URL</label><input className={INPUT_CLS} value={String(formState.video_url ?? "")} onChange={(e) => setFormState((s) => ({ ...s, video_url: e.target.value }))} /></div>
              </div>
            </>
          )}

          {editorKind === "blog" && (
            <>
              <div><label className={LABEL_CLS}>Title *</label><input required className={INPUT_CLS} value={String(formState.title ?? "")} onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Category</label><input className={INPUT_CLS} value={String(formState.category ?? "")} onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Author Name</label><input className={INPUT_CLS} value={String(formState.author_name ?? "")} onChange={(e) => setFormState((s) => ({ ...s, author_name: e.target.value }))} /></div>
              </div>
              <div><label className={LABEL_CLS}>Excerpt *</label><textarea rows={2} required className={TEXTAREA_CLS} value={String(formState.excerpt ?? "")} onChange={(e) => setFormState((s) => ({ ...s, excerpt: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Article Body *</label><textarea rows={6} required className={TEXTAREA_CLS} value={String(formState.body ?? "")} onChange={(e) => setFormState((s) => ({ ...s, body: e.target.value }))} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Cover Image URL</label><input className={INPUT_CLS} value={String(formState.cover_image_url ?? "")} onChange={(e) => setFormState((s) => ({ ...s, cover_image_url: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Video URL</label><input className={INPUT_CLS} value={String(formState.video_url ?? "")} onChange={(e) => setFormState((s) => ({ ...s, video_url: e.target.value }))} /></div>
              </div>
              <div><label className={LABEL_CLS}>Tags (comma separated)</label><input className={INPUT_CLS} value={String(formState.tags_text ?? "")} onChange={(e) => setFormState((s) => ({ ...s, tags_text: e.target.value }))} /></div>
            </>
          )}

          {editorKind === "careers" && (
            <>
              <div><label className={LABEL_CLS}>Role Title *</label><input required className={INPUT_CLS} value={String(formState.title ?? "")} onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Department</label><input className={INPUT_CLS} value={String(formState.department ?? "")} onChange={(e) => setFormState((s) => ({ ...s, department: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Location</label><input className={INPUT_CLS} value={String(formState.location ?? "")} onChange={(e) => setFormState((s) => ({ ...s, location: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLS}>Type</label>
                  <select className={INPUT_CLS} value={String(formState.employment_type ?? "full-time")} onChange={(e) => setFormState((s) => ({ ...s, employment_type: e.target.value }))}>
                    <option value="full-time">Full-time</option>
                    <option value="internship">Internship</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLS}>Mode</label>
                  <select className={INPUT_CLS} value={String(formState.work_mode ?? "hybrid")} onChange={(e) => setFormState((s) => ({ ...s, work_mode: e.target.value }))}>
                    <option value="onsite">Onsite</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>
                <div><label className={LABEL_CLS}>Compensation</label><input className={INPUT_CLS} value={String(formState.compensation ?? "")} onChange={(e) => setFormState((s) => ({ ...s, compensation: e.target.value }))} /></div>
              </div>
              <div><label className={LABEL_CLS}>Summary *</label><textarea rows={2} required className={TEXTAREA_CLS} value={String(formState.summary ?? "")} onChange={(e) => setFormState((s) => ({ ...s, summary: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Responsibilities (one per line)</label><textarea rows={3} className={TEXTAREA_CLS} value={String(formState.responsibilities_text ?? "")} onChange={(e) => setFormState((s) => ({ ...s, responsibilities_text: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Requirements (one per line)</label><textarea rows={3} className={TEXTAREA_CLS} value={String(formState.requirements_text ?? "")} onChange={(e) => setFormState((s) => ({ ...s, requirements_text: e.target.value }))} /></div>
            </>
          )}

          {editorKind === "partners" && (
            <>
              <div><label className={LABEL_CLS}>Organization Name *</label><input required className={INPUT_CLS} value={String(formState.name ?? "")} onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLS}>Kind</label>
                  <select className={INPUT_CLS} value={String(formState.kind ?? "partner")} onChange={(e) => setFormState((s) => ({ ...s, kind: e.target.value }))}>
                    <option value="client">Client</option>
                    <option value="partner">Partner</option>
                    <option value="alliance">Alliance</option>
                  </select>
                </div>
                <div><label className={LABEL_CLS}>Category</label><input className={INPUT_CLS} value={String(formState.category ?? "")} onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Logo URL</label><input className={INPUT_CLS} value={String(formState.logo_url ?? "")} onChange={(e) => setFormState((s) => ({ ...s, logo_url: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Website URL</label><input className={INPUT_CLS} value={String(formState.website_url ?? "")} onChange={(e) => setFormState((s) => ({ ...s, website_url: e.target.value }))} /></div>
              </div>
              <div><label className={LABEL_CLS}>Description</label><textarea rows={2} className={TEXTAREA_CLS} value={String(formState.description ?? "")} onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))} /></div>
            </>
          )}

          {editorKind === "testimonials" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Author Name *</label><input required className={INPUT_CLS} value={String(formState.author_name ?? "")} onChange={(e) => setFormState((s) => ({ ...s, author_name: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Role</label><input className={INPUT_CLS} value={String(formState.author_role ?? "")} onChange={(e) => setFormState((s) => ({ ...s, author_role: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div><label className={LABEL_CLS}>Company / Origin</label><input className={INPUT_CLS} value={String(formState.company ?? "")} onChange={(e) => setFormState((s) => ({ ...s, company: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>City</label><input className={INPUT_CLS} value={String(formState.city ?? "")} onChange={(e) => setFormState((s) => ({ ...s, city: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Rating (1–5)</label><input type="number" min={1} max={5} className={INPUT_CLS} value={Number(formState.rating ?? 5)} onChange={(e) => setFormState((s) => ({ ...s, rating: Number(e.target.value) }))} /></div>
              </div>
              <div><label className={LABEL_CLS}>Headline (optional)</label><input className={INPUT_CLS} value={String(formState.story_title ?? "")} onChange={(e) => setFormState((s) => ({ ...s, story_title: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Quote *</label><textarea rows={3} required className={TEXTAREA_CLS} value={String(formState.quote ?? "")} onChange={(e) => setFormState((s) => ({ ...s, quote: e.target.value }))} /></div>
            </>
          )}

          {editorKind === "faqs" && (
            <>
              <div><label className={LABEL_CLS}>Question *</label><input required className={INPUT_CLS} value={String(formState.question ?? "")} onChange={(e) => setFormState((s) => ({ ...s, question: e.target.value }))} /></div>
              <div><label className={LABEL_CLS}>Answer *</label><textarea rows={4} required className={TEXTAREA_CLS} value={String(formState.answer ?? "")} onChange={(e) => setFormState((s) => ({ ...s, answer: e.target.value }))} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={LABEL_CLS}>Category</label><input className={INPUT_CLS} value={String(formState.category ?? "")} onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))} /></div>
                <div><label className={LABEL_CLS}>Sort Order</label><input type="number" className={INPUT_CLS} value={Number(formState.sort_order ?? 1)} onChange={(e) => setFormState((s) => ({ ...s, sort_order: Number(e.target.value) }))} /></div>
              </div>
            </>
          )}

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm">
            <input
              type="checkbox"
              checked={Boolean(formState.is_published)}
              onChange={(e) => setFormState((s) => ({ ...s, is_published: e.target.checked }))}
              className="h-4 w-4 accent-[#6B1E2E]"
            />
            <span>Published (visible on live website)</span>
          </label>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button type="button" disabled={saving} onClick={() => setEditorKind(null)} className="wv-btn-secondary px-4 text-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="wv-btn-accent inline-flex items-center gap-2 px-5 text-sm disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{saving ? "Saving…" : "Save"}</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete permanently?"
        description={
          <>
            Remove <strong>{deleteTarget?.label}</strong> permanently from the CMS?
          </>
        }
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleting}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </section>
  );
}
