"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { useApp } from "./AppProvider";
import { BrandLogo, BrandWordmark } from "./BrandLogo";

export { BrandLogo as WayVoiceMark, BrandWordmark };

const COMPANY_LINKS = [
  { href: "/careers", label: "Careers" },
  { href: "/partners", label: "Clients & Partners" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact Us" },
  { href: "/legal", label: "Privacy & Terms" },
  { href: "/help", label: "Help" },
];

export function Navbar() {
  const { lang, toggleLanguage, tr, user } = useApp();
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [dropdownOpenPath, setDropdownOpenPath] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const mobileMenuOpen = menuOpenPath === pathname;
  const companyOpen = dropdownOpenPath === pathname;

  useEffect(() => {
    if (!mobileMenuOpen && !companyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpenPath(null);
        setDropdownOpenPath(null);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpenPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [mobileMenuOpen, companyOpen]);

  const primaryLinks = [
    { href: "/cities", label: tr("navCities") },
    { href: "/services", label: "Services" },
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    ...(PAYMENTS_ENABLED ? [{ href: "/pricing", label: tr("navPricing") }] : []),
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-gold)]/45 bg-[var(--color-ivory)]">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2.5">
          <BrandLogo size={36} />
          <Link
            href="/"
            className="wv-brand-wordmark whitespace-nowrap text-[0.85rem] tracking-[0.08em] text-[var(--color-maroon)] min-[380px]:text-[0.95rem] min-[380px]:tracking-[0.12em] sm:text-[1.1rem] sm:tracking-[0.2em]"
          >
            Darshan
          </Link>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`inline-flex min-h-[42px] items-center rounded-full px-3.5 text-sm font-medium transition ${
                isActive(item.href)
                  ? "bg-[var(--color-sandstone)] text-[var(--color-maroon)]"
                  : "text-[var(--color-espresso)] hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
              }`}
            >
              {item.label}
            </Link>
          ))}

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpenPath((prev) => (prev === pathname ? null : pathname))}
              aria-expanded={companyOpen}
              aria-haspopup="menu"
              className="inline-flex min-h-[42px] items-center gap-1 rounded-full px-3.5 text-sm font-medium text-[var(--color-espresso)] transition hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
            >
              <span>Company</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-gold)] transition-transform ${
                  companyOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {companyOpen && (
              <div
                role="menu"
                className="wv-card absolute top-full right-0 z-50 mt-2 w-52 bg-[var(--color-ivory)] p-1.5 shadow-[var(--shadow-lift)]"
              >
                {COMPANY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setDropdownOpenPath(null)}
                    className={`flex min-h-[40px] items-center rounded-xl px-3 text-sm font-medium transition ${
                      isActive(item.href)
                        ? "bg-[var(--color-sandstone)] text-[var(--color-maroon)]"
                        : "text-[var(--color-espresso)] hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={lang === "en" ? "Switch interface to Hindi" : "Switch interface to English"}
            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full border border-[var(--color-gold)]/60 bg-[var(--color-sandstone)] px-2 text-xs font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] sm:min-h-[42px] sm:gap-1.5 sm:px-3.5 sm:text-sm"
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--color-gold)] sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="sm:hidden">{lang === "en" ? "HI" : "EN"}</span>
            <span className="hidden sm:inline">{lang === "en" ? "हिन्दी" : "EN"}</span>
          </button>

          {!isLoginPage && (
            <Link
              href={user && user.role !== "guest" ? "/app" : "/login"}
              className="wv-btn-accent inline-flex min-h-[38px] items-center px-3 text-xs whitespace-nowrap sm:min-h-[42px] sm:px-5 sm:text-sm"
            >
              {user && user.role !== "guest" ? tr("navHome") : tr("navLogin")}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpenPath((prev) => (prev === pathname ? null : pathname))}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[var(--color-gold)]/60 bg-[var(--color-sandstone)] text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] sm:h-[40px] sm:w-[40px] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="max-h-[75dvh] overflow-y-auto border-t border-[var(--color-gold)]/35 bg-[var(--color-ivory)] px-4 py-3 lg:hidden"
        >
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            <Link
              href="/"
              onClick={() => setMenuOpenPath(null)}
              className="flex min-h-[42px] items-center rounded-xl px-4 text-sm font-medium text-[var(--color-espresso)] hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
            >
              Home
            </Link>
            {[...primaryLinks, ...COMPANY_LINKS].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpenPath(null)}
                className={`flex min-h-[42px] items-center rounded-xl px-4 text-sm font-medium transition ${
                  isActive(item.href)
                    ? "bg-[var(--color-sandstone)] text-[var(--color-maroon)]"
                    : "text-[var(--color-espresso)] hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
