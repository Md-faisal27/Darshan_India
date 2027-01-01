import React from "react";
import Link from "next/link";
import {
  Camera,
  ChevronDown,
  Headphones,
  Languages,
  MapPin,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArchBackdrop, HeritageDivider } from "@/components/HeritageMotifs";

const GUIDE_CARDS = [
  {
    id: "explore",
    icon: MapPin,
    title: "Explore & Cities",
    body: "Select a city or turn on GPS to see nearby heritage sites. If tall walls or narrow lanes shift your location, choose any landmark directly from the list.",
  },
  {
    id: "audio",
    icon: Headphones,
    title: "Voice Guide & Audio",
    body: "Listen to curated, source-cited stories and ask follow-up questions by voice or text. Push-to-talk avoids background noise; adjust playback speed in Account.",
  },
  {
    id: "translate",
    icon: Languages,
    title: "Live Translate",
    body: "Speak or type to translate phrases across six languages and play them aloud—useful for directions, local shops, and everyday conversations.",
  },
  {
    id: "scan",
    icon: Camera,
    title: "Scan Menus & Signboards",
    body: "Capture a photo or upload an image of a menu or signboard to read and translate it into your chosen language while keeping listed prices clear.",
  },
];

const HELP_FAQ = [
  {
    q: "Do I need an account to listen or use the tools?",
    a: "Yes. Sign in with email and password or Google to play audio stories, use Guide, Translate, Scan, and save your language preferences.",
  },
  {
    q: "How do I find landmarks without turning on GPS?",
    a: "Pick any available city from the city selector in Explore or Guide, or browse cities directly from the Cities page.",
  },
  {
    q: "Can I type instead of speaking in noisy places?",
    a: "Yes. Both Guide and Translate include a text box so you can ask questions or translate silently whenever you prefer.",
  },
  {
    q: "What if the camera does not open in Scan?",
    a: "Allow camera access in your browser settings, or upload a photo directly from your gallery to extract and translate text.",
  },
  {
    q: "How do I switch between English and Hindi?",
    a: "Use the language toggle in the top bar anytime, or change your preference under Account settings.",
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />

      <main id="main-content" className="relative overflow-x-clip">
        {/* Header */}
        <section className="relative mx-auto max-w-4xl px-4 pt-10 pb-8 text-center sm:px-6 sm:pt-16">
          <ArchBackdrop className="absolute top-0 left-1/2 h-[280px] w-[500px] max-w-[130vw] -translate-x-1/2 text-[var(--color-gold)] opacity-[0.18] sm:h-[320px] sm:w-[560px]" />
          <div className="relative z-10">
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-maroon)] sm:text-5xl">
              Help &amp; Privacy
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-espresso-muted)] sm:text-base">
              A calm guide to exploring cities, listening to stories, translating on the go, and managing your data in Darshan.
            </p>
            <HeritageDivider className="mx-auto mt-5 max-w-[180px]" />

            <nav
              aria-label="Help sections"
              className="mt-7 flex flex-wrap items-center justify-center gap-2"
            >
              <a
                href="#features"
                className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] px-4 text-xs font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] hover:text-[var(--color-maroon)]"
              >
                How it works
              </a>
              <a
                href="#account"
                className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] px-4 text-xs font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] hover:text-[var(--color-maroon)]"
              >
                Account &amp; Sign in
              </a>
              <a
                href="#faq"
                className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] px-4 text-xs font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] hover:text-[var(--color-maroon)]"
              >
                Common questions
              </a>
              <a
                href="#privacy"
                className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] px-4 text-xs font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] hover:text-[var(--color-maroon)]"
              >
                Privacy
              </a>
            </nav>
          </div>
        </section>

        <div className="mx-auto max-w-4xl space-y-12 px-4 pb-16 sm:px-6">
          {/* Core Features Grid */}
          <section id="features" aria-labelledby="features-heading" className="scroll-mt-24">
            <h2
              id="features-heading"
              className="text-2xl font-semibold tracking-tight text-[var(--color-maroon)] sm:text-3xl"
            >
              Using Darshan
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {GUIDE_CARDS.map(({ id, icon: Icon, title, body }) => (
                <article key={id} className="wv-card-flat p-5 sm:p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-[var(--color-maroon)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-[var(--color-espresso)]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Account & Sign in */}
          <section id="account" aria-labelledby="account-heading" className="scroll-mt-24">
            <div className="wv-card-flat flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-[var(--color-teal)]">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="account-heading"
                    className="text-xl font-semibold text-[var(--color-espresso)]"
                  >
                    Account &amp; Sign in
                  </h2>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                    Create a free account with email and password or continue with Google. Signing in unlocks audio playback, Guide, Translate, Scan, and synced settings. You can sign out anytime from the top bar or Account page.
                  </p>
                </div>
              </div>
              <Link
                href="/login"
                className="wv-btn-accent inline-flex shrink-0 items-center justify-center px-5 text-sm whitespace-nowrap"
              >
                Sign in
              </Link>
            </div>
          </section>

          {/* Common Questions (collapsed by default) */}
          <section id="faq" aria-labelledby="help-faq-heading" className="scroll-mt-24">
            <h2
              id="help-faq-heading"
              className="text-2xl font-semibold tracking-tight text-[var(--color-maroon)] sm:text-3xl"
            >
              Common questions
            </h2>
            <div className="mt-5 flex flex-col gap-3">
              {HELP_FAQ.map((item) => (
                <details key={item.q} className="group wv-card-flat overflow-hidden">
                  <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-medium text-[var(--color-espresso)] sm:min-h-[56px] sm:gap-4 sm:px-5 sm:py-4 sm:text-base [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-[var(--color-gold)] transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="border-t border-[var(--color-gold)]/35 px-5 py-4 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* Privacy & Data */}
          <section
            id="privacy"
            aria-labelledby="privacy-heading"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--color-gold)]/60 bg-[var(--color-sandstone)] shadow-[var(--shadow-soft)]"
          >
            <div className="wv-jali-bg h-2 w-full bg-[var(--color-teal)]" aria-hidden="true" />
            <div className="p-5 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-[var(--color-teal)]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2
                  id="privacy-heading"
                  className="text-2xl font-semibold tracking-tight text-[var(--color-maroon)]"
                >
                  Privacy &amp; Data
                </h2>
              </div>

              <ul className="mt-5 grid grid-cols-1 gap-3 text-sm leading-relaxed text-[var(--color-espresso-muted)] sm:grid-cols-3">
                <li className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-ivory)]/80 p-4">
                  <strong className="block font-medium text-[var(--color-espresso)]">
                    Voice audio
                  </strong>
                  Raw recordings are not stored by default.
                </li>
                <li className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-ivory)]/80 p-4">
                  <strong className="block font-medium text-[var(--color-espresso)]">
                    Location access
                  </strong>
                  Used strictly while exploring to find nearby landmarks.
                </li>
                <li className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-ivory)]/80 p-4">
                  <strong className="block font-medium text-[var(--color-espresso)]">
                    Full control
                  </strong>
                  Export your data or delete your account permanently anytime.
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/app/account?tab=privacy"
                  className="wv-btn-accent inline-flex min-h-[44px] items-center px-5 text-sm font-medium"
                >
                  Manage Privacy &amp; Data
                </Link>
                <Link
                  href="/cities"
                  className="wv-btn-secondary inline-flex min-h-[44px] items-center px-5 text-sm font-medium"
                >
                  Browse Cities
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
