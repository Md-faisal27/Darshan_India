"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Mic, Languages, Camera, User, Globe, Loader2, Lock, LogOut } from "lucide-react";
import { useApp } from "./AppProvider";
import { BrandLogo } from "./BrandLogo";
import { PassStatusChip } from "./PassStatusChip";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loadingSession, signingOut, signOut, lang, toggleLanguage, tr } = useApp();

  const isSignedIn = Boolean(user && user.role !== "guest");
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/app")}`;

  useEffect(() => {
    if (!loadingSession && !isSignedIn && !signingOut) {
      router.replace(loginHref);
    }
  }, [loadingSession, isSignedIn, signingOut, loginHref, router]);

  useEffect(() => {
    if (isSignedIn) {
      router.prefetch("/");
    }
  }, [isSignedIn, router]);

  const bottomTabs = [
    { href: "/app/guide", label: tr("navGuide"), icon: Mic },
    { href: "/app/translate", label: tr("navTranslate"), icon: Languages },
    { href: "/app/scan", label: tr("navScan"), icon: Camera },
    { href: "/app/account", label: tr("navAccount"), icon: User },
  ];

  const desktopLinks = [
    { href: "/app", label: tr("navHome"), icon: Compass },
    { href: "/app/guide", label: tr("navGuide"), icon: Mic },
    { href: "/app/translate", label: tr("navTranslate"), icon: Languages },
    { href: "/app/scan", label: tr("navScan"), icon: Camera },
    { href: "/app/account", label: tr("navAccount"), icon: User },
  ];

  const isActive = (href: string) =>
    href === "/app" ? pathname === "/app" : pathname.startsWith(href);

  if (loadingSession || signingOut || !isSignedIn) {
    return (
      <div className="min-h-dvh bg-[var(--color-ivory)] text-[var(--color-espresso)]">
        <header className="border-b border-[var(--color-gold)]/45 bg-[var(--color-ivory)]">
          <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
            <div className="flex items-center gap-2">
              <BrandLogo size={36} />
              <Link href="/" className="wv-brand-wordmark text-[0.95rem] text-[var(--color-maroon)] sm:text-[1rem]">
                Darshan
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
          <div className="wv-card w-full p-8">
            {loadingSession || signingOut ? (
              <>
                <Loader2
                  className="mx-auto h-7 w-7 animate-spin text-[var(--color-maroon)]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm text-[var(--color-espresso-muted)]">
                  {signingOut ? "Signing out…" : "Checking session…"}
                </p>
              </>
            ) : (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-gold)]/60 bg-[var(--color-ivory)] text-[var(--color-maroon)]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <h1 className="mt-4 text-2xl font-semibold">Sign in required</h1>
                <p className="mt-2 text-sm text-[var(--color-espresso-muted)]">
                  Please sign in to access Guide, Translate, Scan, and your account.
                </p>
                <Link
                  href={loginHref}
                  className="wv-btn-accent mt-6 inline-flex w-full items-center justify-center px-5 text-sm"
                >
                  {tr("navLogin")}
                </Link>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-gold)]/45 bg-[var(--color-ivory)]">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-1.5 px-3 py-2.5 sm:gap-2 sm:px-6 sm:py-3">
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
            <BrandLogo size={36} />
            <Link href="/app" className="hidden wv-brand-wordmark text-[1rem] text-[var(--color-maroon)] sm:inline">
              Darshan
            </Link>
          </div>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <PassStatusChip compact />

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={lang === "en" ? "Switch to Hindi" : "Switch to English"}
              className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--color-gold)]/60 bg-[var(--color-sandstone)] px-2.5 text-xs font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] sm:min-h-[40px] sm:gap-1.5 sm:px-3"
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--color-gold)]" aria-hidden="true" />
              <span>{lang === "en" ? "HI" : "EN"}</span>
            </button>

            <button
              type="button"
              disabled={signingOut}
              onClick={() => void signOut()}
              aria-label={tr("signOut")}
              title={tr("signOut")}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--color-maroon)]/45 bg-[var(--color-ivory)] px-2.5 text-xs font-medium whitespace-nowrap text-[var(--color-maroon)] transition hover:bg-[var(--color-maroon)] hover:text-[var(--color-ivory)] disabled:opacity-60 min-[360px]:px-3 sm:min-h-[40px] sm:px-3.5"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden min-[360px]:inline">{tr("signOut")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Frame */}
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-6 px-3.5 pt-4 pb-28 sm:gap-8 sm:px-6 sm:pt-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:pb-14">
        {/* Desktop Side Rail */}
        <aside className="hidden flex-col gap-5 lg:flex">
          <nav aria-label="Workspace navigation" className="flex flex-col gap-1.5">
            {desktopLinks.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition ${
                    active
                      ? "border border-[var(--color-gold)]/55 bg-[var(--color-maroon)] text-[var(--color-ivory)] shadow-[var(--shadow-soft)]"
                      : "text-[var(--color-espresso)] hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-[var(--color-ivory)]" : "text-[var(--color-gold)]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Active Screen */}
        <main id="main-content" className="min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile tabs"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-gold)]/50 bg-[var(--color-sandstone)] lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {bottomTabs.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium transition sm:text-[11px] ${
                  active ? "text-[var(--color-maroon)]" : "text-[var(--color-espresso-muted)]"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
