"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Mic,
  Square,
  Volume2,
  Copy,
  Check,
  X,
  Users,
  ArrowLeft,
  AlertTriangle,
  CornerDownLeft,
  ChevronDown,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppProvider";
import { LANGUAGE_META, SUPPORTED_LANGUAGES } from "@/lib/i18n";
import {
  isSpeechRecognitionSupported,
  speakText,
  startListening,
  stopSpeaking,
  triggerHaptic,
} from "@/lib/speech";
import type { SupportedLanguage } from "@/types/domain";

type SourceOption = SupportedLanguage | "auto";

interface ConvoMessage {
  id: string;
  side: "a" | "b";
  source: SupportedLanguage;
  target: SupportedLanguage;
  original: string;
  translated: string;
}

export default function TranslatePage() {
  const { speechRate, showToast, openPaywall } = useApp();

  const [sourceOpt, setSourceOpt] = useState<SourceOption>("auto");
  const [targetLang, setTargetLang] = useState<SupportedLanguage>("hi");
  const [detectedLang, setDetectedLang] = useState<SupportedLanguage | null>(null);

  const [mode, setMode] = useState<"simple" | "conversation">("simple");
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [translating, setTranslating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Voice & conversation state
  const [listening, setListening] = useState<"simple" | "a" | "b" | null>(null);
  const [convoLangA, setConvoLangA] = useState<SupportedLanguage>("en");
  const [convoLangB, setConvoLangB] = useState<SupportedLanguage>("hi");
  const [convoMessages, setConvoMessages] = useState<ConvoMessage[]>([]);

  const stopListenRef = useRef<(() => void) | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const skipNextAutoRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const convoEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListenRef.current?.();
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (convoMessages.length > 0) {
      convoEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [convoMessages.length]);

  const callTranslateApi = useCallback(
    async (params: {
      input: string;
      src: SourceOption;
      tgt: SupportedLanguage;
      speak?: boolean;
    }): Promise<{
      source_lang: SupportedLanguage;
      target_lang: SupportedLanguage;
      translated_text: string;
    } | null> => {
      const cleaned = params.input.trim();
      if (!cleaned) return null;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setTranslating(true);
      setErrorMsg(null);

      const effectiveSource: SupportedLanguage = params.src === "auto" ? "en" : params.src;
      try {
        const res = await fetch("/api/v1/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            text: cleaned,
            source_lang: effectiveSource,
            target_lang: params.tgt,
            auto_detect: params.src === "auto",
          }),
        });
        const data = (await res.json()) as {
          source_lang: SupportedLanguage;
          target_lang: SupportedLanguage;
          translated_text: string;
          error?: { message: string };
        };
        if (res.status === 402) {
          openPaywall(data.error?.message);
          return null;
        }
        if (!res.ok) {
          setErrorMsg(data.error?.message || "Could not translate right now.");
          return null;
        }
        if (params.speak) {
          speakText({
            text: data.translated_text,
            lang: data.target_lang,
            rate: speechRate,
          });
        }
        return data;
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return null;
        setErrorMsg("Connection error. Please try again.");
        return null;
      } finally {
        if (!controller.signal.aborted) {
          setTranslating(false);
        }
      }
    },
    [openPaywall, speechRate]
  );

  // Google Translate–style debounced auto-translation while typing
  useEffect(() => {
    if (mode !== "simple") return;
    const trimmed = text.trim();
    if (!trimmed) {
      const clearTimer = window.setTimeout(() => {
        setTranslation("");
        setDetectedLang(null);
        setErrorMsg(null);
      }, 0);
      return () => window.clearTimeout(clearTimer);
    }
    if (skipNextAutoRef.current) {
      skipNextAutoRef.current = false;
      return;
    }
    const timer = window.setTimeout(async () => {
      const result = await callTranslateApi({
        input: trimmed,
        src: sourceOpt,
        tgt: targetLang,
      });
      if (result) {
        setTranslation(result.translated_text);
        if (sourceOpt === "auto") setDetectedLang(result.source_lang);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [text, sourceOpt, targetLang, mode, callTranslateApi]);

  const handleSwap = () => {
    triggerHaptic(10);
    const currentSrc = sourceOpt === "auto" ? detectedLang ?? "en" : sourceOpt;
    const nextSrc = targetLang;
    const nextTgt = currentSrc;
    setSourceOpt(nextSrc);
    setTargetLang(nextTgt);
    setDetectedLang(null);
    if (translation) {
      skipNextAutoRef.current = true;
      setText(translation);
      setTranslation(text);
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setTranslating(false);
    setText("");
    setTranslation("");
    setDetectedLang(null);
    setErrorMsg(null);
    stopSpeaking();
    textareaRef.current?.focus();
  };

  const handleCopy = async () => {
    if (!translation) return;
    try {
      await navigator.clipboard.writeText(translation);
      setCopied(true);
      showToast("Copied", "info");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      showToast("Could not copy text.", "error");
    }
  };

  const handleManualTranslate = async () => {
    if (!text.trim()) return;
    const result = await callTranslateApi({
      input: text,
      src: sourceOpt,
      tgt: targetLang,
    });
    if (result) {
      setTranslation(result.translated_text);
      if (sourceOpt === "auto") setDetectedLang(result.source_lang);
    }
  };

  const startVoice = (target: "simple" | "a" | "b") => {
    triggerHaptic(20);
    if (listening === target) {
      stopListenRef.current?.();
      setListening(null);
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      setErrorMsg("Voice input isn't supported in this browser. Type your text above instead.");
      return;
    }
    setErrorMsg(null);
    stopSpeaking();
    setListening(target);

    const speechLang: SupportedLanguage =
      target === "a"
        ? convoLangA
        : target === "b"
          ? convoLangB
          : sourceOpt === "auto"
            ? "en"
            : sourceOpt;

    stopListenRef.current = startListening({
      lang: speechLang,
      onInterim: (interim) => {
        if (target === "simple") setText(interim);
      },
      onFinal: async (spoken) => {
        setListening(null);
        if (target === "simple") {
          setText(spoken);
          const result = await callTranslateApi({
            input: spoken,
            src: sourceOpt,
            tgt: targetLang,
            speak: true,
          });
          if (result) {
            setTranslation(result.translated_text);
            if (sourceOpt === "auto") setDetectedLang(result.source_lang);
          }
        } else {
          const src = target === "a" ? convoLangA : convoLangB;
          const tgt = target === "a" ? convoLangB : convoLangA;
          const result = await callTranslateApi({
            input: spoken,
            src,
            tgt,
            speak: true,
          });
          if (result) {
            setConvoMessages((prev) => [
              ...prev,
              {
                id: `${Date.now()}`,
                side: target,
                source: result.source_lang,
                target: result.target_lang,
                original: spoken,
                translated: result.translated_text,
              },
            ]);
          }
        }
      },
      onError: (code) => {
        setListening(null);
        setErrorMsg(
          code === "not-allowed"
            ? "Microphone blocked. Allow mic access in browser settings."
            : "Didn't catch that. Tap the mic and try again."
        );
      },
      onEnd: () => setListening(null),
    });
  };

  // --- CONVERSATION VIEW (like Google Translate Conversation mode) ---
  if (mode === "conversation") {
    return (
      <AppShell>
        <div className="mx-auto flex max-w-xl flex-col gap-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                stopListenRef.current?.();
                setListening(null);
                setMode("simple");
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[var(--wv-text-muted)] hover:bg-[var(--wv-surface-elevated)] hover:text-[var(--wv-text)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Translate
            </button>
            <span className="text-xs font-medium text-[var(--wv-text-muted)]">Conversation</span>
          </div>

          {errorMsg && (
            <div role="alert" className="flex items-center gap-2 rounded-2xl bg-[var(--wv-error-bg)] px-4 py-3 text-sm text-[var(--wv-error)]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Transcript Canvas */}
          <div
            aria-live="polite"
            className="flex min-h-[240px] max-h-[48dvh] flex-col gap-3 overflow-y-auto rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-3.5 sm:min-h-[280px] sm:p-4"
          >
            {convoMessages.length === 0 ? (
              <div className="m-auto text-center">
                <Users className="mx-auto h-8 w-8 text-[var(--wv-text-muted)]/60" aria-hidden="true" />
                <p className="mt-2 text-sm text-[var(--wv-text-muted)]">
                  Tap either mic below to talk
                </p>
              </div>
            ) : (
              convoMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-3 sm:p-3.5 ${
                    msg.side === "a"
                      ? "mr-4 bg-[var(--wv-surface-elevated)] text-[var(--wv-text)] sm:mr-8"
                      : "wv-monument-card ml-4 sm:ml-8"
                  }`}
                >
                  <p className="break-words text-xs opacity-75">{msg.original}</p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <p className="min-w-0 break-words text-base font-medium leading-snug sm:text-lg">
                      {msg.translated}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakText({ text: msg.translated, lang: msg.target, rate: speechRate })
                      }
                      aria-label="Listen"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
            <div ref={convoEndRef} />
          </div>

          {/* Dual Language Mics */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-3 sm:gap-3 sm:p-4">
            <div className="flex min-w-0 flex-col items-center gap-2">
              <select
                aria-label="Speaker A language"
                value={convoLangA}
                onChange={(e) => setConvoLangA(e.target.value as SupportedLanguage)}
                className="min-h-[36px] max-w-full truncate rounded-full bg-transparent px-1.5 text-center text-xs font-medium text-[var(--wv-text)] sm:px-2 sm:text-sm"
              >
                {SUPPORTED_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_META[code].name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => startVoice("a")}
                aria-label={`Speak ${LANGUAGE_META[convoLangA].name}`}
                aria-pressed={listening === "a"}
                className={`inline-flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition active:scale-95 sm:h-16 sm:w-16 ${
                  listening === "a"
                    ? "bg-[#D64545] text-white"
                    : "bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
                }`}
              >
                {listening === "a" ? (
                  <Square className="h-6 w-6 fill-current" aria-hidden="true" />
                ) : (
                  <Mic className="h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setConvoLangA(convoLangB);
                setConvoLangB(convoLangA);
              }}
              aria-label="Swap languages"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--wv-border)] text-[var(--wv-text-muted)] hover:border-[var(--wv-accent)] sm:h-10 sm:w-10"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex min-w-0 flex-col items-center gap-2">
              <select
                aria-label="Speaker B language"
                value={convoLangB}
                onChange={(e) => setConvoLangB(e.target.value as SupportedLanguage)}
                className="min-h-[36px] max-w-full truncate rounded-full bg-transparent px-1.5 text-center text-xs font-medium text-[var(--wv-text)] sm:px-2 sm:text-sm"
              >
                {SUPPORTED_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_META[code].name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => startVoice("b")}
                aria-label={`Speak ${LANGUAGE_META[convoLangB].name}`}
                aria-pressed={listening === "b"}
                className={`inline-flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition active:scale-95 sm:h-16 sm:w-16 ${
                  listening === "b"
                    ? "bg-[#6B1E2E] text-[#FAF6EE] ring-2 ring-[#B08D57]"
                    : "bg-[#1F4E4A] text-[#FAF6EE] ring-1 ring-[#B08D57]/60"
                }`}
              >
                {listening === "b" ? (
                  <Square className="h-6 w-6 fill-current" aria-hidden="true" />
                ) : (
                  <Mic className="h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  // --- SIMPLE GOOGLE TRANSLATE–STYLE VIEW ---
  const sourceLabel =
    sourceOpt === "auto"
      ? detectedLang
        ? `${LANGUAGE_META[detectedLang].name} · Detected`
        : "Detect language"
      : LANGUAGE_META[sourceOpt].name;

  return (
    <AppShell>
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        {/* Clean Language Bar */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 sm:gap-2">
          <div className="relative min-w-0">
            <select
              aria-label="Source language"
              value={sourceOpt}
              onChange={(e) => {
                setSourceOpt(e.target.value as SourceOption);
                setDetectedLang(null);
              }}
              className="min-h-[44px] w-full min-w-0 truncate appearance-none rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] pr-7 pl-2.5 text-center text-xs font-semibold text-[var(--wv-text)] transition hover:border-[var(--wv-accent)] sm:min-h-[46px] sm:pr-8 sm:pl-4 sm:text-sm"
            >
              <option value="auto">Detect language</option>
              {SUPPORTED_LANGUAGES.map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_META[code].name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--wv-text-muted)] sm:right-3 sm:h-4 sm:w-4" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap languages"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--wv-text-muted)] transition hover:bg-[var(--wv-surface-elevated)] hover:text-[var(--wv-text)] sm:h-11 sm:w-11"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="relative min-w-0">
            <select
              aria-label="Target language"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value as SupportedLanguage)}
              className="min-h-[44px] w-full min-w-0 truncate appearance-none rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] pr-7 pl-2.5 text-center text-xs font-semibold text-[var(--wv-text)] transition hover:border-[var(--wv-accent)] sm:min-h-[46px] sm:pr-8 sm:pl-4 sm:text-sm"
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

        {/* Source Input Card */}
        <section className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4 shadow-sm transition focus-within:border-[var(--wv-accent)]/60 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--wv-text-muted)]">{sourceLabel}</span>
            {text && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear text"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--wv-text-muted)] hover:bg-[var(--wv-surface-elevated)] hover:text-[var(--wv-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <textarea
            ref={textareaRef}
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleManualTranslate();
              }
            }}
            placeholder={listening === "simple" ? "Listening…" : "Enter text"}
            aria-label="Text to translate"
            className="mt-2 w-full resize-none bg-transparent text-xl leading-snug font-normal text-[var(--wv-text)] placeholder:text-[var(--wv-text-muted)]/60 focus:outline-none sm:text-2xl"
          />

          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              disabled={!text.trim()}
              onClick={() =>
                speakText({
                  text,
                  lang: sourceOpt === "auto" ? detectedLang ?? "en" : sourceOpt,
                  rate: speechRate,
                })
              }
              aria-label="Listen to source text"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--wv-text-muted)] transition hover:bg-[var(--wv-surface-elevated)] hover:text-[var(--wv-text)] disabled:opacity-30"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            </button>

            {text.trim() && (
              <button
                type="button"
                onClick={() => void handleManualTranslate()}
                aria-label="Translate now"
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[var(--wv-surface-elevated)] px-3 text-xs font-medium text-[var(--wv-text-muted)] hover:text-[var(--wv-text)]"
              >
                <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Translate
              </button>
            )}
          </div>
        </section>

        {/* Output Translation Card (signature tinted card like Google Translate) */}
        {(translation || translating) && (
          <section
            aria-live="polite"
            className="wv-monument-card rounded-3xl p-4 sm:p-5"
          >
            <span className="text-xs font-medium text-white/75">
              {LANGUAGE_META[targetLang].name}
            </span>

            {translating && !translation ? (
              <div className="mt-3 h-8 w-3/4 animate-pulse rounded-lg bg-white/15" />
            ) : (
              <p
                className={`mt-2 break-words text-xl leading-snug font-medium text-[#FAF6EE] transition-opacity sm:text-2xl ${
                  translating ? "opacity-75" : "opacity-100"
                }`}
              >
                {translation}
              </p>
            )}

            <div className="mt-4 flex items-center justify-end gap-1">
              <button
                type="button"
                disabled={!translation}
                onClick={() =>
                  speakText({ text: translation, lang: targetLang, rate: speechRate })
                }
                aria-label="Listen to translation"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 disabled:opacity-40"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!translation}
                onClick={() => void handleCopy()}
                aria-label="Copy translation"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-5 w-5 text-[#EFE4D2]" aria-hidden="true" />
                ) : (
                  <Copy className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </section>
        )}

        {errorMsg && (
          <div role="alert" className="flex items-center gap-2 rounded-2xl bg-[var(--wv-error-bg)] px-4 py-3 text-sm text-[var(--wv-error)]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Google Translate–style Bottom Voice & Conversation Controls */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 pt-2 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              setConvoLangA(sourceOpt === "auto" ? detectedLang ?? "en" : sourceOpt);
              setConvoLangB(targetLang);
              setMode("conversation");
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--wv-border)] bg-[var(--wv-surface)] px-4 text-sm font-medium text-[var(--wv-text)] transition hover:border-[var(--wv-accent)]"
          >
            <Users className="h-4 w-4 text-[var(--wv-accent)]" aria-hidden="true" />
            Conversation
          </button>

          <div className="relative flex items-center justify-center">
            {listening === "simple" && (
              <span
                aria-hidden="true"
                className="wv-pulse-ring absolute h-[68px] w-[68px] rounded-full bg-[#D64545]/45"
              />
            )}
            <button
              type="button"
              onClick={() => startVoice("simple")}
              aria-label={listening === "simple" ? "Stop listening" : "Speak to translate"}
              aria-pressed={listening === "simple"}
              className={`relative z-10 inline-flex h-[68px] w-[68px] items-center justify-center rounded-full shadow-lg transition active:scale-95 ${
                listening === "simple"
                  ? "bg-[#D64545] text-white"
                  : "bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
              }`}
            >
              {listening === "simple" ? (
                <Square className="h-7 w-7 fill-current" aria-hidden="true" />
              ) : (
                <Mic className="h-7 w-7" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
