"use client";

import React from "react";
import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/cms/PageHero";
import { useCmsJson } from "@/components/cms/useCmsData";
import { DEFAULT_SITE_CONTENT } from "@/data/cms-defaults";
import type { SiteContent } from "@/types/cms";

export default function LegalPage() {
  const { data } = useCmsJson<{ site_content: SiteContent }>("/api/v1/cms/content", {
    site_content: DEFAULT_SITE_CONTENT,
  });
  const site = data.site_content;

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />
      <main id="main-content">
        <PageHero
          eyebrow="Legal & Policies"
          title="Privacy Policy & Terms of Service"
          subtitle={`Effective date: ${site.legal_effective_date || "January 1, 2027"}`}
        >
          <a href="#privacy" className="wv-btn-accent inline-flex items-center gap-1.5 px-5 text-sm">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Privacy Policy
          </a>
          <a href="#terms" className="wv-btn-secondary inline-flex items-center gap-1.5 px-5 text-sm">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Terms of Service
          </a>
        </PageHero>

        <div className="mx-auto max-w-3xl space-y-12 px-4 pb-16 sm:px-6">
          {/* Privacy Policy */}
          <section id="privacy" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-[var(--color-maroon)]">
              <ShieldCheck className="h-5 w-5 text-[var(--color-teal)]" aria-hidden="true" />
              <h2 className="text-2xl font-semibold sm:text-3xl">Privacy Policy</h2>
            </div>
            {site.privacy_sections.map((section) => (
              <article key={section.id} className="wv-card-flat p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-[var(--color-espresso)]">
                  {section.heading}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                  {section.body}
                </p>
              </article>
            ))}
          </section>

          {/* Terms of Service */}
          <section id="terms" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-[var(--color-maroon)]">
              <FileText className="h-5 w-5 text-[var(--color-gold)]" aria-hidden="true" />
              <h2 className="text-2xl font-semibold sm:text-3xl">Terms of Service</h2>
            </div>
            {site.terms_sections.map((section) => (
              <article key={section.id} className="wv-card-flat p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-[var(--color-espresso)]">
                  {section.heading}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                  {section.body}
                </p>
              </article>
            ))}
          </section>

          <div className="wv-card-flat flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="text-lg font-semibold">Questions about privacy or policies?</h2>
              <p className="text-sm text-[var(--color-espresso-muted)]">
                Contact {site.contact_email || "our support team"} or manage your account data anytime.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/app/account?tab=privacy" className="wv-btn-primary inline-flex items-center px-5 text-sm">
                Manage My Data
              </Link>
              <Link href="/contact" className="wv-btn-secondary inline-flex items-center px-5 text-sm">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer showAdmin />
    </div>
  );
}
