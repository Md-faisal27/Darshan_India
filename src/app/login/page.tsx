"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { BrandLogo, BrandWordmark } from "@/components/BrandLogo";
import { ArchBackdrop, HeritageDivider } from "@/components/HeritageMotifs";
import { useApp, type PassStatusInfo, type SessionUser } from "@/components/AppProvider";
import { AlertBanner } from "@/components/ui";
import { apiJson, extractErrorMessage } from "@/lib/api-client";

type AuthMode = "signin" | "signup";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured: "Google Sign-In is currently unavailable.",
  google_cancelled: "Google Sign-In was cancelled.",
  google_state_mismatch: "Security check failed while returning from Google. Please try again.",
  google_token_failed: "Could not complete sign-in with Google. Please try again.",
  google_profile_failed: "Could not fetch your Google profile. Please try again.",
  google_unverified_email: "Please use a Google account with a verified email address.",
  google_failed: "Google Sign-In failed. Please try again.",
};

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { modes, applySession, waitForPendingLogout, showToast } = useApp();

  const rawNext = params.get("next") || "/app";
  const nextPath = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/app";
  const initialMode: AuthMode = params.get("mode") === "signup" ? "signup" : "signin";
  const oauthErrorKey = params.get("error") || "";

  useEffect(() => {
    router.prefetch(nextPath);
  }, [nextPath, router]);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    oauthErrorKey ? OAUTH_ERROR_MESSAGES[oauthErrorKey] || "Sign in failed." : null
  );

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Enter your email address.");
      return;
    }

    if (mode === "signup") {
      if (displayName.trim().length < 2) {
        setError("Enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    } else if (!password) {
      setError("Enter your password.");
      return;
    }

    setBusy(true);
    try {
      await waitForPendingLogout();
      const endpoint = mode === "signup" ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const payload =
        mode === "signup"
          ? { display_name: displayName.trim(), email: trimmedEmail, password }
          : { provider: "password", email: trimmedEmail, password };

      const data = await apiJson<{ user: SessionUser; pass_status?: PassStatusInfo }>(
        endpoint,
        "POST",
        payload
      );
      applySession(data.user, data.pass_status);
      showToast(mode === "signup" ? "Account created! Welcome to Darshan." : "Signed in!", "success");
      router.push(nextPath);
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          mode === "signup" ? "Could not create account." : "Sign in failed."
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleClick = () => {
    setError(null);
    if (!modes.google_oauth) {
      setError(OAUTH_ERROR_MESSAGES.google_not_configured);
      return;
    }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Full browser navigation is required to initiate server-side Google OAuth 2.0.
    window.location.href = `/api/v1/auth/google?next=${encodeURIComponent(nextPath)}`;
  };

  return (
    <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <Navbar />

      <main
        id="main-content"
        className="relative flex min-h-[calc(100dvh-65px)] items-center justify-center overflow-x-clip px-3.5 py-8 sm:px-6 sm:py-10"
      >
        {/* Delicate temple-arch & mandala background motif */}
        <ArchBackdrop className="absolute top-1/2 left-1/2 h-[560px] w-[780px] -translate-x-1/2 -translate-y-1/2 text-[var(--color-gold)] opacity-[0.18]" />

        <div className="relative z-10 grid w-full max-w-[860px] overflow-hidden rounded-2xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] shadow-[var(--shadow-lift)] md:grid-cols-[0.9fr_1.1fr]">
          {/* Left Heritage Emblem Panel (Royal Maroon + subtle jali + borderless logo) */}
          <aside
            aria-hidden="false"
            className="wv-jali-bg relative hidden flex-col items-center justify-center overflow-hidden border-r border-[var(--color-gold)]/45 bg-[var(--color-maroon)] px-8 py-12 text-center md:flex"
          >
            <ArchBackdrop className="absolute inset-x-0 bottom-0 mx-auto h-[340px] w-full text-[var(--color-gold)] opacity-[0.26]" />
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
            {/* Compact brand header on mobile */}
            <div className="mb-5 flex flex-col items-center md:hidden">
              <BrandLogo size={54} />
              <BrandWordmark className="mt-2 text-sm tracking-[0.2em] text-[var(--color-maroon)]" />
            </div>

            <div className="text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-maroon)] sm:text-4xl">
                {mode === "signup" ? "Create account" : "Sign in"}
              </h1>
              <HeritageDivider className="mx-auto mt-3 max-w-[140px]" />
            </div>

            {/* Segmented Mode Toggle */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-6 grid grid-cols-2 gap-1 rounded-full border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                onClick={() => switchMode("signin")}
                className={`min-h-[40px] rounded-full px-2 text-xs font-medium whitespace-nowrap transition sm:text-sm ${
                  mode === "signin"
                    ? "bg-[var(--color-maroon)] text-[var(--color-ivory)] shadow-[var(--shadow-soft)]"
                    : "text-[var(--color-espresso-muted)] hover:text-[var(--color-maroon)]"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => switchMode("signup")}
                className={`min-h-[40px] rounded-full px-2 text-xs font-medium whitespace-nowrap transition sm:text-sm ${
                  mode === "signup"
                    ? "bg-[var(--color-maroon)] text-[var(--color-ivory)] shadow-[var(--shadow-soft)]"
                    : "text-[var(--color-espresso-muted)] hover:text-[var(--color-maroon)]"
                }`}
              >
                Create account
              </button>
            </div>

            {error && (
              <AlertBanner variant="error" onDismiss={() => setError(null)} className="mt-4">
                {error}
              </AlertBanner>
            )}

            {/* Email / Password Form */}
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-name"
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
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-3.5 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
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
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-3.5 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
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
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    required
                    minLength={mode === "signup" ? 8 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "Minimum 8 characters" : "Enter password"}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-11 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--color-espresso-muted)] transition hover:bg-[var(--color-sandstone)] hover:text-[var(--color-maroon)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-confirm"
                    className="block text-xs font-medium tracking-wide text-[var(--color-espresso-muted)]"
                  >
                    Confirm password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold)]"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="min-h-[46px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-sandstone)]/45 pr-3.5 pl-10 text-sm text-[var(--color-espresso)] transition placeholder:text-[var(--color-espresso-muted)]/60 focus:border-[var(--color-maroon)] focus:bg-[var(--color-ivory)]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="wv-btn-accent mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 text-sm font-medium disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <span>{mode === "signup" ? "Create account" : "Sign in"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[var(--color-espresso-muted)]">
              <span className="h-px flex-1 bg-[var(--color-gold)]/45" />
              <span>or</span>
              <span className="h-px flex-1 bg-[var(--color-gold)]/45" />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleClick}
              className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full border border-[var(--color-gold)]/65 bg-[var(--color-sandstone)]/55 text-sm font-medium text-[var(--color-espresso)] transition hover:border-[var(--color-maroon)] hover:bg-[var(--color-sandstone)] disabled:opacity-60"
            >
              <GoogleMark />
              <span>Continue with Google</span>
            </button>

            <p className="mt-5 text-center text-[11px] text-[var(--color-espresso-muted)]">
              <Link
                href="/help#privacy"
                className="underline underline-offset-4 transition hover:text-[var(--color-maroon)]"
              >
                Privacy policy
              </Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-espresso)]">
          <Navbar />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
