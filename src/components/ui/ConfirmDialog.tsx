"use client";

import React, { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Loader2, X } from "lucide-react";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
  loading?: boolean;
  variant?: "danger" | "primary";
  icon?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loadingLabel,
  loading = false,
  variant = "danger",
  icon,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open || typeof document === "undefined") return null;

  const isDanger = variant === "danger";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={() => {
        if (!loading) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2118]/55 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="wv-card max-h-[90dvh] w-full max-w-md space-y-4 overflow-y-auto bg-[var(--color-ivory)] p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                isDanger
                  ? "bg-[var(--wv-error-bg)] text-[var(--color-maroon)]"
                  : "bg-[var(--wv-success-bg)] text-[var(--color-teal)]"
              }`}
            >
              {icon ?? <AlertTriangle className="h-5 w-5" aria-hidden="true" />}
            </div>
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-bold text-[var(--color-maroon)]">
                {title}
              </h2>
              <div className="mt-1.5 text-sm leading-relaxed text-[var(--color-espresso-muted)]">
                {description}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-espresso-muted)] transition hover:bg-[var(--color-sandstone)] hover:text-[var(--color-espresso)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="wv-btn-secondary px-5 text-sm disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[var(--color-ivory)] transition disabled:opacity-60 ${
              isDanger
                ? "bg-[var(--color-maroon)] hover:bg-[#571825]"
                : "bg-[var(--color-teal)] hover:bg-[#183d3a]"
            }`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{loading ? loadingLabel ?? `${confirmLabel}…` : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
