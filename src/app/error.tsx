"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Darshan UI error boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-ivory)] px-4 py-16 text-[var(--color-espresso)]">
      <div className="wv-card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-gold)]/60 bg-[var(--wv-error-bg)] text-[var(--color-maroon)]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-3xl font-semibold text-[var(--color-maroon)]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
          We encountered an unexpected interruption while loading this page. Your saved data is safe.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-[var(--color-espresso-muted)]">
            Ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="wv-btn-accent inline-flex items-center gap-2 px-5 text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
          <Link href="/" className="wv-btn-secondary inline-flex items-center px-5 text-sm">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
