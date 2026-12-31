"use client";

import React from "react";

/**
 * Thin Antique Gold divider with a delicate lotus-diamond ornament.
 */
export function HeritageDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-[var(--color-gold)] ${className}`}
    >
      <span className="h-px flex-1 bg-[var(--color-gold)]/55" />
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 2.5L15 9.5L21.5 12L15 14.5L12 21.5L9 14.5L2.5 12L9 9.5L12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-[var(--color-gold)]/55" />
    </div>
  );
}

/**
 * Subtle temple arch & mandala line-art backdrop in Antique Gold.
 */
export function ArchBackdrop({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 420"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M90 420V212C90 122 205 68 320 22C435 68 550 122 550 212V420"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M136 420V224C136 148 232 100 320 62C408 100 504 148 504 224V420"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="4 6"
      />
      <circle cx="320" cy="176" r="56" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="320" cy="176" r="36" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 5" />
      <circle cx="320" cy="22" r="5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M320 6V17" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
