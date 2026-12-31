"use client";

import React from "react";
import Link from "next/link";
import { Crown, Sparkles, Lock } from "lucide-react";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { useApp } from "./AppProvider";

export function PassStatusChip({ compact = false }: { compact?: boolean }) {
  const { passStatus, tr, user } = useApp();

  if (!PAYMENTS_ENABLED) return null;

  if (user?.role === "admin" || user?.role === "editor") {
    return (
      <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-xs font-semibold text-[var(--wv-primary-text)]">
        <Crown className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="capitalize">{user.role}</span>
      </span>
    );
  }

  if (passStatus.has_active_pass) {
    return (
      <Link
        href="/app/account?tab=passes"
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--wv-success-bg)] px-3 text-xs font-semibold text-[var(--wv-success)]"
      >
        <Crown className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {compact
            ? passStatus.remaining_label ?? tr("passActive")
            : `${passStatus.active_pass?.product_code === "TRIP7" ? "Trip Pack" : "Day Pass"} · ${passStatus.remaining_label ?? "Active"}`}
        </span>
      </Link>
    );
  }

  if (passStatus.free_questions_remaining > 0) {
    return (
      <Link
        href="/pricing"
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--wv-warn-bg)] px-3 text-xs font-semibold text-[var(--wv-warn)]"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {passStatus.free_questions_remaining} {compact ? "free" : tr("guestQuota").toLowerCase()}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/pricing"
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--wv-error-bg)] px-3 text-xs font-semibold text-[var(--wv-error)]"
    >
      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{tr("noPass")}</span>
    </Link>
  );
}
