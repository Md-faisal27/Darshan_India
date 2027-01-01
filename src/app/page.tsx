"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play,
  Square,
  Headphones,
  ShieldCheck,
  MapPin,
  Languages,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArchBackdrop, HeritageDivider } from "@/components/HeritageMotifs";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { useApp } from "@/components/AppProvider";
import { INITIAL_CITIES } from "@/data/cities";
import { speakText, stopSpeaking } from "@/lib/speech";
import type { City } from "@/types/domain";

const DEMO_SCRIPT = {
  en: "You're standing at Dashashwamedh Ghat, the liveliest riverfront landing in Varanasi. Tradition says Brahma performed ten horse sacrifices here to welcome Shiva back. Every evening at dusk, priests raise multi-tiered brass lamps in synchronized rhythm during the Ganga Aarti — and if you ask, I can share the timing, etiquette, or translate a menu nearby.",
  hi: "आप दशाश्वमेध घाट पर खड़े हैं — वाराणसी का सबसे जीवंत घाट। परंपरा के अनुसार यहाँ भगवान ब्रह्मा ने दस अश्वमेध यज्ञ किए थे। हर शाम गोधूलि बेला में पुजारी शंखनाद और मंत्रों के बीच पीतल के दीपों से भव्य गंगा आरती करते हैं। कोई भी सवाल पूछिए — मैं प्रमाणित स्रोतों से उत्तर दूँगा।",
};

const FAQ_ITEMS = [
  {
    q: "How is Darshan different from maps or generic chatbots?",
    a: "Darshan combines proximity audio stories, source-cited Q&A, live 6-language translation, and menu reading in one calm voice-first flow.",
  },
  {
    q: "Is there a monthly or yearly subscription?",
    a: PAYMENTS_ENABLED
      ? "No. Choose a Day Pass (₹149 for 24 hours) or a Trip Pack (₹499 for 7 flexible days). Start free with 3 questions."
      : "No — Darshan is currently completely free to use with no subscription or payment required.",
  },
  {
    q: "Does it work with the screen locked?",
    a: "Yes on Chrome for Android using lock-screen or earphone controls. On iPhone, keep the screen dimmed or add Darshan to your home screen for best playback.",
  },
  {
    q: "What happens to my voice recordings and GPS location?",
    a: "Raw voice audio is not stored by default. Location is used only while your session is active, and you can delete your data in one tap.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { user, loadingSession, lang, speechRate, tr } = useApp();
  const isSignedIn = Boolean(user && user.role !== "guest");
  const [playingDemo, setPlayingDemo] = useState(false);
  const [captionIndex, setCaptionIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [cities, setCities] = useState<City[]>(INITIAL_CITIES);
  const autoPlayedRef = useRef(false);

  useEffect(() => {
    fetch("/api/v1/cities")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { cities?: City[] } | null) => {
        if (d?.cities && d.cities.length > 0) setCities(d.cities);
      })
      .catch(() => undefined);
  }, []);

  const totalLandmarks = cities.reduce((sum, c) => sum + (c.landmark_count ?? 20), 0);

  const demoText = DEMO_SCRIPT[lang];

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const startDemo = useCallback(() => {
    setPlayingDemo(true);
    setCaptionIndex(12);
    speakText({
      text: demoText,
      lang,
      rate: speechRate,
      onStart: () => setPlayingDemo(true),
      onBoundary: (idx) => setCaptionIndex(Math.min(demoText.length, idx + 48)),
      onEnd: () => {
        setPlayingDemo(false);
        setCaptionIndex(demoText.length);
      },
      onError: () => setPlayingDemo(false),
    });
  }, [demoText, lang, speechRate]);

  useEffect(() => {
    if (loadingSession || !isSignedIn || autoPlayedRef.current) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("play") !== "demo") return;
    autoPlayedRef.current = true;
    params.delete("play");
    const nextSearch = params.toString();
    window.history.replaceState(null, "", nextSearch ? `/?${nextSearch}` : "/");
    startDemo();
  }, [loadingSession, isSignedIn, startDemo]);

  const handleToggleDemo = () => {
    if (playingDemo) {
      stopSpeaking();
      setPlayingDemo(false);
      setCaptionIndex(0);
      return;
    }
    if (!isSignedIn) {
      router.push(`/login?next=${encodeURIComponent("/?play=demo")}`);
      return;
    }
    startDemo();
  };

  return (
    <div className="min-h-screen bg-[var(--wv-bg)] text-[var(--wv-text)]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-[1120px] overflow-x-clip px-4 sm:px-6">
        {/* Hero */}
        <section className="relative grid grid-cols-1 items-center gap-8 pt-8 pb-12 sm:gap-10 sm:pt-10 sm:pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:pt-16">
          <ArchBackdrop className="absolute -top-6 left-1/2 h-[340px] w-[520px] max-w-[130vw] -translate-x-1/2 text-[var(--color-gold)] opacity-[0.22] sm:h-[420px] sm:w-[640px] lg:left-[26%]" />
          <div className="relative z-10 min-w-0">
            <h1 className="text-[2.1rem] leading-[1.12] font-semibold tracking-tight text-[var(--wv-text)] sm:text-[3rem] lg:text-[3.5rem]">
              {tr("heroTitle")}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--wv-text-muted)] sm:text-lg">
              {PAYMENTS_ENABLED ? tr("heroSubtitle") : tr("heroSubtitleFree")}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={isSignedIn ? "/app/guide" : "/login?next=/app/guide"}
                className="wv-btn-accent inline-flex items-center gap-2 px-6 text-base"
              >
                <span>{PAYMENTS_ENABLED ? tr("tryFree") : tr("navHome")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleToggleDemo}
                aria-pressed={playingDemo}
                className="wv-btn-secondary inline-flex items-center gap-2 px-5 text-sm"
              >
                {playingDemo ? (
                  <>
                    <Square className="h-4 w-4 fill-current text-[var(--wv-accent)]" aria-hidden="true" />
                    <span>{tr("stopDemo")}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current text-[var(--wv-accent)]" aria-hidden="true" />
                    <span>{tr("playDemo")}</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--wv-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--wv-success)]" aria-hidden="true" />
                {PAYMENTS_ENABLED ? "3 free questions as guest" : "Free to use"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--wv-success)]" aria-hidden="true" />
                Curated, human-verified sources
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-[var(--wv-accent)]" aria-hidden="true" />
                Best with earphones
              </span>
            </div>
          </div>

          {/* Interactive Demo Preview Card */}
          <div className="wv-card relative z-10 min-w-0 overflow-hidden p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--wv-warn-bg)] text-[var(--wv-accent)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--wv-text)]">
                    {lang === "hi" ? "दशाश्वमेध घाट, वाराणसी" : "Dashashwamedh Ghat, Varanasi"}
                  </p>
                  <p className="text-xs text-[var(--wv-text-muted)]">
                    28 m away · Audio guide
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleDemo}
                aria-label={playingDemo ? tr("stopDemo") : tr("playDemo")}
                className="wv-btn-accent inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0"
              >
                {playingDemo ? (
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Waveform */}
            <div className="my-5 flex h-10 items-center justify-center gap-1.5" aria-hidden="true">
              {[12, 22, 30, 18, 28, 36, 20, 26, 14, 24, 32, 18, 12].map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: playingDemo ? undefined : `${Math.round(h * 0.55)}px`,
                    animationDelay: `${i * 70}ms`,
                  }}
                  className={`w-1.5 rounded-full transition-all ${
                    playingDemo
                      ? "wv-wave-bar bg-[var(--wv-accent)]"
                      : "bg-[var(--wv-border)]"
                  }`}
                />
              ))}
            </div>

            <div className="rounded-xl bg-[var(--wv-surface-elevated)] p-4">
              <p className="wv-transcript text-[var(--wv-text)]">
                {playingDemo && captionIndex > 0 ? demoText.slice(0, Math.max(captionIndex, 40)) : demoText}
              </p>
            </div>
          </div>
        </section>

        <HeritageDivider className="mx-auto max-w-md py-2" />

        {/* 3-Step Explainer */}
        <section className="py-10 sm:py-12" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="text-2xl font-semibold tracking-tight sm:text-4xl">
            How Darshan works
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
            {[
              { icon: Headphones, title: tr("step1Title"), desc: tr("step1Desc") },
              { icon: ShieldCheck, title: tr("step2Title"), desc: tr("step2Desc") },
              { icon: Languages, title: tr("step3Title"), desc: tr("step3Desc") },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="wv-card-flat p-5 sm:p-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-teal)] text-[var(--color-ivory)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[var(--wv-text)]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--wv-text-muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <HeritageDivider className="mx-auto max-w-md py-2" />

        {/* Pilot Cities */}
        <section className="py-12" aria-labelledby="pilot-cities">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="pilot-cities" className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Curated cities ({cities.length})
              </h2>
              <p className="mt-1 text-sm text-[var(--wv-text-muted)]">
                Human-reviewed landmarks in English and Hindi, plus 6-language translation.
              </p>
            </div>
            <Link
              href="/cities"
              className="text-sm font-semibold text-[var(--wv-primary-text)] hover:underline"
            >
              Browse all {totalLandmarks} landmarks →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((city) => (
              <Link
                key={city.id}
                href={`/cities/${city.slug}`}
                aria-label={`Explore ${lang === "hi" ? city.name_hi : city.name} — ${city.landmark_count ?? 20} curated landmarks`}
                className="group wv-card overflow-hidden transition hover:-translate-y-0.5 hover:border-[var(--wv-accent)]"
              >
                <div
                  className={`wv-jali-bg flex h-36 flex-col justify-end border-b border-[var(--color-gold)]/45 ${city.hero_gradient} p-5 text-[var(--color-ivory)]`}
                >
                  <span className="text-xs font-medium tracking-wider uppercase text-white/85">
                    {city.state}, {city.country}
                  </span>
                  <h3 className="wv-display mt-0.5 text-3xl font-semibold text-[var(--color-ivory)]">
                    {lang === "hi" ? city.name_hi : city.name}
                  </h3>
                </div>
                <div className="p-5">
                  <p className="text-sm text-[var(--wv-text-muted)]">
                    {lang === "hi" ? city.tagline_hi : city.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs font-medium text-[var(--wv-primary-text)]">
                    <span>{city.landmark_count ?? 20} curated landmarks</span>
                    <span className="group-hover:translate-x-0.5 transition">Explore →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Pricing Teaser */}
        {PAYMENTS_ENABLED && (
          <section className="py-12" aria-labelledby="pricing-teaser">
            <div className="text-center">
              <h2 id="pricing-teaser" className="text-2xl font-bold tracking-tight sm:text-3xl">
                {tr("pricingTeaserTitle")}
              </h2>
              <p className="mt-2 text-sm text-[var(--wv-text-muted)]">{tr("noSubscription")}</p>
            </div>

            <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="wv-card border-2 border-[var(--wv-accent)] p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{tr("dayPass")}</h3>
                  <span className="rounded-full bg-[var(--wv-warn-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--wv-warn)]">
                    Popular
                  </span>
                </div>
                <p className="mt-3 text-4xl font-bold">
                  ₹149 <span className="text-sm font-normal text-[var(--wv-text-muted)]">/ 24 hours</span>
                </p>
                <p className="mt-2 text-sm text-[var(--wv-text-muted)]">
                  Unlimited narration, Q&A, translation, and menu scans for a full exploration day.
                </p>
                <Link
                  href="/pricing?plan=DAY"
                  className="wv-btn-accent mt-6 inline-flex w-full items-center justify-center px-5 text-sm"
                >
                  Choose Day Pass
                </Link>
              </div>

              <div className="wv-card-flat p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{tr("tripPack")}</h3>
                  <span className="rounded-full bg-[var(--wv-success-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--wv-success)]">
                    ₹71 / day
                  </span>
                </div>
                <p className="mt-3 text-4xl font-bold">
                  ₹499 <span className="text-sm font-normal text-[var(--wv-text-muted)]">/ 7 days</span>
                </p>
                <p className="mt-2 text-sm text-[var(--wv-text-muted)]">
                  7 flexible 24-hour passes. Unused days wait until you tap Activate on your next stop.
                </p>
                <Link
                  href="/pricing?plan=TRIP7"
                  className="wv-btn-secondary mt-6 inline-flex w-full items-center justify-center px-5 text-sm"
                >
                  Choose Trip Pack
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="mx-auto max-w-3xl py-12" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-6 flex flex-col gap-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="wv-card-flat overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium text-[var(--wv-text)]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[var(--wv-text-muted)] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[var(--wv-border)] px-5 py-4 text-sm leading-relaxed text-[var(--wv-text-muted)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer showAdmin />
    </div>
  );
}
