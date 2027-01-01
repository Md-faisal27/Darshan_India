"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, X } from "lucide-react";

export function BrandLogo({ size = 40 }: { size?: number }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="View and download Darshan logo"
        title="Click to view & download logo"
        className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md transition hover:opacity-85"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/darshan-logo-sm.jpg"
          alt="Darshan logo"
          width={size}
          height={size}
          decoding="async"
          loading="eager"
          style={{ width: size, height: size }}
          className="rounded-md object-contain"
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Darshan logo preview"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2118]/65 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="wv-card max-h-[90dvh] w-full max-w-md space-y-4 overflow-y-auto bg-[var(--color-ivory)] p-4 text-center sm:p-5"
            >
              <div className="flex items-center justify-between">
                <BrandWordmark className="text-sm text-[var(--color-maroon)]" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close logo preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-espresso-muted)] hover:bg-[var(--color-sandstone)] hover:text-[var(--color-espresso)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-[var(--color-gold)]/45 bg-[var(--color-ivory)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icons/darshan-logo.jpg"
                  alt="Darshan full logo"
                  className="mx-auto max-h-[60vh] w-full object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href="/icons/darshan-logo.jpg"
                  download="darshan-logo.jpg"
                  className="wv-btn-accent inline-flex items-center gap-2 px-5 text-sm"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download logo</span>
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="wv-btn-secondary px-5 text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function BrandWordmark({ className = "" }: { className?: string }) {
  return <span className={`wv-brand-wordmark ${className}`}>Darshan</span>;
}
