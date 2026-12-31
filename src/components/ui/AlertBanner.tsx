"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type AlertVariant = "error" | "warning" | "info" | "success";

export interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: React.ComponentType<{ className?: string }> }
> = {
  error: {
    container:
      "border-[var(--color-maroon)]/30 bg-[var(--wv-error-bg)] text-[var(--color-maroon)]",
    icon: AlertTriangle,
  },
  warning: {
    container:
      "border-[var(--color-gold)]/55 bg-[var(--wv-warn-bg)] text-[var(--color-espresso)]",
    icon: AlertTriangle,
  },
  info: {
    container:
      "border-[var(--color-gold)]/50 bg-[var(--color-sandstone)] text-[var(--color-espresso)]",
    icon: Info,
  },
  success: {
    container:
      "border-[var(--color-teal)]/30 bg-[var(--wv-success-bg)] text-[var(--color-teal)]",
    icon: CheckCircle2,
  },
};

export function AlertBanner({
  variant = "info",
  title,
  children,
  onDismiss,
  className = "",
}: AlertBannerProps) {
  const { container, icon: Icon } = VARIANT_STYLES[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${container} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5" : ""}>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-75 transition hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
