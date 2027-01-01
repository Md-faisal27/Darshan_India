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
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Quote,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArchBackdrop, HeritageDivider } from "@/components/HeritageMotifs";
import { CmsMedia } from "@/components/cms/CmsMedia";
import { FaqAccordion } from "@/components/cms/FaqAccordion";
import { StarRating } from "@/components/cms/StarRating";
import { useCmsJson } from "@/components/cms/useCmsData";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CAREERS,
  DEFAULT_FAQS,
  DEFAULT_PARTNERS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TESTIMONIALS,
} from "@/data/cms-defaults";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { getInitialsBadge } from "@/lib/cms-utils";
import { useApp } from "@/components/AppProvider";
import { INITIAL_CITIES } from "@/data/cities";
import { speakText, stopSpeaking } from "@/lib/speech";
import type { PublicCmsBundle } from "@/types/cms";
import type { City } from "@/types/domain";

const DEMO_SCRIPT = {
  en: "You're standing at Dashashwamedh Ghat, the liveliest riverfront landing in Varanasi. Tradition says Brahma performed ten horse sacrifices here to welcome Shiva back. Every evening at dusk, priests raise multi-tiered brass lamps in synchronized rhythm during the Ganga Aarti — and if you ask, I can share the timing, etiquette, or translate a menu nearby.",
  hi: "आप दशाश्वमेध घाट पर खड़े हैं — वाराणसी का सबसे जीवंत घाट। परंपरा के अनुसार यहाँ भगवान ब्रह्मा ने दस अश्वमेध यज्ञ किए थे। हर शाम गोधूलि बेला में पुजारी शंखनाद और मंत्रों के बीच पीतल के दीपों से भव्य गंगा आरती करते हैं। कोई भी सवाल पूछिए — मैं प्रमाणित स्रोतों से उत्तर दूँगा।",
};

const DEFAULT_CMS_BUNDLE: PublicCmsBundle = {
  site_content: DEFAULT_SITE_CONTENT,
  services: DEFAULT_SERVICES,
  partners: DEFAULT_PARTNERS,
  testimonials: DEFAULT_TESTIMONIALS,
  faqs: DEFAULT_FAQS,
  recent_posts: DEFAULT_BLOG_POSTS,
  careers_count: DEFAULT_CAREERS.length,
};

export default function LandingPage() {
  const router = useRouter();
  const { user, loadingSession, lang, speechRate, tr } = useApp();
  const isSignedIn = Boolean(user && user.role !== "guest");
  const [playingDemo, setPlayingDemo] = useState(false);
  const [captionIndex, setCaptionIndex] = useState(0);
  const [cities, setCities] = useState<City[]>(INITIAL_CITIES);
  const autoPlayedRef = useRef(false);

  const { data: cms } = useCmsJson<PublicCmsBundle>("/api/v1/cms/site", DEFAULT_CMS_BUNDLE);
  const site = cms.site_content;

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
    const timer = window.setTimeout(() => startDemo(), 0);
    return () => window.clearTimeout(timer);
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

  const heroTitle = lang === "hi" ? tr("heroTitle") : site.home_hero_title || tr("heroTitle");
  const heroSubtitle =
    lang === "hi"
      ? PAYMENTS_ENABLED
        ? tr("heroSubtitle")
        : tr("heroSubtitleFree")
      : site.home_hero_subtitle || (PAYMENTS_ENABLED ? tr("heroSubtitle") : tr("heroSubtitleFree"));

  const uspIcons = [Headphones, ShieldCheck, Languages, Sparkles];

  return (
    <div className="min-h-screen bg-[var(--wv-bg)] text-[var(--wv-text)]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-[1120px] overflow-x-clip px-4 sm:px-6">
        {/* Hero */}
        <section className="relative grid grid-cols-1 items-center gap-8 pt-8 pb-12 sm:gap-10 sm:pt-10 sm:pb-14 lg:grid-cols-[1.15fr_0.85fr] lg:pt-16">
          <ArchBackdrop className="absolute -top-6 left-1/2 h-[340px] w-[520px] max-w-[130vw] -translate-x-1/2 text-[var(--color-gold)] opacity-[0.22] sm:h-[420px] sm:w-[640px] lg:left-[26%]" />
          <div className="relative z-10 min-w-0">
            <h1 className="text-[2.1rem] leading-[1.12] font-semibold tracking-tight text-[var(--wv-text)] sm:text-[3rem] lg:text-[3.4rem]">
              {heroTitle}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--wv-text-muted)] sm:text-lg">
              {heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={isSignedIn ? "/app/guide" : "/login?next=/app/guide"}
                className="wv-btn-accent inline-flex items-center gap-2 px-6 text-base"
              >
                <span>
                  {PAYMENTS_ENABLED
                    ? tr("tryFree")
                    : lang === "hi"
                      ? tr("navHome")
                      : site.home_cta_primary_label || tr("navHome")}
                </span>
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
                    <span>
                      {lang === "hi" ? tr("playDemo") : site.home_cta_secondary_label || tr("playDemo")}
                    </span>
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
                  <p className="text-xs text-[var(--wv-text-muted)]">28 m away · Audio guide</p>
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

            <div className="my-5 flex h-10 items-center justify-center gap-1.5" aria-hidden="true">
              {[12, 22, 30, 18, 28, 36, 20, 26, 14, 24, 32, 18, 12].map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: playingDemo ? undefined : `${Math.round(h * 0.55)}px`,
                    animationDelay: `${i * 70}ms`,
                  }}
                  className={`w-1.5 rounded-full transition-all ${
                    playingDemo ? "wv-wave-bar bg-[var(--wv-accent)]" : "bg-[var(--wv-border)]"
                  }`}
                />
              ))}
            </div>

            <div className="rounded-xl bg-[var(--wv-surface-elevated)] p-4">
              <p className="wv-transcript text-[var(--wv-text)]">
                {playingDemo && captionIndex > 0
                  ? demoText.slice(0, Math.max(captionIndex, 40))
                  : demoText}
              </p>
            </div>
          </div>
        </section>

        {/* Optional Admin-managed Home Banner / Video */}
        {(site.home_hero_banner_url || site.home_hero_video_url) && (
          <section className="pb-10">
            <CmsMedia
              imageUrl={site.home_hero_banner_url}
              videoUrl={site.home_hero_video_url}
              alt={site.company_name}
            />
          </section>
        )}

        <HeritageDivider className="mx-auto max-w-md py-2" />

        {/* Vision & USPs (CMS-managed) */}
        <section className="py-10 sm:py-12" aria-labelledby="vision-heading">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-teal)]">
              Our Vision
            </p>
            <h2 id="vision-heading" className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-4xl">
              {site.home_vision_title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--wv-text-muted)] sm:text-base">
              {site.home_vision_body}
            </p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
            {site.home_usps.map((usp, idx) => {
              const Icon = uspIcons[idx % uspIcons.length];
              return (
                <div key={usp.id} className="wv-card-flat p-5 sm:p-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-teal)] text-[var(--color-ivory)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[var(--wv-text)]">{usp.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--wv-text-muted)]">
                    {usp.description}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/about" className="wv-btn-secondary inline-flex items-center gap-1.5 px-5 text-sm">
              <span>About our journey</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/services" className="wv-btn-primary inline-flex items-center gap-1.5 px-5 text-sm">
              <span>Explore Services &amp; Products</span>
            </Link>
          </div>
        </section>

        <HeritageDivider className="mx-auto max-w-md py-2" />

        {/* Key Offerings Preview */}
        {cms.services.length > 0 && (
          <section className="py-10 sm:py-12" aria-labelledby="offerings-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="offerings-heading" className="text-2xl font-semibold tracking-tight sm:text-4xl">
                  Key Offerings
                </h2>
                <p className="mt-1 text-sm text-[var(--wv-text-muted)]">
                  Products and services designed for travelers and heritage partners.
                </p>
              </div>
              <Link href="/services" className="text-sm font-semibold text-[var(--wv-primary-text)] hover:underline">
                View all offerings →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cms.services.slice(0, 4).map((srv) => (
                <article key={srv.id} className="wv-card-flat flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[var(--color-ivory)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                        {srv.kind}
                      </span>
                      {srv.price_label && (
                        <span className="text-xs font-semibold text-[var(--color-maroon)]">
                          {srv.price_label}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-[var(--wv-text)]">{srv.title}</h3>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--wv-text-muted)]">
                      {srv.subtitle || srv.description}
                    </p>
                  </div>
                  <Link
                    href={srv.cta_href || "/services"}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-maroon)] hover:underline"
                  >
                    <span>{srv.cta_label || "Learn more"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        <HeritageDivider className="mx-auto max-w-md py-2" />

        {/* Pilot Cities */}
        <section className="py-10 sm:py-12" aria-labelledby="pilot-cities">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="pilot-cities" className="text-2xl font-semibold tracking-tight sm:text-4xl">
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
                    <span className="transition group-hover:translate-x-0.5">Explore →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Partners Strip */}
        {cms.partners.length > 0 && (
          <section className="py-10" aria-labelledby="home-partners">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="home-partners" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Trusted by Clients &amp; Partners
              </h2>
              <Link href="/partners" className="text-sm font-semibold text-[var(--wv-primary-text)] hover:underline">
                Meet all partners →
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {cms.partners.slice(0, 4).map((p) => (
                <div key={p.id} className="wv-card-flat flex flex-col items-center p-4 text-center">
                  {p.logo_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={p.logo_url} alt={p.name} className="h-10 max-w-[120px] object-contain" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-xs font-bold text-[var(--color-maroon)]">
                      {getInitialsBadge(p.name)}
                    </span>
                  )}
                  <p className="mt-2.5 text-sm font-semibold text-[var(--wv-text)]">{p.name}</p>
                  <p className="text-[11px] capitalize text-[var(--wv-text-muted)]">{p.kind}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Testimonials Preview */}
        {cms.testimonials.length > 0 && (
          <section className="py-10" aria-labelledby="home-testimonials">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="home-testimonials" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Traveler &amp; Partner Stories
              </h2>
              <Link href="/testimonials" className="text-sm font-semibold text-[var(--wv-primary-text)] hover:underline">
                Read all reviews →
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {cms.testimonials.slice(0, 3).map((t) => (
                <article key={t.id} className="wv-card-flat flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <StarRating rating={t.rating} />
                      <Quote className="h-4 w-4 text-[var(--color-gold)]" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--wv-text)]">
                      “{t.quote}”
                    </p>
                  </div>
                  <div className="mt-4 border-t border-[var(--color-gold)]/30 pt-3">
                    <p className="text-sm font-semibold text-[var(--color-maroon)]">{t.author_name}</p>
                    <p className="text-xs text-[var(--wv-text-muted)]">
                      {[t.author_role, t.company || t.city].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Pricing Teaser (when payments enabled) */}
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
                <h3 className="text-lg font-bold">{tr("dayPass")}</h3>
                <p className="mt-3 text-4xl font-bold">
                  ₹149 <span className="text-sm font-normal text-[var(--wv-text-muted)]">/ 24 hours</span>
                </p>
                <Link
                  href="/pricing?plan=DAY"
                  className="wv-btn-accent mt-6 inline-flex w-full items-center justify-center px-5 text-sm"
                >
                  Choose Day Pass
                </Link>
              </div>
              <div className="wv-card-flat p-6">
                <h3 className="text-lg font-bold">{tr("tripPack")}</h3>
                <p className="mt-3 text-4xl font-bold">
                  ₹499 <span className="text-sm font-normal text-[var(--wv-text-muted)]">/ 7 days</span>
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

        {/* FAQs (collapsed by default) */}
        <section className="mx-auto max-w-3xl py-10 sm:py-12" aria-labelledby="faq-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Frequently asked questions
            </h2>
            <Link href="/faqs" className="text-sm font-semibold text-[var(--wv-primary-text)] hover:underline">
              All FAQs →
            </Link>
          </div>
          <FaqAccordion items={cms.faqs.slice(0, 4)} />
        </section>

        {/* Bottom CTA */}
        <section className="wv-monument-card wv-jali-bg my-8 rounded-2xl p-6 text-center sm:p-10">
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Partner with us or ask a question
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-sandstone)]">
            Explore open roles and internships, collaborate on a heritage city pack, or reach our support desk directly.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--color-ivory)] px-6 text-sm font-medium text-[var(--color-maroon)] transition hover:bg-[var(--color-sandstone)]"
            >
              Contact Us
            </Link>
            <Link
              href="/careers"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--color-gold)] px-6 text-sm font-medium text-[var(--color-ivory)] transition hover:bg-[var(--color-ivory)]/15"
            >
              View Careers ({cms.careers_count})
            </Link>
          </div>
        </section>
      </main>

      <Footer showAdmin />
    </div>
  );
}
