"use client";

import type { SupportedLanguage } from "@/types/domain";
import { LANGUAGE_META } from "./i18n";

export function triggerHaptic(pattern: number | number[] = 18): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported platforms
    }
  }
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(params: {
  text: string;
  lang: SupportedLanguage;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
  onError?: () => void;
}): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    params.onStart?.();
    const timer = globalThis.setTimeout(() => params.onEnd?.(), Math.min(6000, params.text.length * 40));
    return () => globalThis.clearTimeout(timer);
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(params.text);
  const bcp47 = LANGUAGE_META[params.lang]?.bcp47 ?? "en-IN";
  utterance.lang = bcp47;
  utterance.rate = Math.max(0.75, Math.min(1.5, params.rate ?? 1));

  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase());
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(params.lang));
  if (exact || prefix) utterance.voice = exact ?? prefix ?? null;

  utterance.onstart = () => params.onStart?.();
  utterance.onend = () => params.onEnd?.();
  utterance.onerror = () => params.onError?.();
  utterance.onboundary = (e) => params.onBoundary?.(e.charIndex);

  window.speechSynthesis.speak(utterance);
  return () => {
    window.speechSynthesis.cancel();
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startListening(params: {
  lang: SupportedLanguage;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (code: string) => void;
  onEnd?: () => void;
}): (() => void) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    params.onError("unsupported");
    return null;
  }

  try {
    const rec = new Ctor();
    rec.lang = LANGUAGE_META[params.lang]?.bcp47 ?? "en-IN";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    let finalTranscript = "";
    rec.onresult = (event) => {
      let interim = "";
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const piece = res?.[0]?.transcript ?? "";
        if (i === event.results.length - 1) interim = piece;
        finalTranscript = piece;
      }
      if (interim) params.onInterim?.(interim);
    };
    rec.onerror = (ev) => {
      params.onError(ev.error || "recognition-error");
    };
    rec.onend = () => {
      if (finalTranscript.trim()) {
        params.onFinal(finalTranscript.trim());
      }
      params.onEnd?.();
    };
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    };
  } catch {
    params.onError("start-failed");
    return null;
  }
}

export function setupMediaSession(params: {
  title: string;
  artist?: string;
  album?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onNext?: () => void;
}): void {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: params.title,
      artist: params.artist ?? "Darshan Concierge",
      album: params.album ?? "Curated Heritage Guide",
    });
    if (params.onPlay) navigator.mediaSession.setActionHandler("play", params.onPlay);
    if (params.onPause) navigator.mediaSession.setActionHandler("pause", params.onPause);
    if (params.onNext) navigator.mediaSession.setActionHandler("nexttrack", params.onNext);
  } catch {
    // ignore browser differences
  }
}

/**
 * Compresses an uploaded/captured image under ~1 MB before sending to /api/v1/scan (PRD Section 10.2).
 */
export async function compressImageUnder1MB(file: File): Promise<Blob> {
  if (file.size <= 900 * 1024) return file;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Failed to load image"));
    el.src = dataUrl;
  });

  const maxDim = 1600;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  for (const quality of [0.82, 0.7, 0.56]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (blob && blob.size <= 980 * 1024) return blob;
  }
  const finalBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.45)
  );
  return finalBlob ?? file;
}
