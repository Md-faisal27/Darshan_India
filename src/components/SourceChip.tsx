"use client";

import React, { useState } from "react";
import { ShieldCheck, ExternalLink, X } from "lucide-react";
import type { SourceCitation } from "@/types/domain";

export function SourceChip({ source }: { source: SourceCitation }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--wv-border-strong)] bg-[var(--wv-surface-elevated)] px-3 py-1 text-xs font-medium text-[var(--wv-primary-text)] transition hover:border-[var(--wv-accent)]"
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--wv-success)]" aria-hidden="true" />
        <span className="max-w-[min(220px,calc(100vw-6rem))] truncate">{source.label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Verified source citation"
          className="wv-card fixed inset-x-4 bottom-24 z-40 p-3.5 text-left text-sm sm:absolute sm:inset-x-auto sm:bottom-full sm:left-0 sm:z-30 sm:mb-2 sm:w-72"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-[var(--wv-text)]">{source.label}</p>
              <p className="text-xs text-[var(--wv-text-muted)]">{source.publisher}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close source details"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {source.excerpt && (
            <p className="mt-2 rounded-lg bg-[var(--wv-surface-elevated)] p-2 text-xs text-[var(--wv-text)]">
              “{source.excerpt}”
            </p>
          )}
          <div className="mt-2 flex items-center justify-between text-xs text-[var(--wv-text-muted)]">
            <span>Human verified</span>
            {source.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--wv-primary-text)] underline"
              >
                Reference <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}
    </span>
  );
}
