"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_PARTNERS, DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import { getInitialsBadge, isSafeHttpOrRelativeUrl } from "@/lib/cms-utils";
import type { PartnerItem, PartnerKind, SiteContent } from "@/types/cms";

export default function PartnersPage() {
  const { data: contentData } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const { data: partnerData } = useCmsJson<{ partners: PartnerItem[] }>("/api/v1/cms/partners", {
    partners: DEFAULT_PARTNERS,
  });

  const [filter, setFilter] = useState<"all" | PartnerKind>("all");
  const visible =
    filter === "all"
      ? partnerData.partners
      : partnerData.partners.filter((p) => p.kind === filter);

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Collaborations"
          title={contentData.site_content.partners_hero_title}
          subtitle={contentData.site_content.partners_hero_subtitle}
        />

        <div className="mx-auto max-w-[1120px] space-y-8 px-4 pb-16 sm:px-6">
          {partnerData.partners.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {(["all", "client", "partner", "alliance"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  className={`min-h-[38px] rounded-full border px-4 text-xs font-medium capitalize transition ${
                    filter === k
                      ? "border-[var(--color-maroon)] bg-[var(--color-maroon)] text-[var(--color-ivory)]"
                      : "border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] text-[var(--color-espresso)]"
                  }`}
                >
                  {k === "all" ? "All Collaborators" : `${k}s`}
                </button>
              ))}
            </div>
          )}

          {visible.length === 0 ? (
            <p className="wv-card-flat p-8 text-center text-sm text-[var(--color-espresso-muted)]">
              No clients or partners listed yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p) => (
                <article key={p.id} className="wv-card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      {p.logo_url && isSafeHttpOrRelativeUrl(p.logo_url) ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={p.logo_url}
                          alt={`${p.name} logo`}
                          className="h-12 max-w-[140px] object-contain"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-gold)]/60 bg-[var(--color-ivory)] text-sm font-bold text-[var(--color-maroon)]">
                          {getInitialsBadge(p.name)}
                        </div>
                      )}
                      <span className="rounded-full bg-[var(--color-ivory)] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[var(--color-teal)]">
                        {p.kind}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-semibold text-[var(--color-maroon)]">
                      {p.name}
                    </h2>
                    <p className="text-xs font-medium text-[var(--color-espresso-muted)]">
                      {p.category}
                    </p>
                    {p.description && (
                      <p className="mt-3 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                        {p.description}
                      </p>
                    )}
                  </div>

                  {p.website_url && isSafeHttpOrRelativeUrl(p.website_url) && (
                    <a
                      href={p.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-maroon)] hover:underline"
                    >
                      <span>Visit website</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}

          <div className="wv-card-flat p-6 text-center sm:p-8">
            <h2 className="text-2xl font-semibold">Interested in partnering with Darshan?</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-espresso-muted)]">
              We collaborate with hotels, tourism departments, archives, and guide collectives across India.
            </p>
            <Link href="/contact" className="wv-btn-accent mt-5 inline-flex items-center px-6 text-sm">
              Start a Conversation
            </Link>
          </div>
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
