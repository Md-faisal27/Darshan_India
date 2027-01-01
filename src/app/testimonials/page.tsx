"use client";

import React from "react";
import Link from "next/link";
import { Quote } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/cms/PageHero";
import { StarRating } from "@/components/cms/StarRating";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_SITE_CONTENT, DEFAULT_TESTIMONIALS } from "@/data/cms-defaults";
import { getInitialsBadge } from "@/lib/cms-utils";
import type { SiteContent, TestimonialItem } from "@/types/cms";

export default function TestimonialsPage() {
  const { data: contentData } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const { data: tstData } = useCmsJson<{ testimonials: TestimonialItem[] }>(
    "/api/v1/cms/testimonials",
    { testimonials: DEFAULT_TESTIMONIALS }
  );

  const items = tstData.testimonials;
  const avgRating =
    items.length > 0
      ? (items.reduce((sum, t) => sum + t.rating, 0) / items.length).toFixed(1)
      : "—";

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Customer Feedback"
          title={contentData.site_content.testimonials_hero_title}
          subtitle={contentData.site_content.testimonials_hero_subtitle}
        >
          <div className="inline-flex items-center gap-3 rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] px-5 py-2 text-sm">
            <span className="font-bold text-[var(--color-maroon)]">{avgRating} / 5</span>
            <span className="text-[var(--color-espresso-muted)]">
              across {items.length} verified {items.length === 1 ? "review" : "reviews"}
            </span>
          </div>
        </PageHero>

        <div className="mx-auto max-w-[1120px] space-y-8 px-4 pb-16 sm:px-6">
          {items.length === 0 ? (
            <p className="wv-card-flat p-8 text-center text-sm text-[var(--color-espresso-muted)]">
              No reviews published yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {items.map((t) => (
                <article key={t.id} className="wv-card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <StarRating rating={t.rating} />
                      <Quote className="h-5 w-5 text-[var(--color-gold)]" aria-hidden="true" />
                    </div>
                    {t.story_title && (
                      <h2 className="mt-3 text-xl font-semibold text-[var(--color-maroon)]">
                        {t.story_title}
                      </h2>
                    )}
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-espresso)] sm:text-base">
                      “{t.quote}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-t border-[var(--color-gold)]/35 pt-4">
                    {t.avatar_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={t.avatar_url}
                        alt={t.author_name}
                        className="h-11 w-11 rounded-full border border-[var(--color-gold)]/55 object-cover"
                      />
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-xs font-bold text-[var(--color-maroon)]">
                        {getInitialsBadge(t.author_name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--color-espresso)]">
                        {t.author_name}
                      </p>
                      <p className="text-xs text-[var(--color-espresso-muted)]">
                        {[t.author_role, t.company, t.city].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="text-center">
            <Link href="/contact" className="wv-btn-secondary inline-flex items-center px-6 text-sm">
              Share your Darshan experience
            </Link>
          </div>
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
