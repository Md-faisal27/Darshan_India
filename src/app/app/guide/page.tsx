"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Play,
  Square,
  SkipForward,
  Volume2,
  VolumeX,
  Headphones,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Send,
  AlertTriangle,
  MapPin,
  LocateFixed,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppProvider";
import { MicButton, type MicState } from "@/components/MicButton";
import { SourceChip } from "@/components/SourceChip";
import { formatDistance } from "@/lib/geo";
import { getLivePosition, type GeoFailure } from "@/lib/location";
import {
  isSpeechRecognitionSupported,
  setupMediaSession,
  speakText,
  startListening,
  stopSpeaking,
  triggerHaptic,
} from "@/lib/speech";
import type { NearbyLandmark, SourceCitation } from "@/types/domain";

interface TranscriptEntry {
  id: string;
  interaction_id?: string;
  role: "user" | "assistant";
  text: string;
  sources?: SourceCitation[];
  confidence?: "high" | "medium" | "low";
  not_sure?: boolean;
  suggested_action?: "OPEN_TRANSLATE" | "OPEN_SCAN";
  rating?: "up" | "down" | null;
  landmark_name?: string | null;
}

const COOLDOWN_MS = 3 * 60 * 1000; // 3-minute cooldown between auto-offers (PRD Section 11.6)

function ConciergeContent() {
  const searchParams = useSearchParams();
  const explicitLandmarkId = searchParams.get("landmark");

  const {
    user,
    lang,
    speechRate,
    quietMode,
    handsFree,
    tr,
    updatePreferences,
    refreshSession,
    showToast,
    openPaywall,
  } = useApp();

  const [nearby, setNearby] = useState<NearbyLandmark[]>([]);
  const [activeLandmark, setActiveLandmark] = useState<NearbyLandmark | null>(null);
  const [offerBanner, setOfferBanner] = useState<NearbyLandmark | null>(null);
  const [micState, setMicState] = useState<MicState>("idle");
  const [interimText, setInterimText] = useState("");
  const [questionInput, setQuestionInput] = useState("");
  const [muted, setMuted] = useState(false);
  const [nowPlaying, setNowPlaying] = useState<{
    title: string;
    script: string;
    duration_s: number;
    sources: SourceCitation[];
  } | null>(null);
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<TranscriptEntry | null>(null);
  const [reportReason, setReportReason] = useState("Incorrect historical date or fact");
  const [reportDetails, setReportDetails] = useState("");

  const stopListenRef = useRef<(() => void) | null>(null);
  const lastOfferedRef = useRef<Record<string, number>>({});
  const keepAliveAudioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (entries.length > 0) {
      transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [entries.length]);

  const demoLocation = user?.preferences.demo_location;
  const userRadiusM = user?.preferences.radius_m ?? 60;

  const loadNearby = useCallback(async () => {
    if (!demoLocation) {
      setNearby([]);
      setActiveLandmark(null);
      return;
    }
    try {
      const qs = new URLSearchParams({
        lat: String(demoLocation.lat),
        lng: String(demoLocation.lng),
        radius: String(userRadiusM),
        ...(demoLocation.label !== "Live GPS position" && demoLocation.city_slug
          ? { maxDistance: "50000" }
          : {}),
      });
      const res = await fetch(`/api/v1/landmarks/nearby?${qs.toString()}`);
      if (!res.ok) return;
      const data = (await res.json()) as { landmarks: NearbyLandmark[] };
      const list =
        demoLocation.label !== "Live GPS position" && demoLocation.city_slug
          ? data.landmarks.filter((l) => l.city_slug === demoLocation.city_slug)
          : data.landmarks;
      setNearby(list);

      const chosen =
        (explicitLandmarkId && list.find((l) => l.id === explicitLandmarkId)) ||
        list.find((l) => l.within_radius) ||
        list[0] ||
        null;

      setActiveLandmark(chosen);

      // Auto-offer narration with 3-min cooldown & Quiet mode guard
      if (chosen && chosen.within_radius && !quietMode) {
        const lastTime = lastOfferedRef.current[chosen.id] ?? 0;
        if (Date.now() - lastTime > COOLDOWN_MS) {
          setOfferBanner(chosen);
          lastOfferedRef.current[chosen.id] = Date.now();
        }
      }
    } catch {
      // handled gracefully in UI
    }
  }, [demoLocation, userRadiusM, explicitLandmarkId, quietMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadNearby();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
      stopListenRef.current?.();
    };
  }, [loadNearby]);

  const speakResponseRef = useRef<((text: string, title?: string) => void) | null>(null);

  const speakResponse = useCallback(
    (text: string, title = "Darshan") => {
      if (muted) return;
      setMicState("speaking");
      setupMediaSession({
        title,
        artist: "Darshan Concierge",
        onPause: () => {
          stopSpeaking();
          setMicState("idle");
        },
        onPlay: () => speakResponseRef.current?.(text, title),
      });
      speakText({
        text,
        lang,
        rate: speechRate,
        onEnd: () => setMicState("idle"),
        onError: () => setMicState("idle"),
      });
    },
    [lang, muted, speechRate]
  );

  useEffect(() => {
    speakResponseRef.current = speakResponse;
  }, [speakResponse]);

  const playNarration = async (lm: NearbyLandmark) => {
    triggerHaptic(20);
    setOfferBanner(null);
    setActiveLandmark(lm);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/v1/landmarks/${lm.id}/audio?lang=${lang}`);
      const data = (await res.json()) as {
        audio_script: string;
        audio_url: string;
        duration_seconds: number;
        sources: SourceCitation[];
        error?: { code: string; message: string };
      };
      if (res.status === 402) {
        openPaywall(data.error?.message);
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error?.message || "Could not load narration audio.");
        return;
      }
      setNowPlaying({
        title: lang === "hi" ? lm.name_hi : lm.name,
        script: data.audio_script,
        duration_s: data.duration_seconds,
        sources: data.sources,
      });
      // Optional keep-alive chime for hands-free Media Session lock screen playback
      if (keepAliveAudioRef.current) {
        keepAliveAudioRef.current.src = data.audio_url;
        keepAliveAudioRef.current.play().catch(() => undefined);
      }
      speakResponse(data.audio_script, lm.name);
      void refreshSession();
    } catch {
      setErrorMsg("Unable to fetch narration. Check connection and retry.");
    }
  };

  const askQuestion = useCallback(
    async (text: string, source: "text" | "audio" = "text") => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setErrorMsg(null);
      setQuestionInput("");
      setInterimText("");
      setEntries((prev) => [
        ...prev,
        { id: `u_${Date.now()}`, role: "user", text: cleaned },
      ]);
      setMicState("thinking");
      triggerHaptic(12);

      try {
        const res = await fetch("/api/v1/concierge/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: { type: source, text: cleaned },
            context: {
              lat: demoLocation?.lat,
              lng: demoLocation?.lng,
              landmark_id: activeLandmark?.id ?? null,
            },
            language: lang,
          }),
        });
        const data = (await res.json()) as {
          interaction_id: string;
          answer_text: string;
          sources: SourceCitation[];
          confidence: "high" | "medium" | "low";
          not_sure: boolean;
          suggested_action?: "OPEN_TRANSLATE" | "OPEN_SCAN";
          landmark_name: string | null;
          error?: { code: string; message: string; action?: string };
        };

        if (res.status === 402) {
          setMicState("idle");
          openPaywall(data.error?.message);
          return;
        }

        if (!res.ok) {
          setMicState("idle");
          setErrorMsg(data.error?.message || "I couldn't hear that. Tap and try again.");
          return;
        }

        const assistantEntry: TranscriptEntry = {
          id: `a_${Date.now()}`,
          interaction_id: data.interaction_id,
          role: "assistant",
          text: data.answer_text,
          sources: data.sources,
          confidence: data.confidence,
          not_sure: data.not_sure,
          suggested_action: data.suggested_action,
          rating: null,
          landmark_name: data.landmark_name,
        };
        setEntries((prev) => [...prev, assistantEntry]);
        speakResponse(data.answer_text, data.landmark_name ?? "Darshan");
        void refreshSession();
      } catch {
        setMicState("idle");
        setErrorMsg("Network hiccup while answering. Tap to retry.");
      }
    },
    [activeLandmark, demoLocation, lang, openPaywall, refreshSession, speakResponse]
  );

  const handleMicToggle = () => {
    triggerHaptic(22);
    if (micState === "speaking") {
      stopSpeaking();
      setMicState("idle");
      return;
    }
    if (micState === "listening") {
      stopListenRef.current?.();
      setMicState("idle");
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      setErrorMsg(
        "Voice recognition isn't available in this browser — type your question below or try Chrome on Android/Desktop."
      );
      return;
    }
    setErrorMsg(null);
    setMicState("listening");
    setInterimText(tr("listening"));
    stopListenRef.current = startListening({
      lang,
      onInterim: (txt) => setInterimText(txt),
      onFinal: (finalText) => {
        void askQuestion(finalText, "audio");
      },
      onError: (code) => {
        setMicState("idle");
        setInterimText("");
        if (code === "not-allowed") {
          setErrorMsg("Microphone permission denied. Allow mic access in browser settings or type below.");
        } else {
          setErrorMsg("I couldn't hear that clearly. Tap and try again, or type your question.");
        }
      },
      onEnd: () => {
        setMicState((cur) => (cur === "listening" ? "idle" : cur));
      },
    });
  };

  const handleFeedback = async (entry: TranscriptEntry, rating: "up" | "down") => {
    if (!entry.interaction_id) return;
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? { ...e, rating } : e)));
    await fetch("/api/v1/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interaction_id: entry.interaction_id, rating }),
    });
    showToast(rating === "up" ? "Thanks for the feedback!" : "Noted — we'll keep improving accuracy.", "info");
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget?.interaction_id) return;
    const res = await fetch("/api/v1/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        interaction_id: reportTarget.interaction_id,
        report: { reason: reportReason, details: reportDetails },
      }),
    });
    if (res.ok) {
      showToast("Flagged for content editor review. Thank you!", "success");
      setReportTarget(null);
      setReportDetails("");
    }
  };

  const skipToNext = () => {
    stopSpeaking();
    setMicState("idle");
    if (nearby.length === 0) return;
    const idx = activeLandmark ? nearby.findIndex((l) => l.id === activeLandmark.id) : -1;
    const next = nearby[(idx + 1) % nearby.length];
    if (next) void playNarration(next);
  };

  const samplePrompts =
    lang === "hi"
      ? ["यहाँ शाम की आरती क्यों होती है?", "क्या अंदर फ़ोन ले जा सकते हैं?", "इसका निर्माण किसने करवाया?", "यहाँ के नियम और शिष्टाचार क्या हैं?"]
      : [
          "Why is the evening aarti held here?",
          "Who built this and when?",
          "Is it open today and are there ticket rules?",
          "Any etiquette or dress tips?",
        ];

  return (
    <AppShell>
      {/* Hidden audio element supporting Media Session API keep-alive */}
      <audio ref={keepAliveAudioRef} className="hidden" aria-hidden="true" />

      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        {/* Top Controls Row */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex min-w-0 items-center gap-1.5 text-sm">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--wv-accent)]" aria-hidden="true" />
            <span className="truncate font-medium text-[var(--wv-text)]">
              {activeLandmark
                ? `${lang === "hi" ? activeLandmark.name_hi : activeLandmark.name} · ${formatDistance(activeLandmark.distance_m)}`
                : lang === "hi"
                  ? "पास कोई स्थान नहीं"
                  : "No landmarks nearby"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={async () => {
                setErrorMsg(null);
                try {
                  const fix = await getLivePosition();
                  await updatePreferences({
                    demo_location: {
                      lat: fix.lat,
                      lng: fix.lng,
                      label: "Live GPS position",
                      city_slug: fix.city_slug,
                    },
                  });
                  showToast(`GPS locked (±${fix.accuracy_m} m)`, "success");
                } catch (err) {
                  setErrorMsg((err as GeoFailure).message || "Could not get GPS location.");
                }
              }}
              aria-label="Use live GPS"
              title="GPS"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-accent)] transition hover:border-[var(--wv-accent)]"
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMuted((m) => !m);
                if (!muted) stopSpeaking();
              }}
              aria-pressed={muted}
              aria-label={muted ? tr("unmute") : tr("mute")}
              title={muted ? tr("unmute") : tr("mute")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wv-border)] bg-[var(--wv-surface)] transition hover:border-[var(--wv-accent)]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--wv-error)]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[var(--wv-success)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !handsFree;
                void updatePreferences({ hands_free: next });
                showToast(
                  next ? "Hands-free mode on." : "Hands-free paused.",
                  "info"
                );
              }}
              aria-pressed={handsFree}
              aria-label={tr("handsFree")}
              title={tr("handsFree")}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
                handsFree
                  ? "border-[var(--wv-accent)] bg-[var(--wv-warn-bg)] text-[var(--wv-warn)]"
                  : "border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)] hover:border-[var(--wv-accent)]"
              }`}
            >
              <Headphones className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Auto-Narration Proximity Offer Banner */}
        {offerBanner && (
          <div className="wv-card border-2 border-[var(--wv-accent)] p-4">
            <p className="text-sm font-semibold text-[var(--wv-text)]">
              {lang === "hi"
                ? `आप ${offerBanner.name_hi} के पास हैं। क्या 30 सेकंड की कहानी सुनें?`
                : `You’re near ${offerBanner.name}. Want the ${offerBanner.content.en.duration_seconds}-second story?`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void playNarration(offerBanner)}
                className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {tr("accept")}
              </button>
              <button
                type="button"
                onClick={() => setOfferBanner(null)}
                className="wv-btn-secondary px-4 text-xs"
              >
                {tr("skip")}
              </button>
            </div>
          </div>
        )}

        {/* Now Playing Card */}
        {nowPlaying ? (
          <section aria-label="Now playing narration" className="wv-card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--wv-accent)]">
                  Now Playing · {nowPlaying.duration_s}s story
                </p>
                <h2 className="mt-0.5 break-words text-lg font-bold text-[var(--wv-text)]">
                  {nowPlaying.title}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (micState === "speaking") {
                      stopSpeaking();
                      setMicState("idle");
                    } else {
                      speakResponse(nowPlaying.script, nowPlaying.title);
                    }
                  }}
                  aria-label={micState === "speaking" ? "Pause audio" : "Play audio"}
                  className="wv-btn-accent inline-flex h-10 w-10 items-center justify-center p-0"
                >
                  {micState === "speaking" ? (
                    <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={skipToNext}
                  aria-label="Skip to next landmark"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--wv-border)]"
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="wv-transcript mt-3 text-[var(--wv-text)]">{nowPlaying.script}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {nowPlaying.sources.map((s) => (
                <SourceChip key={s.id} source={s} />
              ))}
            </div>
          </section>
        ) : (
          !offerBanner &&
          activeLandmark && (
            <div className="wv-card-flat flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {lang === "hi" ? activeLandmark.name_hi : activeLandmark.name}
                </p>
                <p className="text-xs text-[var(--wv-text-muted)]">
                  {activeLandmark.visiting_hours}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void playNarration(activeLandmark)}
                className="wv-btn-primary inline-flex items-center gap-1.5 px-4 text-xs"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Play {activeLandmark.content[lang].duration_seconds}s story
              </button>
            </div>
          )
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-[var(--wv-error-bg)] p-3.5 text-sm text-[var(--wv-error)]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{errorMsg}</span>
          </div>
        )}

        {/* Live Transcript Feed */}
        <section
          aria-live="polite"
          aria-label="Conversation transcript"
          className="space-y-3"
        >
          {entries.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--wv-border)] p-5 text-center">
              <p className="text-sm text-[var(--wv-text-muted)]">
                Tap the mic button below and ask anything about{" "}
                <strong className="text-[var(--wv-text)]">
                  {activeLandmark ? (lang === "hi" ? activeLandmark.name_hi : activeLandmark.name) : "your surroundings"}
                </strong>
                .
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {samplePrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => void askQuestion(p, "text")}
                    className="max-w-full break-words rounded-full border border-[var(--wv-border)] bg-[var(--wv-surface)] px-3 py-1.5 text-left text-xs text-[var(--wv-text)] transition hover:border-[var(--wv-accent)]"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {entries.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-2xl p-3.5 sm:p-4 ${
                entry.role === "user"
                  ? "ml-4 bg-[var(--wv-primary)] text-[var(--wv-primary-fg)] sm:ml-8"
                  : "wv-card-flat mr-2 sm:mr-4"
              }`}
            >
              <p className="wv-transcript break-words">{entry.text}</p>

              {entry.role === "assistant" && (
                <div className="mt-3 space-y-2.5">
                  {entry.suggested_action === "OPEN_TRANSLATE" && (
                    <Link href="/app/translate" className="wv-btn-secondary inline-flex items-center px-4 text-xs">
                      Open Live Translate →
                    </Link>
                  )}
                  {entry.suggested_action === "OPEN_SCAN" && (
                    <Link href="/app/scan" className="wv-btn-secondary inline-flex items-center px-4 text-xs">
                      Open Menu Scanner →
                    </Link>
                  )}

                  {entry.sources && entry.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {entry.sources.map((s) => (
                        <SourceChip key={s.id} source={s} />
                      ))}
                    </div>
                  )}

                  {entry.interaction_id && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleFeedback(entry, "up")}
                        aria-label="Helpful answer"
                        aria-pressed={entry.rating === "up"}
                        className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border text-xs transition ${
                          entry.rating === "up"
                            ? "border-[var(--wv-success)] bg-[var(--wv-success-bg)] text-[var(--wv-success)]"
                            : "border-[var(--wv-border)] text-[var(--wv-text-muted)]"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleFeedback(entry, "down")}
                        aria-label="Unhelpful answer"
                        aria-pressed={entry.rating === "down"}
                        className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border text-xs transition ${
                          entry.rating === "down"
                            ? "border-[var(--wv-error)] bg-[var(--wv-error-bg)] text-[var(--wv-error)]"
                            : "border-[var(--wv-border)] text-[var(--wv-text-muted)]"
                        }`}
                      >
                        <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportTarget(entry)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--wv-border)] px-3 text-xs text-[var(--wv-text-muted)] hover:border-[var(--wv-error)] hover:text-[var(--wv-error)]"
                      >
                        <Flag className="h-3 w-3" aria-hidden="true" />
                        {tr("reportWrongFact")}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={transcriptEndRef} />
        </section>

        {/* Bottom Thumb Action Zone (in normal flow so it never overlaps transcript or chips) */}
        <section className="wv-card p-4 text-center sm:p-5">
          <p className="mb-3 text-xs font-medium text-[var(--wv-text-muted)]">
            {micState === "listening"
              ? interimText || tr("listening")
              : micState === "thinking"
                ? tr("thinking")
                : micState === "speaking"
                  ? tr("speaking")
                  : tr("tapToSpeak")}
          </p>

          <div className="flex justify-center">
            <MicButton state={micState} onClick={handleMicToggle} />
          </div>

          {/* Text fallback for noisy streets (PRD 11.6) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askQuestion(questionInput, "text");
            }}
            className="mt-4 flex items-center gap-2"
          >
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder={tr("askPlaceholder")}
              aria-label="Ask a text question"
              className="min-h-[44px] min-w-0 flex-1 rounded-full border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-4 text-sm text-[var(--wv-text)]"
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={!questionInput.trim() || micState === "thinking"}
              className="wv-btn-primary inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full p-0 disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>

      {/* Report Wrong Fact Dialog */}
      {reportTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B2118]/50 p-4"
        >
          <form
            onSubmit={(e) => void submitReport(e)}
            className="wv-card my-auto max-h-[90dvh] w-full max-w-md overflow-y-auto p-5 sm:p-6"
          >
            <div className="flex items-start justify-between">
              <h2 id="report-title" className="text-lg font-bold">
                {tr("reportWrongFact")}
              </h2>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="Close dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 line-clamp-2 rounded-lg bg-[var(--wv-surface-elevated)] p-2.5 text-xs text-[var(--wv-text-muted)]">
              “{reportTarget.text}”
            </p>
            <label htmlFor="report-reason" className="mt-4 block text-xs font-medium">
              Issue type
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
            >
              <option>Incorrect historical date or fact</option>
              <option>Outdated opening hours or ticket rule</option>
              <option>Cultural or religious sensitivity note</option>
              <option>Wrong landmark detected</option>
            </select>
            <label htmlFor="report-details" className="mt-3 block text-xs font-medium">
              Details (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Share what looked inaccurate so our editors can verify…"
              className="mt-1 w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3 text-sm"
            />
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setReportTarget(null)} className="wv-btn-secondary flex-1 text-sm">
                Cancel
              </button>
              <button type="submit" className="wv-btn-accent flex-1 text-sm">
                Submit report
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

export default function ConciergePage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="h-64 animate-pulse rounded-2xl bg-[var(--wv-surface)]" />
        </AppShell>
      }
    >
      <ConciergeContent />
    </Suspense>
  );
}
