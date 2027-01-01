"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, LogOut, Mail, ShieldAlert } from "lucide-react";
import { BrandLogo, BrandWordmark } from "@/components/BrandLogo";
import { HeritageDivider } from "@/components/HeritageMotifs";
import { AlertBanner } from "@/components/ui";
import type { SessionUser } from "@/components/AppProvider";

export interface AdminAuthGateProps {
  loading: boolean;
  signingOut: boolean;
  isSignedIn: boolean;
  user: SessionUser | null;
  staffEmail: string;
  staffPassword: string;
  showStaffPassword: boolean;
  authBusy: boolean;
  authError: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onDismissError: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onSwitchAccount: () => void;
}

export function AdminAuthGate({
  loading,
  signingOut,
  isSignedIn,
  user,
  staffEmail,
  staffPassword,
  showStaffPassword,
  authBusy,
  authError,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onDismissError,
  onSubmit,
  onSwitchAccount,
}: AdminAuthGateProps) {
  if (loading || signingOut) {
    return (
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] p-9 text-center shadow-[var(--shadow-lift)]">
        <div className="flex justify-center">
          <BrandLogo size={54} />
        </div>
        <Loader2
          className="mx-auto mt-5 h-6 w-6 animate-spin text-[var(--color-maroon)]"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm text-[var(--color-espresso-muted)]">
          {signingOut ? "Signing out…" : "Checking authorization…"}
        </p>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="relative z-10 grid w-full max-w-[860px] overflow-hidden rounded-2xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] shadow-[var(--shadow-lift)] md:grid-cols-[0.9fr_1.1fr]">
        {/* Left Heritage Emblem Panel */}
        <aside
          aria-hidden="false"
          className="wv-jali-bg relative hidden flex-col items-center justify-center overflow-hidden border-r border-[var(--color-gold)]/45 bg-[var(--color-maroon)] px-8 py-12 text-center md:flex"
        >
          <div className="relative z-10 flex flex-col items-center">
            <div className="rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] p-3 shadow-[var(--shadow-soft)]">
              <BrandLogo size={88} />
            </div>
            <BrandWordmark className="mt-6 text-2xl tracking-[0.24em] text-[var(--color-ivory)]" />
            <HeritageDivider className="mt-5 w-40 opacity-90" />
          </div>
        </aside>

        {/* Right Form Panel */}
        <section className="flex flex-col justify-center bg-[var(--color-ivory)] p-5 sm:p-10">
          <div className="mb-5 flex flex-col items-center md:hidden">
            <BrandLogo size={54} />
            <BrandWordmark className="mt-2 text-sm tracking-[0.2em] text-[var(--color-maroon)]" />
          </div>

          <div className="text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-maroon)] sm:text-4xl">
              Admin Sign in
            </h1>
            <HeritageDivider className="mx-auto mt-3 max-w-[140px]" />
          </div>

          {authError && (
            <AlertBanner variant="error" onDismiss={onDismissError} className="mt-5">
              {authError}
            </AlertBanner>
          )}

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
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
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={staffEmail}
                  onChange={(e) => onEmailChange(e.target.value)}
                  placeholder="staff@example.com"
                  className="min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-3.5 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type={showStaffPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={staffPassword}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  placeholder="Enter password"
                  className="min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-11 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                />
                <button
                  type="button"
                  onClick={onToggleShowPassword}
                  aria-label={showStaffPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--color-espresso-muted)] transition hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
                >
                  {showStaffPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="wv-btn-accent mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 text-sm font-medium disabled:opacity-60"
            >
              {authBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-[var(--color-espresso-muted)]">
            <Link
              href="/"
              className="underline underline-offset-4 transition hover:text-[var(--color-maroon)]"
            >
              Back to Darshan
            </Link>
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full max-w-[520px] overflow-hidden rounded-2xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-center shadow-[var(--shadow-lift)]">
      <div className="wv-jali-bg h-2 w-full bg-[var(--color-maroon)]" aria-hidden="true" />
      <div className="p-6 sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-gold)]/60 bg-[var(--color-sandstone)] text-[var(--color-maroon)]">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-maroon)]">
          403 · Access Denied
        </p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[var(--color-maroon)]">
          Insufficient Permissions
        </h1>
        <HeritageDivider className="mx-auto mt-3 max-w-[140px]" />
        <p className="mt-4 text-sm text-[var(--color-espresso-muted)]">
          Signed in as <strong>{user?.display_name}</strong>
          {user?.email ? ` (${user.email})` : ""} with role{" "}
          <strong className="capitalize">{user?.role}</strong>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onSwitchAccount}
            className="wv-btn-accent inline-flex min-h-[44px] items-center gap-2 px-5 text-sm font-medium"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out &amp; switch account
          </button>
          <Link
            href="/"
            className="wv-btn-secondary inline-flex min-h-[44px] items-center px-5 text-sm font-medium"
          >
            Back to Darshan
          </Link>
        </div>
      </div>
    </div>
  );
}
