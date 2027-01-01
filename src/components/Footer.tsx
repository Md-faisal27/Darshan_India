"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { BrandLogo } from "./BrandLogo";

export function Footer({ showAdmin = false }: { showAdmin?: boolean }) {
  const { tr } = useApp();

  return (
    <footer className="mt-20 border-t border-[var(--color-gold)]/55 bg-[var(--color-teal)] text-[var(--color-ivory)]">
      <div className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 flex flex-col gap-2.5 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={40} />
              <Link href="/" className="wv-brand-wordmark text-[1.08rem] text-[var(--color-ivory)]">
                Darshan
              </Link>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[var(--color-sandstone)]">
              {tr("footerNote")}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EFE4D2]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-sandstone)]">
              <li><Link href="/" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Home</Link></li>
              <li><Link href="/cities" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">{tr("navCities")}</Link></li>
              <li><Link href="/services" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Services &amp; Products</Link></li>
              <li><Link href="/blog" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Blog &amp; Insights</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EFE4D2]">
              Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-sandstone)]">
              <li><Link href="/about" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">About Us</Link></li>
              <li><Link href="/careers" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Careers</Link></li>
              <li><Link href="/partners" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Clients &amp; Partners</Link></li>
              <li><Link href="/testimonials" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Testimonials</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EFE4D2]">
              Support &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-sandstone)]">
              <li><Link href="/contact" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Contact Us</Link></li>
              <li><Link href="/faqs" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">FAQs</Link></li>
              <li><Link href="/help" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Help Center</Link></li>
              <li><Link href="/legal" className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4">Privacy &amp; Terms</Link></li>
              {showAdmin && (
                <li>
                  <Link
                    href="/admin"
                    aria-label={tr("navAdmin")}
                    className="hover:text-[var(--color-ivory)] hover:underline underline-offset-4"
                  >
                    {tr("navAdmin")}
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-gold)]/30 pt-5 text-xs text-[var(--color-sandstone)]/90">
          <span>© {new Date().getFullYear()} Darshan. All rights reserved.</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/legal#privacy" className="hover:text-[var(--color-ivory)] hover:underline">Privacy Policy</Link>
            <Link href="/legal#terms" className="hover:text-[var(--color-ivory)] hover:underline">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
