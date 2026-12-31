"use client";

import React from "react";
import { Mic, Square, Loader2, Volume2 } from "lucide-react";

export type MicState = "idle" | "listening" | "thinking" | "speaking";

interface MicButtonProps {
  state: MicState;
  onClick: () => void;
  disabled?: boolean;
  label?: string;
  size?: "lg" | "md";
}

export function MicButton({
  state,
  onClick,
  disabled = false,
  label,
  size = "lg",
}: MicButtonProps) {
  const dimension = size === "lg" ? "h-24 w-24" : "h-16 w-16";
  const iconSize = size === "lg" ? "h-9 w-9" : "h-6 w-6";

  const stateBg =
    state === "listening"
      ? "bg-[#6B1E2E] text-[#FAF6EE] ring-2 ring-[#B08D57]"
      : state === "thinking"
        ? "bg-[#2B2118] text-[#FAF6EE] ring-1 ring-[#B08D57]"
        : state === "speaking"
          ? "bg-[#1F4E4A] text-[#FAF6EE] ring-2 ring-[#B08D57]"
          : "bg-[#6B1E2E] text-[#FAF6EE] ring-1 ring-[#B08D57]/70";

  const ariaLabel =
    label ??
    (state === "listening"
      ? "Stop listening"
      : state === "thinking"
        ? "Processing question"
        : state === "speaking"
          ? "Stop speaking"
          : "Tap to speak");

  return (
    <div className="relative inline-flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center">
        {state === "idle" && (
          <span
            aria-hidden="true"
            className={`absolute ${size === "lg" ? "h-[114px] w-[114px]" : "h-20 w-20"} rounded-full border border-[var(--color-gold)]/55`}
          />
        )}
        {(state === "listening" || state === "speaking") && (
          <span
            aria-hidden="true"
            className={`wv-pulse-ring absolute ${dimension} rounded-full ${
              state === "listening" ? "bg-[#6B1E2E]/30" : "bg-[#1F4E4A]/30"
            }`}
          />
        )}
        <button
          type="button"
          onClick={onClick}
          disabled={disabled || state === "thinking"}
          aria-label={ariaLabel}
          aria-pressed={state === "listening"}
          className={`relative z-10 inline-flex ${dimension} cursor-pointer items-center justify-center rounded-full shadow-[var(--shadow-soft)] transition-transform active:scale-95 disabled:opacity-60 ${stateBg} ${
            state === "listening" ? "wv-orb-breathe" : ""
          }`}
        >
          {state === "listening" ? (
            <Square className={iconSize} fill="currentColor" aria-hidden="true" />
          ) : state === "thinking" ? (
            <Loader2 className={`${iconSize} animate-spin`} aria-hidden="true" />
          ) : state === "speaking" ? (
            <Volume2 className={iconSize} aria-hidden="true" />
          ) : (
            <Mic className={iconSize} aria-hidden="true" />
          )}
        </button>
      </div>

      {(state === "listening" || state === "speaking") && (
        <div className="flex h-8 items-center gap-1.5" aria-hidden="true">
          {[0, 120, 240, 160, 40].map((delay, idx) => (
            <span
              key={idx}
              style={{ animationDelay: `${delay}ms` }}
              className={`wv-wave-bar w-1.5 rounded-full ${
                state === "listening" ? "bg-[var(--color-maroon)]" : "bg-[var(--color-teal)]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
