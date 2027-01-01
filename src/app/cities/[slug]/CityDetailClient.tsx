"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Navigation, Play, Square } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { speakText, stopSpeaking } from "@/lib/speech";
import type { City, Landmark } from "@/types/domain";

interface CityDetailClientProps {
  initialCity: City;
  initialLandmarks: Landmark[];
}

export function CityDetailClient({ initialCity, initialLandmarks }: CityDetailClientProps) {
  const router = useRouter();
  const { user, lang, speechRate, updatePreferences, showToast } = useApp();
  const isSignedIn = Boolean(user && user.role !== "guest");

  const city = initialCity;
  const landmarks = initialLandmarks;
  const [filterSelection, setFilterSelection] = useState<{ slug: string; category: string }>({
    slug: initialCity.slug,
    category: "all",
  });
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, [initialCity.slug]);

  const slug = city.slug;
  const categoryFilter = filterSelection.slug === slug ? filterSelection.category : "all";
  const setCategoryFilter = (category: string) => setFilterSelection({ slug, category });
  const categories = ["all", ...Array.from(new Set(landmarks.map((l) => l.category)))];
  const visible =
    categoryFilter === "all" ? landmarks : landmarks.filter((l) => l.category === categoryFilter);

  const handlePreview = (lm: Landmark) => {
    if (!isSignedIn) {
      stopSpeaking();
      setPlayingId(null);
      showToast("Please sign in to listen.", "info");
      router.push(`/login?next=${encodeURIComponent(`/cities/${slug}`)}`);
      return;
    }
    if (playingId === lm.id) {
      stopSpeaking();
      setPlayingId(null);
      return;
    }
    setPlayingId(lm.id);
    speakText({
      text: lm.content[lang].audio_script,
      lang,
      rate: speechRate,
      onEnd: () => setPlayingId(null),
      onError: () => setPlayingId(null),
    });
  };

  const handleWalkHere = async (lm: Landmark) => {
    if (!isSignedIn) {
      router.push(`/login?next=${encodeURIComponent(`/app/guide?landmark=${lm.id}`)}`);
      return;
    }
    await updatePreferences({
      demo_location: {
        lat: lm.lat,
        lng: lm.lng,
        label: `${lm.name}, ${city.name}`,
        city_slug: slug,
      },
    });
    router.push("/app/guide");
  };

  return (
    <div className="min-h-screen bg-[var(--wv-bg)] text-[var(--wv-text)]">
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href="/cities"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--wv-text-muted)] hover:text-[var(--wv-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All cities
        </Link>

        <div
          className={`wv-jali-bg mt-4 rounded-2xl border border-[var(--color-gold)]/50 ${city.hero_gradient} p-5 text-[var(--color-ivory)] sm:p-10`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                {city.state}, {city.country} · {landmarks.length} verified landmarks
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[var(--color-ivory)] sm:text-4xl">
                {lang === "hi" ? city.name_hi : city.name}
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-white/90">
                {lang === "hi" ? city.tagline_hi : city.tagline}
              </p>
            </div>
          </div>
        </div>

        {/* Category filter chips */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[38px] rounded-full border px-3.5 text-xs font-medium capitalize transition ${
                categoryFilter === cat
                  ? "border-[var(--wv-accent)] bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
                  : "border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Landmark cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((lm) => {
            const isPlaying = playingId === lm.id;
            return (
              <article key={lm.id} className="wv-card-flat flex flex-col justify-between p-4 sm:p-5">
                <div>
                  <span className="inline-block rounded-full bg-[var(--wv-surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[var(--wv-primary-text)]">
                    {lm.category}
                  </span>
                  <h2 className="mt-2 text-lg font-semibold text-[var(--wv-text)]">
                    {lang === "hi" ? lm.name_hi : lm.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--wv-text-muted)]">{lm.visiting_hours}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handlePreview(lm)}
                    className="wv-btn-secondary inline-flex items-center gap-1.5 px-4 text-xs"
                  >
                    {isPlaying ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Listen
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleWalkHere(lm)}
                    className="wv-btn-primary inline-flex items-center gap-1.5 px-4 text-xs"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    Open in Guide
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
