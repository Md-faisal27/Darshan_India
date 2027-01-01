"use client";

import React, { useMemo, useState } from "react";
import { Briefcase, CheckCircle2, Loader2, MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { AlertBanner, Modal } from "@/components/ui";
import { DEFAULT_CAREERS, DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import { apiJson, extractErrorMessage } from "@/lib/api-client";
import type { CareerOpening, EmploymentType, SiteContent } from "@/types/cms";

export default function CareersPage() {
  const { data: contentData } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const { data: careersData } = useCmsJson<{ openings: CareerOpening[]; perks: string[] }>(
    "/api/v1/cms/careers",
    { openings: DEFAULT_CAREERS, perks: DEFAULT_SITE_CONTENT.careers_perks }
  );

  const [typeFilter, setTypeFilter] = useState<"all" | EmploymentType>("all");
  const [applyTarget, setApplyTarget] = useState<CareerOpening | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [experience, setExperience] = useState("Fresher / Student");
  const [coverLetter, setCoverLetter] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      typeFilter === "all"
        ? careersData.openings
        : careersData.openings.filter((o) => o.employment_type === typeFilter),
    [careersData.openings, typeFilter]
  );

  const openApplication = (job: CareerOpening) => {
    setApplyTarget(job);
    setFormError(null);
    setSubmittedMsg(null);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTarget || busy) return;
    setBusy(true);
    setFormError(null);
    try {
      const res = await apiJson<{ ok: boolean; message?: string }>(
        `/api/v1/cms/careers/${encodeURIComponent(applyTarget.id)}/apply`,
        "POST",
        {
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          portfolio_url: portfolioUrl.trim(),
          experience_years: experience.trim(),
          cover_letter: coverLetter.trim(),
          website,
        }
      );
      setSubmittedMsg(res.message || "Application submitted! Our team will review it shortly.");
      setFullName("");
      setEmail("");
      setPhone("");
      setPortfolioUrl("");
      setExperience("Fresher / Student");
      setCoverLetter("");
      setWebsite("");
    } catch (err) {
      setFormError(extractErrorMessage(err, "Could not submit your application."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Join Us"
          title={contentData.site_content.careers_hero_title}
          subtitle={contentData.site_content.careers_hero_subtitle}
        />

        <div className="mx-auto max-w-[1120px] space-y-10 px-4 pb-16 sm:px-6">
          {/* Perks */}
          {careersData.perks.length > 0 && (
            <section className="wv-card-flat p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-[var(--color-maroon)]">Why work with us</h2>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {careersData.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm text-[var(--color-espresso)]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-teal)]"
                      aria-hidden="true"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Filter Pills (only when openings exist) */}
          {careersData.openings.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(["all", "full-time", "internship", "part-time", "contract"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`min-h-[38px] rounded-full border px-4 text-xs font-medium capitalize transition ${
                    typeFilter === t
                      ? "border-[var(--color-maroon)] bg-[var(--color-maroon)] text-[var(--color-ivory)]"
                      : "border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] text-[var(--color-espresso)]"
                  }`}
                >
                  {t === "all" ? `All Roles (${careersData.openings.length})` : t}
                </button>
              ))}
            </div>
          )}

          {/* Openings List */}
          {visible.length === 0 ? (
            <div className="wv-card-flat p-8 text-center">
              <p className="text-base font-medium text-[var(--color-espresso)]">
                No open positions right now.
              </p>
              <p className="mt-1.5 text-sm text-[var(--color-espresso-muted)]">
                Check back later or reach out through Contact Us.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {visible.map((job) => (
                <article key={job.id} className="wv-card p-5 sm:p-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-full bg-[var(--color-ivory)] px-2.5 py-0.5 font-semibold text-[var(--color-teal)]">
                          {job.department}
                        </span>
                        <span className="rounded-full bg-[var(--color-maroon)] px-2.5 py-0.5 font-semibold capitalize text-[var(--color-ivory)]">
                          {job.employment_type}
                        </span>
                        <span className="inline-flex items-center gap-1 capitalize text-[var(--color-espresso-muted)]">
                          <MapPin className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden="true" />
                          {job.location.toLowerCase().includes(job.work_mode.toLowerCase())
                            ? job.location
                            : `${job.location} (${job.work_mode})`}
                        </span>
                      </div>
                      <h2 className="mt-2.5 text-2xl font-semibold text-[var(--color-maroon)]">
                        {job.title}
                      </h2>
                      <p className="mt-1 text-xs font-medium text-[var(--color-espresso-muted)]">
                        Compensation: {job.compensation}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openApplication(job)}
                      className="wv-btn-accent inline-flex shrink-0 items-center justify-center gap-2 px-5 text-sm"
                    >
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      Apply online
                    </button>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--color-espresso)]">
                    {job.summary}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[var(--color-gold)]/35 pt-4 md:grid-cols-2">
                    {job.responsibilities.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                          Responsibilities
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-espresso-muted)]">
                          {job.responsibilities.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {job.requirements.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                          Requirements
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-espresso-muted)]">
                          {job.requirements.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Online Application Modal */}
        <Modal
          open={Boolean(applyTarget)}
          title={applyTarget ? `Apply — ${applyTarget.title}` : "Apply online"}
          titleId="career-apply-title"
          closeDisabled={busy}
          maxWidthClass="max-w-lg"
          onClose={() => setApplyTarget(null)}
        >
          {submittedMsg ? (
            <div className="space-y-4 py-2 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--color-teal)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--color-espresso)]">{submittedMsg}</p>
              <button
                type="button"
                onClick={() => setApplyTarget(null)}
                className="wv-btn-accent px-6 text-sm"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleApply(e)} className="space-y-3.5">
              {formError && (
                <AlertBanner variant="error" onDismiss={() => setFormError(null)}>
                  {formError}
                </AlertBanner>
              )}

              {/* Spam honeypot (hidden from humans) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="apply-website">Website</label>
                <input
                  id="apply-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="apply-name" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                  Full name *
                </label>
                <input
                  id="apply-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="apply-email" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Email *
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="apply-phone" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Phone *
                  </label>
                  <input
                    id="apply-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="apply-exp" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Experience
                  </label>
                  <input
                    id="apply-exp"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 2 years / Student"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="apply-portfolio" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Resume / Portfolio URL
                  </label>
                  <input
                    id="apply-portfolio"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="apply-note" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                  Why do you want to join? *
                </label>
                <textarea
                  id="apply-note"
                  rows={4}
                  required
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] p-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setApplyTarget(null)}
                  className="wv-btn-secondary px-4 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="wv-btn-accent inline-flex items-center gap-2 px-5 text-sm disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Submit Application
                </button>
              </div>
            </form>
          )}
        </Modal>
      </main>
      <Footer showAdmin />
    </div>
  );
}
