"use client";

import React from "react";
import { isSafeHttpOrRelativeUrl, parseSafeVideoUrl } from "@/lib/cms-utils";

export function CmsMedia({
  imageUrl,
  videoUrl,
  alt,
  className = "",
  aspectClass = "aspect-video",
}: {
  imageUrl?: string;
  videoUrl?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}) {
  const video = parseSafeVideoUrl(videoUrl);
  const safeImage = imageUrl && isSafeHttpOrRelativeUrl(imageUrl) ? imageUrl.trim() : "";

  if (video) {
    if (video.kind === "iframe") {
      return (
        <div
          className={`relative w-full overflow-hidden rounded-2xl border border-[var(--color-gold)]/50 bg-[var(--color-sandstone)] ${aspectClass} ${className}`}
        >
          <iframe
            src={video.src}
            title={alt}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      );
    }
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-[var(--color-gold)]/50 bg-[#2B2118] ${aspectClass} ${className}`}
      >
        <video
          src={video.src}
          controls
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (safeImage) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-[var(--color-gold)]/50 bg-[var(--color-sandstone)] ${aspectClass} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={safeImage} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      </div>
    );
  }

  return null;
}
