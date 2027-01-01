"use client";

import React from "react";
import { Star } from "lucide-react";

export function StarRating({ rating }: { rating: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${clamped} out of 5 stars`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-4 w-4 ${
            n <= clamped
              ? "fill-[#B08D57] text-[#B08D57]"
              : "text-[var(--color-gold)]/35"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
