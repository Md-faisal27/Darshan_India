"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Tag,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BrandLogo, BrandWordmark } from "@/components/BrandLogo";
import { ArchBackdrop, HeritageDivider } from "@/components/HeritageMotifs";
import { useCmsJson } from "@/components/cms/useCmsData";
import { AlertBanner } from "@/components/ui";
import { DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import { apiJson, extractErrorMessage } from "@/lib/api-client";
import { isSafeHttpOrRelativeUrl } from "@/lib/cms-utils";
import type { SiteContent } from "@/types/cms";

const INPUT_CLASS =
  "min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-3.5 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]";

export default function ContactPage() {
  const { data } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const site = data.site_content;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await apiJson<{ ok: boolean; message?: string }>(
        "/api/v1/cms/contact",
        "POST",
        {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }
      );
      setSuccessMsg(res.message || "Thank you! Your enquiry has been received.");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch (err) {
      setError(extractErrorMessage(err, "Could not send your message."));
    } finally {
      setBusy(false);
    }
  };

  const socialEntries = Object.entries(site.social_links || {}).filter(
    ([, url]) => Boolean(url && isSafeHttpOrRelativeUrl(url))
  );
  const hasContactDetails = Boolean(
    site.contact_email ||
      site.contact_phone ||
      site.contact_address ||
      site.contact_hours ||
      site.contact_map_url ||
      socialEntries.length > 0
  );

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />

      <main
        id="main-content"
        className="relative flex min-h-[calc(100dvh-65px)] items-center justify-center overflow-x-clip px-3.5 py-8 sm:px-6 sm:py-12"
      >
        {/* Delicate temple-arch & mandala background motif */}
        <ArchBackdrop className="absolute top-1/2 left-1/2 h-[560px] w-[780px] -translate-x-1/2 -translate-y-1/2 text-[var(--color-gold)] opacity-[0.18]" />

        <div className="relative z-10 grid w-full max-w-[920px] overflow-hidden rounded-2xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] shadow-[var(--shadow-lift)] md:grid-cols-[0.88fr_1.12fr]">
          {/* Left Heritage Emblem Panel (Royal Maroon + subtle jali + optional CMS details) */}
          <aside className="wv-jali-bg relative hidden flex-col items-center justify-center overflow-hidden border-r border-[var(--color-gold)]/45 bg-[var(--color-maroon)] px-8 py-12 text-center md:flex">
            <ArchBackdrop className="absolute inset-x-0 bottom-0 mx-auto h-[340px] w-full text-[var(--color-gold)] opacity-[0.26]" />
            <div className="relative z-10 flex w-full flex-col items-center">
              <div className="rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] p-3 shadow-[var(--shadow-soft)]">
                <BrandLogo size={88} />
              </div>
              <BrandWordmark className="mt-6 text-2xl tracking-[0.24em] text-[var(--color-ivory)]" />
              <HeritageDivider className="mt-5 w-40 opacity-90" />

              {hasContactDetails && (
                <div className="mt-7 w-full space-y-3 text-left text-xs leading-relaxed text-[var(--color-sandstone)]">
                  {site.contact_email && (
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                      <a
                        href={`mailto:${site.contact_email}`}
                        className="break-all transition hover:text-[var(--color-ivory)] hover:underline"
                      >
                        {site.contact_email}
                      </a>
                    </div>
                  )}
                  {site.contact_phone && (
                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                      <span>{site.contact_phone}</span>
                    </div>
                  )}
                  {site.contact_address && (
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                      <span>{site.contact_address}</span>
                    </div>
                  )}
                  {site.contact_hours && (
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                      <span>{site.contact_hours}</span>
                    </div>
                  )}

                  {site.contact_map_url && isSafeHttpOrRelativeUrl(site.contact_map_url) && (
                    <a
                      href={site.contact_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--color-gold)]/70 px-3.5 text-[11px] font-medium text-[var(--color-ivory)] transition hover:bg-[var(--color-ivory)]/15"
                    >
                      <span>View on Google Maps</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}

                  {socialEntries.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {socialEntries.map(([label, url]) => (
                        <a
                          key={label}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--color-gold)]/45 px-2.5 text-[11px] capitalize text-[var(--color-ivory)] transition hover:bg-[var(--color-ivory)]/15"
                        >
                          <span>{label}</span>
                          <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Right Enquiry Form Panel */}
          <section className="flex flex-col justify-center bg-[var(--color-ivory)] p-5 sm:p-10">
            {/* Compact brand header on mobile */}
            <div className="mb-5 flex flex-col items-center md:hidden">
              <BrandLogo size={54} />
              <BrandWordmark className="mt-2 text-sm tracking-[0.2em] text-[var(--color-maroon)]" />
            </div>

            <div className="text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-maroon)] sm:text-4xl">
                {site.contact_hero_title || "Contact Us"}
              </h1>
              <HeritageDivider className="mx-auto mt-3 max-w-[140px]" />
              {site.contact_hero_subtitle && (
                <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-[var(--color-espresso-muted)] sm:text-sm">
                  {site.contact_hero_subtitle}
                </p>
              )}
            </div>

            {successMsg && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-xl border border-[var(--color-teal)]/30 bg-[var(--wv-success-bg)] p-3.5 text-sm font-medium text-[var(--color-teal)]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <AlertBanner variant="error" onDismiss={() => setError(null)} className="mt-5">
                {error}
              </AlertBanner>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
              {/* Spam honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
                  >
                    Full name
                  </label>
                  <div className="relative mt-1.5">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                      aria-hidden="true"
                    />
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
                  >
                    Email
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                      aria-hidden="true"
                    />
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
                  >
                    Phone (optional)
                  </label>
                  <div className="relative mt-1.5">
                    <Phone
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                      aria-hidden="true"
                    />
                    <input
                      id="contact-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
                  >
                    Subject
                  </label>
                  <div className="relative mt-1.5">
                    <Tag
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                      aria-hidden="true"
                    />
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Support or enquiry"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
                >
                  Message
                </label>
                <div className="relative mt-1.5">
                  <MessageSquare
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[var(--color-gold)]"
                    aria-hidden="true"
                  />
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here…"
                    className="w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 py-3 pr-3.5 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="wv-btn-accent mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 text-sm font-medium disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <span>Send message</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {/* Mobile-only populated contact details */}
            {hasContactDetails && (
              <div className="mt-6 space-y-2 border-t border-[var(--color-gold)]/35 pt-5 text-xs text-[var(--color-espresso-muted)] md:hidden">
                {site.contact_email && (
                  <p className="flex items-center gap-2 break-all">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                    <a href={`mailto:${site.contact_email}`} className="hover:underline">
                      {site.contact_email}
                    </a>
                  </p>
                )}
                {site.contact_phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                    <span>{site.contact_phone}</span>
                  </p>
                )}
                {site.contact_address && (
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                    <span>{site.contact_address}</span>
                  </p>
                )}
                {site.contact_hours && (
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                    <span>{site.contact_hours}</span>
                  </p>
                )}
                {socialEntries.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {socialEntries.map(([label, url]) => (
                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium capitalize text-[var(--color-maroon)] hover:underline"
                      >
                        <span>{label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer showAdmin />
    </div>
  );
}
