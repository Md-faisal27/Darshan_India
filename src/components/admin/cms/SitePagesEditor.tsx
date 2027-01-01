"use client";

import React, { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { arrayToLines, linesToArray } from "@/lib/cms-utils";
import type { SiteContent } from "@/types/cms";

type SectionKey = "home" | "about" | "headers" | "contact" | "legal";

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const INPUT_CLS =
  "mt-1 min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm text-[var(--wv-text)]";
const TEXTAREA_CLS =
  "mt-1 w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3 text-sm text-[var(--wv-text)]";
const LABEL_CLS = "block text-xs font-medium text-[var(--wv-text-muted)]";

export function SitePagesEditor({
  initial,
  saving,
  onSave,
}: {
  initial: SiteContent;
  saving: boolean;
  onSave: (patch: Partial<SiteContent>) => Promise<void>;
}) {
  const [section, setSection] = useState<SectionKey>("home");
  const [draft, setDraft] = useState<SiteContent>(initial);
  const [perksText, setPerksText] = useState(() => arrayToLines(initial.careers_perks));

  const setField = <K extends keyof SiteContent>(key: K, val: SiteContent[K]) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const {
      key: _k,
      updated_at: _ua,
      updated_by: _ub,
      ...rest
    } = {
      ...draft,
      careers_perks: linesToArray(perksText),
    };
    void _k;
    void _ua;
    void _ub;
    await onSave(rest);
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "home", label: "Home" },
              { id: "about", label: "About Us" },
              { id: "headers", label: "Page Headers" },
              { id: "contact", label: "Contact" },
              { id: "legal", label: "Privacy & Terms" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[36px] rounded-full border px-3.5 text-xs font-medium transition ${
                section === tab.id
                  ? "border-[var(--color-maroon)] bg-[var(--color-maroon)] text-[var(--color-ivory)]"
                  : "border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="wv-btn-accent inline-flex min-h-[40px] items-center gap-1.5 px-5 text-xs font-medium disabled:opacity-60 sm:text-sm"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          <span>{saving ? "Saving…" : "Save Changes"}</span>
        </button>
      </div>

      {section === "home" && (
        <div className="wv-card-flat space-y-4 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Company Name</label>
              <input className={INPUT_CLS} value={draft.company_name} onChange={(e) => setField("company_name", e.target.value)} />
            </div>
            <div>
              <label className={LABEL_CLS}>Tagline</label>
              <input className={INPUT_CLS} value={draft.tagline} onChange={(e) => setField("tagline", e.target.value)} />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Hero Heading</label>
            <input className={INPUT_CLS} value={draft.home_hero_title} onChange={(e) => setField("home_hero_title", e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Hero Description</label>
            <textarea rows={2} className={TEXTAREA_CLS} value={draft.home_hero_subtitle} onChange={(e) => setField("home_hero_subtitle", e.target.value)} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Primary CTA Label</label>
              <input className={INPUT_CLS} value={draft.home_cta_primary_label} onChange={(e) => setField("home_cta_primary_label", e.target.value)} />
            </div>
            <div>
              <label className={LABEL_CLS}>Secondary CTA Label</label>
              <input className={INPUT_CLS} value={draft.home_cta_secondary_label} onChange={(e) => setField("home_cta_secondary_label", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Home Banner Image URL (or /api/v1/cms/media/...)</label>
              <input className={INPUT_CLS} value={draft.home_hero_banner_url ?? ""} onChange={(e) => setField("home_hero_banner_url", e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className={LABEL_CLS}>Home Video URL (YouTube, Vimeo, or MP4)</label>
              <input className={INPUT_CLS} value={draft.home_hero_video_url ?? ""} onChange={(e) => setField("home_hero_video_url", e.target.value)} placeholder="https://..." />
            </div>
          </div>

          <div className="border-t border-[var(--wv-border)] pt-4 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--color-maroon)]">Vision Section</h3>
            <input className={INPUT_CLS} value={draft.home_vision_title} onChange={(e) => setField("home_vision_title", e.target.value)} placeholder="Vision heading" />
            <textarea rows={2} className={TEXTAREA_CLS} value={draft.home_vision_body} onChange={(e) => setField("home_vision_body", e.target.value)} placeholder="Vision statement" />
          </div>

          <div className="border-t border-[var(--wv-border)] pt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-maroon)]">Unique Selling Points (USPs)</h3>
              <button
                type="button"
                onClick={() =>
                  setField("home_usps", [
                    ...draft.home_usps,
                    { id: uid("usp"), title: "", description: "" },
                  ])
                }
                className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add USP
              </button>
            </div>
            {draft.home_usps.map((usp, i) => (
              <div key={usp.id} className="rounded-xl border border-[var(--wv-border)] bg-[var(--color-ivory)]/60 p-3 space-y-2">
                <div className="flex gap-2">
                  <input
                    className={`${INPUT_CLS} mt-0 flex-1`}
                    placeholder="USP Title"
                    value={usp.title}
                    onChange={(e) => {
                      const next = [...draft.home_usps];
                      next[i] = { ...usp, title: e.target.value };
                      setField("home_usps", next);
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Remove USP"
                    onClick={() => setField("home_usps", draft.home_usps.filter((x) => x.id !== usp.id))}
                    className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-[var(--wv-border)] text-[var(--color-maroon)] hover:bg-[var(--wv-error-bg)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  className={`${TEXTAREA_CLS} mt-0`}
                  placeholder="USP Description"
                  value={usp.description}
                  onChange={(e) => {
                    const next = [...draft.home_usps];
                    next[i] = { ...usp, description: e.target.value };
                    setField("home_usps", next);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "about" && (
        <div className="wv-card-flat space-y-5 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>About Title</label>
              <input className={INPUT_CLS} value={draft.about_hero_title} onChange={(e) => setField("about_hero_title", e.target.value)} />
            </div>
            <div>
              <label className={LABEL_CLS}>Banner Image URL</label>
              <input className={INPUT_CLS} value={draft.about_banner_url ?? ""} onChange={(e) => setField("about_banner_url", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>About Subtitle</label>
            <input className={INPUT_CLS} value={draft.about_hero_subtitle} onChange={(e) => setField("about_hero_subtitle", e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Video URL (optional)</label>
            <input className={INPUT_CLS} value={draft.about_video_url ?? ""} onChange={(e) => setField("about_video_url", e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Company Background</label>
            <textarea rows={4} className={TEXTAREA_CLS} value={draft.about_background} onChange={(e) => setField("about_background", e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Mission</label>
              <textarea rows={3} className={TEXTAREA_CLS} value={draft.about_mission} onChange={(e) => setField("about_mission", e.target.value)} />
            </div>
            <div>
              <label className={LABEL_CLS}>Vision</label>
              <textarea rows={3} className={TEXTAREA_CLS} value={draft.about_vision} onChange={(e) => setField("about_vision", e.target.value)} />
            </div>
          </div>

          {/* Achievements */}
          <div className="border-t border-[var(--wv-border)] pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-maroon)]">Achievements</h3>
              <button
                type="button"
                onClick={() => setField("about_achievements", [...draft.about_achievements, { id: uid("ach"), value: "", label: "" }])}
                className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Stat
              </button>
            </div>
            {draft.about_achievements.map((a, i) => (
              <div key={a.id} className="grid grid-cols-[1fr_1.6fr_auto] gap-2">
                <input
                  className={`${INPUT_CLS} mt-0`}
                  placeholder="60+"
                  value={a.value}
                  onChange={(e) => {
                    const next = [...draft.about_achievements];
                    next[i] = { ...a, value: e.target.value };
                    setField("about_achievements", next);
                  }}
                />
                <input
                  className={`${INPUT_CLS} mt-0`}
                  placeholder="Verified Landmarks"
                  value={a.label}
                  onChange={(e) => {
                    const next = [...draft.about_achievements];
                    next[i] = { ...a, label: e.target.value };
                    setField("about_achievements", next);
                  }}
                />
                <button
                  type="button"
                  aria-label="Remove achievement"
                  onClick={() => setField("about_achievements", draft.about_achievements.filter((x) => x.id !== a.id))}
                  className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[var(--wv-border)] text-[var(--color-maroon)]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Journey Milestones */}
          <div className="border-t border-[var(--wv-border)] pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-maroon)]">Journey Milestones</h3>
              <button
                type="button"
                onClick={() => setField("about_milestones", [...draft.about_milestones, { id: uid("ms"), year: "", title: "", description: "" }])}
                className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Milestone
              </button>
            </div>
            {draft.about_milestones.map((m, i) => (
              <div key={m.id} className="rounded-xl border border-[var(--wv-border)] bg-[var(--color-ivory)]/60 p-3 space-y-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr_auto]">
                  <input
                    className={`${INPUT_CLS} mt-0`}
                    placeholder="Year"
                    value={m.year}
                    onChange={(e) => {
                      const next = [...draft.about_milestones];
                      next[i] = { ...m, year: e.target.value };
                      setField("about_milestones", next);
                    }}
                  />
                  <input
                    className={`${INPUT_CLS} mt-0`}
                    placeholder="Milestone title"
                    value={m.title}
                    onChange={(e) => {
                      const next = [...draft.about_milestones];
                      next[i] = { ...m, title: e.target.value };
                      setField("about_milestones", next);
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Remove milestone"
                    onClick={() => setField("about_milestones", draft.about_milestones.filter((x) => x.id !== m.id))}
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[var(--wv-border)] text-[var(--color-maroon)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  className={`${TEXTAREA_CLS} mt-0`}
                  placeholder="Milestone description"
                  value={m.description}
                  onChange={(e) => {
                    const next = [...draft.about_milestones];
                    next[i] = { ...m, description: e.target.value };
                    setField("about_milestones", next);
                  }}
                />
              </div>
            ))}
          </div>

          {/* Team */}
          <div className="border-t border-[var(--wv-border)] pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-maroon)]">Team Members</h3>
              <button
                type="button"
                onClick={() => setField("about_team", [...draft.about_team, { id: uid("tm"), name: "", role: "", bio: "", image_url: "" }])}
                className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Member
              </button>
            </div>
            {draft.about_team.map((tm, i) => (
              <div key={tm.id} className="rounded-xl border border-[var(--wv-border)] bg-[var(--color-ivory)]/60 p-3 space-y-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    className={`${INPUT_CLS} mt-0`}
                    placeholder="Name"
                    value={tm.name}
                    onChange={(e) => {
                      const next = [...draft.about_team];
                      next[i] = { ...tm, name: e.target.value };
                      setField("about_team", next);
                    }}
                  />
                  <input
                    className={`${INPUT_CLS} mt-0`}
                    placeholder="Role / Title"
                    value={tm.role}
                    onChange={(e) => {
                      const next = [...draft.about_team];
                      next[i] = { ...tm, role: e.target.value };
                      setField("about_team", next);
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Remove team member"
                    onClick={() => setField("about_team", draft.about_team.filter((x) => x.id !== tm.id))}
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[var(--wv-border)] text-[var(--color-maroon)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <input
                  className={`${INPUT_CLS} mt-0`}
                  placeholder="Photo URL (optional)"
                  value={tm.image_url ?? ""}
                  onChange={(e) => {
                    const next = [...draft.about_team];
                    next[i] = { ...tm, image_url: e.target.value };
                    setField("about_team", next);
                  }}
                />
                <textarea
                  rows={2}
                  className={`${TEXTAREA_CLS} mt-0`}
                  placeholder="Short bio"
                  value={tm.bio}
                  onChange={(e) => {
                    const next = [...draft.about_team];
                    next[i] = { ...tm, bio: e.target.value };
                    setField("about_team", next);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "headers" && (
        <div className="wv-card-flat space-y-4 p-4 sm:p-6">
          {(
            [
              ["services_hero_title", "services_hero_subtitle", "Services / Products"],
              ["blog_hero_title", "blog_hero_subtitle", "Blog / Insights"],
              ["careers_hero_title", "careers_hero_subtitle", "Careers"],
              ["partners_hero_title", "partners_hero_subtitle", "Clients & Partners"],
              ["testimonials_hero_title", "testimonials_hero_subtitle", "Testimonials / Reviews"],
              ["faqs_hero_title", "faqs_hero_subtitle", "FAQs"],
            ] as const
          ).map(([titleKey, subKey, label]) => (
            <div key={titleKey} className="grid grid-cols-1 gap-3 border-b border-[var(--wv-border)] pb-4 last:border-b-0 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>{label} Title</label>
                <input className={INPUT_CLS} value={draft[titleKey]} onChange={(e) => setField(titleKey, e.target.value)} />
              </div>
              <div>
                <label className={LABEL_CLS}>{label} Subtitle</label>
                <input className={INPUT_CLS} value={draft[subKey]} onChange={(e) => setField(subKey, e.target.value)} />
              </div>
            </div>
          ))}
          <div>
            <label className={LABEL_CLS}>Careers Perks (one per line)</label>
            <textarea rows={4} className={TEXTAREA_CLS} value={perksText} onChange={(e) => setPerksText(e.target.value)} />
          </div>
        </div>
      )}

      {section === "contact" && (
        <div className="wv-card-flat space-y-4 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Page Title</label>
              <input className={INPUT_CLS} value={draft.contact_hero_title} onChange={(e) => setField("contact_hero_title", e.target.value)} />
            </div>
            <div>
              <label className={LABEL_CLS}>Support Hours</label>
              <input className={INPUT_CLS} value={draft.contact_hours} onChange={(e) => setField("contact_hours", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Page Subtitle</label>
            <input className={INPUT_CLS} value={draft.contact_hero_subtitle} onChange={(e) => setField("contact_hero_subtitle", e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Email</label>
              <input type="email" className={INPUT_CLS} value={draft.contact_email} onChange={(e) => setField("contact_email", e.target.value)} />
            </div>
            <div>
              <label className={LABEL_CLS}>Phone</label>
              <input className={INPUT_CLS} value={draft.contact_phone} onChange={(e) => setField("contact_phone", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Business Address</label>
            <textarea rows={2} className={TEXTAREA_CLS} value={draft.contact_address} onChange={(e) => setField("contact_address", e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Google Maps URL</label>
            <input className={INPUT_CLS} value={draft.contact_map_url ?? ""} onChange={(e) => setField("contact_map_url", e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(["website", "linkedin", "twitter", "instagram"] as const).map((k) => (
              <div key={k}>
                <label className={`${LABEL_CLS} capitalize`}>{k} URL</label>
                <input
                  className={INPUT_CLS}
                  value={draft.social_links?.[k] ?? ""}
                  onChange={(e) =>
                    setField("social_links", { ...draft.social_links, [k]: e.target.value })
                  }
                  placeholder="https://..."
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "legal" && (
        <div className="wv-card-flat space-y-5 p-4 sm:p-6">
          <div>
            <label className={LABEL_CLS}>Effective Date</label>
            <input className={INPUT_CLS} value={draft.legal_effective_date} onChange={(e) => setField("legal_effective_date", e.target.value)} />
          </div>

          {(
            [
              ["privacy_sections", "Privacy Policy Sections"],
              ["terms_sections", "Terms of Service Sections"],
            ] as const
          ).map(([key, title]) => (
            <div key={key} className="border-t border-[var(--wv-border)] pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--color-maroon)]">{title}</h3>
                <button
                  type="button"
                  onClick={() =>
                    setField(key, [...draft[key], { id: uid("leg"), heading: "", body: "" }])
                  }
                  className="wv-btn-secondary inline-flex min-h-[34px] items-center gap-1 px-3 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Section
                </button>
              </div>
              {draft[key].map((sec, i) => (
                <div key={sec.id} className="rounded-xl border border-[var(--wv-border)] bg-[var(--color-ivory)]/60 p-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      className={`${INPUT_CLS} mt-0 flex-1`}
                      placeholder="Section heading"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = [...draft[key]];
                        next[i] = { ...sec, heading: e.target.value };
                        setField(key, next);
                      }}
                    />
                    <button
                      type="button"
                      aria-label="Remove section"
                      onClick={() => setField(key, draft[key].filter((x) => x.id !== sec.id))}
                      className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-[var(--wv-border)] text-[var(--color-maroon)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    className={`${TEXTAREA_CLS} mt-0`}
                    placeholder="Section content"
                    value={sec.body}
                    onChange={(e) => {
                      const next = [...draft[key]];
                      next[i] = { ...sec, body: e.target.value };
                      setField(key, next);
                    }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </form>
  );
}
