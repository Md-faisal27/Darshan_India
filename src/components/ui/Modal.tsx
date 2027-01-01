"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export interface ModalProps {
  open: boolean;
  title: string;
  titleId: string;
  onClose: () => void;
  closeDisabled?: boolean;
  maxWidthClass?: string;
  className?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  title,
  titleId,
  onClose,
  closeDisabled = false,
  maxWidthClass = "max-w-md",
  className = "",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !closeDisabled) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeDisabled, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={() => {
        if (!closeDisabled) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B2118]/50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`wv-card my-auto max-h-[90dvh] w-full overflow-y-auto ${maxWidthClass} p-5 sm:p-6 ${className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-xl font-semibold text-[var(--color-maroon)]">
            {title}
          </h2>
          <button
            type="button"
            disabled={closeDisabled}
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-espresso-muted)] transition hover:bg-[var(--color-sandstone)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
