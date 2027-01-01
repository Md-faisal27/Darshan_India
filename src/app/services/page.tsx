"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CmsMedia } from "@/components/cms/CmsMedia";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import type { ServiceItem, ServiceKind, SiteContent } from "@/types/cms";

export default function ServicesPage() {
  const { data: contentData } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const { data: srvData } = useCmsJson<{ services: ServiceItem[] }>("/api/v1/cms/services", {
    services: DEFAULT_SERVICES,
  });

  const [filter, setFilter] = useState<"all" | ServiceKind>("all");
  const filtered =
    filter === "all" ? srvData.services : srvData.services.filter((s) => s.kind === filter);

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Offerings"
          title={contentData.site_content.services_hero_title}
          subtitle={contentData.site_content.services_hero_subtitle}
        />

        <div className="mx-auto max-w-[1120px] space-y-8 px-4 pb-16 sm:px-6">
          <div className="flex flex-wrap justify-center gap-2">
            {(["all", "product", "service", "solution"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setFilter(kind)}
                className={`min-h-[40px] rounded-full border px-4 text-xs font-medium capitalize transition sm:text-sm ${
                  filter === kind
                    ? "border-[var(--color-maroon)] bg-[var(--color-maroon)] text-[var(--color-ivory)]"
                    : "border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] text-[var(--color-espresso)]"
                }`}
              >
                {kind === "all" ? "All Offerings" : `${kind}s`}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="wv-card-flat p-8 text-center text-sm text-[var(--color-espresso-muted)]">
              No offerings published in this category yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filtered.map((srv) => (
                <article key={srv.id} className="wv-card flex flex-col justify-between p-5 sm:p-7">
                  <div>
                    {(srv.image_url || srv.video_url) && (
                      <CmsMedia
                        imageUrl={srv.image_url}
                        videoUrl={srv.video_url}
                        alt={srv.title}
                        className="mb-5"
                      />
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[var(--color-ivory)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                          {srv.kind}
                        </span>
                        {srv.badge && (
                          <span className="rounded-full bg-[var(--color-maroon)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-ivory)]">
                            {srv.badge}
                          </span>
                        )}
                      </div>
                      {srv.price_label && (
                        <span className="text-sm font-semibold text-[var(--color-maroon)]">
                          {srv.price_label}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-2xl font-semibold text-[var(--color-maroon)]">
                      {srv.title}
                    </h2>
                    {srv.subtitle && (
                      <p className="mt-1 text-sm font-medium text-[var(--color-espresso)]">
                        {srv.subtitle}
                      </p>
                    )}
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                      {srv.description}
                    </p>

                    {srv.features.length > 0 && (
                      <ul className="mt-5 space-y-2 border-t border-[var(--color-gold)]/35 pt-4">
                        {srv.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-sm text-[var(--color-espresso)]">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-teal)]"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-2">
                    <Link
                      href={srv.cta_href || "/contact"}
                      className="wv-btn-accent inline-flex items-center gap-2 px-5 text-sm"
                    >
                      <span>{srv.cta_label || "Learn more"}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="wv-card-flat flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="text-xl font-semibold">Need a custom heritage city or museum rollout?</h2>
              <p className="mt-1 text-sm text-[var(--color-espresso-muted)]">
                Talk with our partnerships desk for tailored audio packs and editorial onboarding.
              </p>
            </div>
            <Link href="/contact" className="wv-btn-primary inline-flex shrink-0 items-center px-6 text-sm">
              Request a Proposal
            </Link>
          </div>
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
