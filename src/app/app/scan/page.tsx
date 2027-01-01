"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  Volume2,
  AlertTriangle,
  Copy,
  Check,
  X,
  ChevronDown,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppProvider";
import { LANGUAGE_META, SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { compressImageUnder1MB, speakText, stopSpeaking } from "@/lib/speech";
import { runSmartOcr, type PhotoScript } from "@/lib/ocr-client";
import type { MenuDishItem, SupportedLanguage } from "@/types/domain";

export default function ScanPage() {
  const { modes, speechRate, showToast, openPaywall } = useApp();

  const [photoScript, setPhotoScript] = useState<PhotoScript>("auto");
  const [targetLang, setTargetLang] = useState<SupportedLanguage>("en");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rawText, setRawText] = useState("");
  const [translatedFull, setTranslatedFull] = useState("");
  const [items, setItems] = useState<MenuDishItem[]>([]);
  const [sourceLang, setSourceLang] = useState<SupportedLanguage | null>(null);

  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrConfidence, setOcrConfidence] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [readingAll, setReadingAll] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lastBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!cameraActive || !streamRef.current || !videoRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    video.play().catch(() => undefined);
  }, [cameraActive]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  };

  const startCamera = async () => {
    setErrorMsg(null);
    if (typeof window === "undefined") return;
    const host = window.location.hostname;
    const isLocalhost = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
    if (!window.isSecureContext && !isLocalhost) {
      setErrorMsg("Camera requires a secure connection. Use Upload photo instead.");
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg("Camera isn't supported in this browser. Tap Upload photo instead.");
      return;
    }

    try {
      let stream: MediaStream;
      try {
        // Prefer rear camera on phones
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
      } catch (innerErr) {
        const name = (innerErr as { name?: string })?.name;
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          throw innerErr;
        }
        // Fallback to any available webcam (laptops / USB cameras)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      const name = (err as { name?: string })?.name;
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setErrorMsg("Camera access was blocked. Allow camera access and try again.");
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setErrorMsg("No camera found on this device. Tap Upload photo instead.");
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        setErrorMsg("Your camera is already being used by another app. Close it and retry.");
      } else {
        setErrorMsg("Could not start camera. Tap Upload photo instead.");
      }
    }
  };

  const translateExtractedText = useCallback(
    async (text: string, target: SupportedLanguage, srcHint: PhotoScript) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setLoading(true);
      setErrorMsg(null);
      setWarnings([]);
      try {
        const res = await fetch("/api/v1/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            raw_text: cleaned,
            target_lang: target,
            ...(srcHint !== "auto" ? { source_lang: srcHint } : {}),
          }),
        });
        const data = (await res.json()) as {
          source_lang: SupportedLanguage;
          items: MenuDishItem[];
          raw_extracted_text?: string;
          translated_full_text?: string;
          warnings: string[];
          error?: { message: string };
        };
        if (res.status === 402) {
          openPaywall(data.error?.message);
          return;
        }
        if (!res.ok) {
          setErrorMsg(data.error?.message || "Could not translate scanned text.");
          return;
        }
        setItems(data.items ?? []);
        setSourceLang(data.source_lang);
        setTranslatedFull(data.translated_full_text ?? "");
        setWarnings(data.warnings ?? []);
      } catch {
        setErrorMsg("Connection error while translating. Please retry.");
      } finally {
        setLoading(false);
      }
    },
    [openPaywall]
  );

  const runOcrAndTranslate = useCallback(
    async (blob: Blob, script: PhotoScript, target: SupportedLanguage) => {
      lastBlobRef.current = blob;
      setErrorMsg(null);
      setWarnings([]);
      setItems([]);
      setTranslatedFull("");
      setOcrConfidence(null);
      setOcrProgress(0);
      setLoading(true);

      // If a server-side Vision API (Gemini or Claude) is configured, upload the image directly!
      if (modes.llm === "live") {
        setOcrStatus("Reading photo with AI Vision…");
        setOcrProgress(45);
        try {
          const uploadBlob =
            blob instanceof File ? await compressImageUnder1MB(blob) : blob;
          const form = new FormData();
          form.append("target_lang", target);
          if (script !== "auto") form.append("source_lang", script);
          form.append("image", uploadBlob, "scan.jpg");
          const res = await fetch("/api/v1/scan", { method: "POST", body: form });
          const data = (await res.json()) as {
            source_lang: SupportedLanguage;
            items: MenuDishItem[];
            raw_extracted_text?: string;
            translated_full_text?: string;
            warnings: string[];
            error?: { message: string };
          };
          if (res.ok && (data.translated_full_text || data.items.length > 0)) {
            setRawText(data.raw_extracted_text ?? "");
            setTranslatedFull(data.translated_full_text ?? "");
            setItems(data.items ?? []);
            setSourceLang(data.source_lang);
            setWarnings(data.warnings ?? []);
            setOcrStatus(null);
            setLoading(false);
            showToast("Translated photo text!", "success");
            return;
          }
        } catch {
          // fall through to preprocessed client-side OCR
        }
      }

      try {
        const ocr = await runSmartOcr(blob, script, (label, prog) => {
          setOcrStatus(label);
          setOcrProgress(prog);
        });

        setRawText(ocr.text);
        setOcrConfidence(ocr.confidence);
        setOcrStatus(null);
        setOcrProgress(0);

        if (!ocr.text || !/[\p{L}\p{N}]/u.test(ocr.text)) {
          setLoading(false);
          setErrorMsg(
            "Couldn't read clear text from this photo. Try cropping tightly around the text, avoiding glare, or selecting the photo language above."
          );
          return;
        }

        await translateExtractedText(ocr.text, target, script === "auto" ? ocr.detectedLang : script);
        showToast("Translated photo text!", "success");
      } catch {
        setOcrStatus(null);
        setLoading(false);
        setErrorMsg(
          "Could not read text from this image. Check your connection (language packs download once) and try again."
        );
      }
    },
    [modes.llm, showToast, translateExtractedText]
  );

  const processImage = async (fileOrBlob: Blob) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    // Keep original uncompressed photo for sharp OCR text edges!
    setPreviewUrl(URL.createObjectURL(fileOrBlob));
    await runOcrAndTranslate(fileOrBlob, photoScript, targetLang);
  };

  const captureFromVideo = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setErrorMsg("Camera is still warming up — wait a second and tap Capture again.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        stopCamera();
        if (blob) void processImage(blob);
      },
      "image/png"
    );
  };

  const handleTargetChange = (nextTarget: SupportedLanguage) => {
    setTargetLang(nextTarget);
    if (rawText.trim()) {
      void translateExtractedText(rawText, nextTarget, photoScript);
    }
  };

  const handleReset = () => {
    stopSpeaking();
    stopCamera();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    lastBlobRef.current = null;
    setRawText("");
    setTranslatedFull("");
    setItems([]);
    setWarnings([]);
    setErrorMsg(null);
    setOcrStatus(null);
    setSourceLang(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleCopy = async () => {
    if (!translatedFull) return;
    try {
      await navigator.clipboard.writeText(translatedFull);
      setCopied(true);
      showToast("Copied", "info");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      showToast("Could not copy text.", "error");
    }
  };

  const handleReadAll = () => {
    if (readingAll) {
      stopSpeaking();
      setReadingAll(false);
      return;
    }
    if (!translatedFull) return;
    setReadingAll(true);
    speakText({
      text: translatedFull.replace(/\n+/g, ". "),
      lang: targetLang,
      rate: speechRate,
      onEnd: () => setReadingAll(false),
      onError: () => setReadingAll(false),
    });
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {/* Clean Language Controls */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <div className="min-w-0">
            <label htmlFor="photo-script" className="block truncate text-xs font-medium text-[var(--wv-text-muted)]">
              Photo language
            </label>
            <div className="relative mt-1">
              <select
                id="photo-script"
                value={photoScript}
                onChange={(e) => {
                  const next = e.target.value as PhotoScript;
                  setPhotoScript(next);
                  if (lastBlobRef.current) {
                    void runOcrAndTranslate(lastBlobRef.current, next, targetLang);
                  }
                }}
                className="min-h-[44px] w-full min-w-0 truncate appearance-none rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] pr-7 pl-2.5 text-xs font-medium text-[var(--wv-text)] sm:pr-8 sm:pl-3.5 sm:text-sm"
              >
                <option value="auto">Auto (EN + HI)</option>
                {SUPPORTED_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_META[code].name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--wv-text-muted)] sm:right-3 sm:h-4 sm:w-4" aria-hidden="true" />
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="target-lang" className="block truncate text-xs font-medium text-[var(--wv-text-muted)]">
              Translate into
            </label>
            <div className="relative mt-1">
              <select
                id="target-lang"
                value={targetLang}
                onChange={(e) => handleTargetChange(e.target.value as SupportedLanguage)}
                className="min-h-[44px] w-full min-w-0 truncate appearance-none rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] pr-7 pl-2.5 text-xs font-medium text-[var(--wv-text)] sm:pr-8 sm:pl-3.5 sm:text-sm"
              >
                {SUPPORTED_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_META[code].name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--wv-text-muted)] sm:right-3 sm:h-4 sm:w-4" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Camera / Upload Card */}
        <section className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4 sm:p-5">
          {cameraActive ? (
            <div className="space-y-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="aspect-[3/4] max-h-[60dvh] w-full rounded-2xl bg-black object-cover sm:aspect-video"
              />
              <div className="flex gap-2">
                <button type="button" onClick={captureFromVideo} className="wv-btn-accent flex-1 text-sm">
                  Capture & translate
                </button>
                <button type="button" onClick={stopCamera} className="wv-btn-secondary px-4 text-sm">
                  Cancel
                </button>
              </div>
            </div>
          ) : previewUrl ? (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl bg-[var(--wv-surface-elevated)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Uploaded signboard or menu"
                  className="max-h-64 w-full object-contain"
                />
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Scan another photo"
                  className="absolute top-2.5 right-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-gold)]/55 bg-[#2B2118]/80 text-[#FAF6EE] hover:bg-[#2B2118]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="wv-btn-secondary inline-flex items-center gap-1.5 px-4 text-xs min-h-[38px]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  New photo
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void processImage(f);
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-[var(--wv-border)] bg-[var(--wv-surface-elevated)]/50 p-4 text-center sm:p-6">
              <Camera className="mx-auto h-9 w-9 text-[var(--wv-accent)]" aria-hidden="true" />
              <p className="mt-2.5 text-base font-semibold text-[var(--wv-text)]">
                Scan a signboard or menu
              </p>
              <p className="mt-1 text-xs text-[var(--wv-text-muted)]">
                Take a clear photo or upload one to translate it into {LANGUAGE_META[targetLang].name}.
              </p>
              <div className="mt-4 flex flex-col justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="wv-btn-accent inline-flex w-full items-center justify-center gap-2 px-5 text-sm sm:w-auto"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  Open camera
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="wv-btn-secondary inline-flex w-full items-center justify-center gap-2 px-5 text-sm sm:w-auto"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload photo
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void processImage(f);
                  }}
                />
              </div>
            </div>
          )}
        </section>

        {/* OCR Progress / Loading */}
        {loading && (
          <div className="rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--wv-text)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--wv-accent)]" aria-hidden="true" />
              <span>
                {ocrStatus
                  ? `${ocrStatus}${ocrProgress > 0 ? ` ${ocrProgress}%` : ""}`
                  : `Translating to ${LANGUAGE_META[targetLang].name}…`}
              </span>
            </div>
            {ocrStatus && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--wv-surface-elevated)]">
                <div
                  style={{ width: `${Math.max(8, ocrProgress)}%` }}
                  className="h-full rounded-full bg-[var(--wv-accent)] transition-all"
                />
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2 rounded-2xl bg-[var(--wv-error-bg)] p-3.5 text-sm text-[var(--wv-error)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-3 text-xs text-[var(--wv-text-muted)]">
            {warnings[0]}
          </div>
        )}

        {/* Full Translated Output Card */}
        {!loading && translatedFull && (
          <section
            aria-live="polite"
            className="wv-monument-card rounded-3xl p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-white/75">
                {LANGUAGE_META[targetLang].name}
                {sourceLang ? ` · from ${LANGUAGE_META[sourceLang].name}` : ""}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReadAll}
                  aria-label={readingAll ? "Stop reading" : "Listen to translation"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 hover:bg-white/15"
                >
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  aria-label="Copy translation"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 hover:bg-white/15"
                >
                  {copied ? (
                    <Check className="h-5 w-5 text-[#EFE4D2]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <p className="mt-2 break-words whitespace-pre-line text-lg leading-relaxed font-medium text-[#FAF6EE] sm:text-xl">
              {translatedFull}
            </p>
          </section>
        )}

        {/* Editable Original Extracted Text (handy if OCR misreads a letter) */}
        {rawText && !loading && (
          <section className="rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="extracted-raw" className="text-xs font-medium text-[var(--wv-text-muted)]">
                Detected text (editable{ocrConfidence !== null ? ` · ${ocrConfidence}% clarity` : ""})
              </label>
              <button
                type="button"
                onClick={() => void translateExtractedText(rawText, targetLang, photoScript)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[var(--wv-surface-elevated)] px-3 text-xs font-medium text-[var(--wv-text)] hover:border-[var(--wv-accent)]"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Re-translate
              </button>
            </div>
            <textarea
              id="extracted-raw"
              rows={Math.min(6, Math.max(2, rawText.split("\n").length))}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="mt-2 w-full resize-y rounded-xl bg-[var(--wv-surface-elevated)] p-3 text-sm text-[var(--wv-text)] focus:outline-none"
            />
          </section>
        )}

        {/* Line-by-line Menu Breakdown when multiple lines exist */}
        {!loading && items.length > 1 && (
          <section aria-label="Line-by-line translation" className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-3.5"
              >
                <div className="min-w-0">
                  <p className="break-words text-base font-medium text-[var(--wv-text)]">{item.translation}</p>
                  <p className="mt-0.5 break-words text-xs text-[var(--wv-text-muted)]">{item.original}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {item.price && (
                    <span className="rounded-lg bg-[var(--wv-surface-elevated)] px-2 py-0.5 text-xs font-semibold">
                      {item.price}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      speakText({ text: item.translation, lang: targetLang, rate: speechRate })
                    }
                    aria-label={`Listen to ${item.translation}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--wv-border)] text-[var(--wv-text-muted)] hover:border-[var(--wv-accent)] hover:text-[var(--wv-text)]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}
