"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Globe, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { INITIAL_CITIES } from "@/data/cities";
import type { City } from "@/types/domain";

export default function CitiesPage() {
  const { lang } = useApp();
  const [cities, setCities] = useState<City[]>(INITIAL_CITIES);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/api/v1/cities")
      .then((r) => r.json())
      .then((d: { cities: City[] }) => setCities(d.cities))
      .catch(() => undefined);
  }, []);

  const filtered = filter === "all" ? cities : cities.filter((c) => c.slug === filter);

  return (
    <div className="min-h-screen bg-[var(--wv-bg)] text-[var(--wv-text)]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              {lang === "hi" ? "शहर" : "Cities"}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[var(--wv-text-muted)]">
              Explore curated, human-verified landmarks across {cities.length || 3} heritage {cities.length === 1 ? "city" : "cities"}. Every city supports EN &amp; HI audio guides plus 6-language live translation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-medium capitalize transition ${
                filter === "all"
                  ? "border-[var(--wv-accent)] bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
                  : "border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)]"
              }`}
            >
              All
            </button>
            {cities.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setFilter(c.slug)}
                className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition ${
                  filter === c.slug
                    ? "border-[var(--wv-accent)] bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
                    : "border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)]"
                }`}
              >
                {lang === "hi" ? c.name_hi : c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((city) => (
            <div key={city.id} className="wv-card flex flex-col overflow-hidden">
              <div
                className={`wv-jali-bg flex h-40 flex-col justify-end border-b border-[var(--color-gold)]/45 ${city.hero_gradient} p-5 text-[var(--color-ivory)]`}
              >
                <span className="text-xs uppercase tracking-wider text-white/85">{city.state}</span>
                <h2 className="mt-0.5 text-2xl font-bold text-[var(--color-ivory)]">
                  {lang === "hi" ? city.name_hi : city.name}
                </h2>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-sm text-[var(--wv-text-muted)]">
                  {lang === "hi" ? city.tagline_hi : city.tagline}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--wv-text-muted)]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--wv-surface-elevated)] px-2.5 py-1">
                    <MapPin className="h-3.5 w-3.5 text-[var(--wv-accent)]" aria-hidden="true" />
                    {city.landmark_count ?? 0} landmarks
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--wv-surface-elevated)] px-2.5 py-1">
                    <Globe className="h-3.5 w-3.5 text-[var(--wv-primary-text)]" aria-hidden="true" />
                    6 languages
                  </span>
                </div>

                <Link
                  href={`/cities/${city.slug}`}
                  className="wv-btn-accent mt-6 inline-flex w-full items-center justify-center gap-2 text-sm"
                >
                  <span>View landmarks</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
