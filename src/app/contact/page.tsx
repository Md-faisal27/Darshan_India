"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, ExternalLink, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { AlertBanner } from "@/components/ui";
import { DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import { apiJson, extractErrorMessage } from "@/lib/api-client";
import { isSafeHttpOrRelativeUrl } from "@/lib/cms-utils";
import type { SiteContent } from "@/types/cms";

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
      socialEntries.length > 0
  );

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Get in Touch"
          title={site.contact_hero_title}
          subtitle={site.contact_hero_subtitle}
        />

        <div
          className={`mx-auto grid grid-cols-1 gap-6 px-4 pb-16 sm:px-6 ${
            hasContactDetails ? "max-w-[1120px] lg:grid-cols-[0.9fr_1.1fr]" : "max-w-2xl"
          }`}
        >
          {/* Contact Details (shown when filled in via Admin CMS) */}
          {hasContactDetails && (
            <aside className="space-y-4">
              {(site.contact_email || site.contact_phone || site.contact_address || site.contact_hours) && (
                <div className="wv-monument-card wv-jali-bg rounded-2xl p-6 sm:p-7">
                  <h2 className="text-2xl font-semibold">Support &amp; Office</h2>
                  <div className="mt-5 space-y-4 text-sm text-[var(--color-sandstone)]">
                    {site.contact_email && (
                      <div className="flex items-start gap-3">
                        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                        <a href={`mailto:${site.contact_email}`} className="break-all hover:text-[var(--color-ivory)] hover:underline">
                          {site.contact_email}
                        </a>
                      </div>
                    )}
                    {site.contact_phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                        <span>{site.contact_phone}</span>
                      </div>
                    )}
                    {site.contact_address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                        <span>{site.contact_address}</span>
                      </div>
                    )}
                    {site.contact_hours && (
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
                        <span>{site.contact_hours}</span>
                      </div>
                    )}
                  </div>

                  {site.contact_map_url && isSafeHttpOrRelativeUrl(site.contact_map_url) && (
                    <a
                      href={site.contact_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--color-gold)] px-4 text-xs font-medium text-[var(--color-ivory)] transition hover:bg-[var(--color-ivory)]/15"
                    >
                      <span>View on Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              {socialEntries.length > 0 && (
                <div className="wv-card-flat p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                    Connect Online
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {socialEntries.map(([label, url]) => (
                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wv-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3.5 text-xs capitalize"
                      >
                        <span>{label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}

          {/* Enquiry Form */}
          <section className="wv-card p-5 sm:p-8">
            <h2 className="text-2xl font-semibold text-[var(--color-maroon)]">Send an Enquiry</h2>
            <p className="mt-1 text-sm text-[var(--color-espresso-muted)]">
              Reach out for traveler support, city partnerships, press enquiries, or collaborations.
            </p>

            {successMsg && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--wv-success-bg)] p-3.5 text-sm font-medium text-[var(--color-teal)]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <AlertBanner variant="error" onDismiss={() => setError(null)} className="mt-4">
                {error}
              </AlertBanner>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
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
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Full name *
                  </label>
                  <input
                    id="contact-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Phone (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Support / Partnership / Feedback"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] p-3.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="wv-btn-accent inline-flex w-full items-center justify-center gap-2 px-6 text-sm disabled:opacity-60 sm:w-auto"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Send Message</span>
              </button>
            </form>
          </section>
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
