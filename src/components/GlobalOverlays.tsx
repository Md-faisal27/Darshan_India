"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, Info, WifiOff, X, Crown } from "lucide-react";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { useApp } from "./AppProvider";

export function GlobalOverlays() {
  const { toasts, dismissToast, isOffline, paywallOpen, paywallReason, closePaywall } = useApp();

  return (
    <>
      {isOffline && (
        <div
          role="status"
          className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-[var(--color-teal)] px-4 py-2 text-center text-xs font-medium text-[var(--color-ivory)]"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Offline mode — downloaded city packs remain playable; live Q&A needs signal.</span>
        </div>
      )}

      {/* Toast Tray */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] z-50 flex flex-col gap-2 sm:right-4 sm:left-auto sm:w-full sm:max-w-sm lg:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] px-4 py-3 text-sm text-[var(--wv-text)] shadow-xl"
          >
            {toast.tone === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--wv-success)]" aria-hidden="true" />
            ) : toast.tone === "error" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--wv-error)]" aria-hidden="true" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-[var(--wv-primary-text)]" aria-hidden="true" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {/* Paywall Sheet */}
      {PAYMENTS_ENABLED && paywallOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="paywall-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B2118]/50 p-0 sm:items-center sm:p-4"
        >
          <div className="wv-card safe-bottom max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--wv-warn-bg)] text-[var(--wv-accent)]">
                  <Crown className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 id="paywall-title" className="text-xl font-bold text-[var(--wv-text)]">
                  Keep walking with Darshan
                </h2>
              </div>
              <button
                type="button"
                onClick={closePaywall}
                aria-label="Close upgrade sheet"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm text-[var(--wv-text-muted)]">{paywallReason}</p>

            <div className="mt-5 grid gap-3">
              <Link
                href="/pricing?plan=DAY"
                onClick={closePaywall}
                className="flex items-center justify-between rounded-2xl border-2 border-[var(--wv-accent)] bg-[var(--wv-surface-elevated)] p-4 transition hover:brightness-105"
              >
                <div>
                  <p className="font-semibold text-[var(--wv-text)]">Day Pass (24 hours)</p>
                  <p className="text-xs text-[var(--wv-text-muted)]">
                    Unlimited stories, Q&A, translation & scans
                  </p>
                </div>
                <span className="text-lg font-bold text-[var(--wv-text)]">₹149</span>
              </Link>

              <Link
                href="/pricing?plan=TRIP7"
                onClick={closePaywall}
                className="flex items-center justify-between rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4 transition hover:border-[var(--wv-accent)]"
              >
                <div>
                  <p className="font-semibold text-[var(--wv-text)]">Trip Pack (7 flexible days)</p>
                  <p className="text-xs text-[var(--wv-text-muted)]">
                    Activate per day — just ₹71/day
                  </p>
                </div>
                <span className="text-lg font-bold text-[var(--wv-text)]">₹499</span>
              </Link>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <Link
                href="/pricing"
                onClick={closePaywall}
                className="wv-btn-accent inline-flex items-center justify-center px-5 text-sm"
              >
                Continue to pass checkout
              </Link>
              <button
                type="button"
                onClick={closePaywall}
                className="wv-btn-secondary inline-flex items-center justify-center px-5 text-sm"
              >
                Not now
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-[var(--wv-text-muted)]">
              One-time payment via UPI or card. No subscription ever.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
