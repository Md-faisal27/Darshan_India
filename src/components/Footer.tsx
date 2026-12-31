"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { BrandLogo } from "./BrandLogo";

export function Footer({ showAdmin = false }: { showAdmin?: boolean }) {
  const { tr } = useApp();
  return (
    <footer className="mt-20 border-t border-[var(--color-gold)]/55 bg-[var(--color-teal)] text-[var(--color-ivory)]">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={40} />
            <Link href="/" className="wv-brand-wordmark text-[1.08rem] text-[var(--color-ivory)]">
              Darshan
            </Link>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[var(--color-sandstone)]">
            {tr("footerNote")}
          </p>
        </div>
        {showAdmin && (
          <div className="flex items-center text-sm text-[var(--color-sandstone)]">
            <Link
              href="/admin"
              aria-label={tr("navAdmin")}
              className="transition hover:text-[var(--color-ivory)] hover:underline underline-offset-4"
            >
              {tr("navAdmin")}
            </Link>
          </div>
        )}
      </div>
    </footer>
  );
}
