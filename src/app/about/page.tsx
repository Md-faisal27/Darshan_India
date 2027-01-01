"use client";

import React from "react";
import Link from "next/link";
import { Compass, Eye, Target } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import { getInitialsBadge } from "@/lib/cms-utils";
import type { SiteContent } from "@/types/cms";

export default function AboutPage() {
  const { data } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const site = data.site_content;

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Our Story"
          title={site.about_hero_title}
          subtitle={site.about_hero_subtitle}
          bannerUrl={site.about_banner_url}
          videoUrl={site.about_video_url}
        >
          <Link href="/services" className="wv-btn-accent inline-flex items-center px-5 text-sm">
            Our Offerings
          </Link>
          <Link href="/contact" className="wv-btn-secondary inline-flex items-center px-5 text-sm">
            Contact Us
          </Link>
        </PageHero>

        <div className="mx-auto max-w-[1120px] space-y-12 px-4 pb-16 sm:px-6">
          {/* Background */}
          <section className="wv-card-flat p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-[var(--color-maroon)]">
              <Compass className="h-5 w-5 text-[var(--color-gold)]" aria-hidden="true" />
              <h2 className="text-2xl font-semibold sm:text-3xl">Company Background</h2>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--color-espresso-muted)] sm:text-base">
              {site.about_background}
            </p>
          </section>

          {/* Mission & Vision */}
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <article className="wv-card p-6 sm:p-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-maroon)] text-[var(--color-ivory)]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold">Our Mission</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-espresso-muted)] sm:text-base">
                {site.about_mission}
              </p>
            </article>

            <article className="wv-card p-6 sm:p-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-teal)] text-[var(--color-ivory)]">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold">Our Vision</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-espresso-muted)] sm:text-base">
                {site.about_vision}
              </p>
            </article>
          </section>

          {/* Achievements */}
          {site.about_achievements.length > 0 && (
            <section aria-labelledby="achievements-heading">
              <h2 id="achievements-heading" className="text-2xl font-semibold sm:text-3xl">
                Achievements &amp; Reach
              </h2>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
                {site.about_achievements.map((ach) => (
                  <div key={ach.id} className="wv-monument-card rounded-2xl p-5 text-center">
                    <p className="wv-display text-3xl font-semibold text-[var(--color-ivory)] sm:text-4xl">
                      {ach.value}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-sandstone)]">{ach.label}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Journey Timeline */}
          {site.about_milestones.length > 0 && (
            <section aria-labelledby="journey-heading">
              <h2 id="journey-heading" className="text-2xl font-semibold sm:text-3xl">
                Our Journey
              </h2>
              <ol className="mt-5 space-y-4 border-l-2 border-[var(--color-gold)]/55 pl-5 sm:pl-7">
                {site.about_milestones.map((m) => (
                  <li key={m.id} className="relative wv-card-flat p-4 sm:p-5">
                    <span
                      aria-hidden="true"
                      className="absolute top-6 -left-[29px] h-3.5 w-3.5 rounded-full border-2 border-[var(--color-ivory)] bg-[var(--color-maroon)] sm:-left-[37px]"
                    />
                    <span className="inline-block rounded-full bg-[var(--color-ivory)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-maroon)]">
                      {m.year}
                    </span>
                    <h3 className="mt-2 text-lg font-semibold text-[var(--color-espresso)]">
                      {m.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-espresso-muted)]">
                      {m.description}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Team */}
          {site.about_team.length > 0 && (
            <section aria-labelledby="team-heading">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 id="team-heading" className="text-2xl font-semibold sm:text-3xl">
                  Meet the Team
                </h2>
                <Link href="/careers" className="text-sm font-semibold text-[var(--color-maroon)] hover:underline">
                  Join our team →
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {site.about_team.map((member) => (
                  <article key={member.id} className="wv-card-flat p-5 sm:p-6">
                    <div className="flex items-center gap-3.5">
                      {member.image_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={member.image_url}
                          alt={member.name}
                          className="h-14 w-14 shrink-0 rounded-xl border border-[var(--color-gold)]/55 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--color-gold)]/60 bg-[var(--color-maroon)] text-base font-bold text-[var(--color-ivory)]">
                          {getInitialsBadge(member.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold text-[var(--color-espresso)]">
                          {member.name}
                        </h3>
                        <p className="text-xs font-medium text-[var(--color-teal)]">{member.role}</p>
                      </div>
                    </div>
                    {member.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                        {member.bio}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
