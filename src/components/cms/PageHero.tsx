"use client";

import React from "react";
import { ArchBackdrop, HeritageDivider } from "@/components/HeritageMotifs";
import { CmsMedia } from "./CmsMedia";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  bannerUrl,
  videoUrl,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  bannerUrl?: string;
  videoUrl?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative mx-auto max-w-[1120px] overflow-x-clip px-4 pt-10 pb-8 text-center sm:px-6 sm:pt-14 sm:pb-10">
      <ArchBackdrop className="absolute top-0 left-1/2 h-[280px] w-[500px] max-w-[130vw] -translate-x-1/2 text-[var(--color-gold)] opacity-[0.18] sm:h-[340px] sm:w-[600px]" />
      <div className="relative z-10 mx-auto max-w-3xl">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-teal)]">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1.5 text-3xl leading-[1.12] font-semibold tracking-tight text-[var(--color-maroon)] sm:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-espresso-muted)] sm:text-base">
            {subtitle}
          </p>
        )}
        <HeritageDivider className="mx-auto mt-5 max-w-[180px]" />
        {children && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      </div>

      {(bannerUrl || videoUrl) && (
        <div className="relative z-10 mx-auto mt-8 max-w-4xl">
          <CmsMedia imageUrl={bannerUrl} videoUrl={videoUrl} alt={title} />
        </div>
      )}
    </section>
  );
}
