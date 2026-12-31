import { QUICK_GLOSSARY, TRAVEL_PHRASEBOOK } from "../data/phrasebook.ts";
import type { SupportedLanguage } from "../types/domain.ts";

export const SUPPORTED_LANG_SET = new Set<SupportedLanguage>([
  "en",
  "hi",
  "es",
  "fr",
  "de",
  "ja",
]);

export function detectLanguage(text: string): SupportedLanguage {
  if (/[\u3040-\u30ff\u4e00-\u9faf]/.test(text)) return "ja";
  if (/[\u0900-\u097f]/.test(text)) return "hi";
  const lower = text.toLowerCase();
  if (/[¿¡ñ]|(\bhola\b|\bgracias\b|\bcuánto\b|\bdónde\b|\bpor favor\b|\bagua\b)/.test(lower)) {
    return "es";
  }
  if (/\b(bonjour|merci|combien|s'il vous plaît|où|entrée|addition|eau)\b/.test(lower)) {
    return "fr";
  }
  if (/[äöüß]|(\bhallo\b|\bdanke\b|\bwie viel\b|\bbitte\b|\bwo ist\b|\bwasser\b)/.test(lower)) {
    return "de";
  }
  return "en";
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/[?.!,।¿¡]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface TranslationResult {
  source_lang: SupportedLanguage;
  target_lang: SupportedLanguage;
  input_text: string;
  translated_text: string;
  engine: "phrasebook" | "glossary" | "mymemory" | "claude" | "gemini";
  note?: string;
}

export function translateTextLocal(params: {
  text: string;
  sourceLang: SupportedLanguage;
  targetLang: SupportedLanguage;
  autoDetect?: boolean;
}): TranslationResult {
  const cleaned = params.text.trim();
  const sourceLang = params.autoDetect ? detectLanguage(cleaned) : params.sourceLang;
  const targetLang = params.targetLang;

  if (sourceLang === targetLang) {
    return {
      source_lang: sourceLang,
      target_lang: targetLang,
      input_text: cleaned,
      translated_text: cleaned,
      engine: "phrasebook",
      note: "Source and target languages are identical.",
    };
  }

  const normInput = normalize(cleaned);

  // 1. Exact or substring phrasebook match
  for (const entry of TRAVEL_PHRASEBOOK) {
    const candidate = normalize(entry.text[sourceLang] ?? "");
    if (
      candidate &&
      (normInput === candidate ||
        (normInput.length >= 6 && (candidate.includes(normInput) || normInput.includes(candidate))))
    ) {
      return {
        source_lang: sourceLang,
        target_lang: targetLang,
        input_text: cleaned,
        translated_text: entry.text[targetLang],
        engine: "phrasebook",
      };
    }
  }

  // 2. Reverse glossary match across English keys or source values
  const wordTokens = normInput.split(" ");
  const translatedWords: string[] = [];
  let hits = 0;

  // Check multi-word phrase "thank you"
  let work = normInput;
  for (const [engKey, map] of Object.entries(QUICK_GLOSSARY)) {
    const srcTerm = sourceLang === "en" ? engKey : normalize(map[sourceLang] ?? "");
    const tgtTerm = targetLang === "en" ? engKey : map[targetLang];
    if (srcTerm && tgtTerm && work.includes(srcTerm)) {
      work = work.replace(srcTerm, `⟦${tgtTerm}⟧`);
      hits++;
    }
  }

  if (hits > 0 && work.replace(/[⟦⟧]/g, "").trim().length > 0) {
    const composed = work.replace(/⟦([^⟧]+)⟧/g, "$1").trim();
    const fullyMatched = wordTokens.every((t) =>
      Object.entries(QUICK_GLOSSARY).some(([k, m]) => {
        const s = sourceLang === "en" ? k : normalize(m[sourceLang] ?? "");
        return s.includes(t) || t.includes(s);
      })
    );
    return {
      source_lang: sourceLang,
      target_lang: targetLang,
      input_text: cleaned,
      translated_text: fullyMatched ? composed : `${composed}`,
      engine: "glossary",
    };
  }

  // 3. Honest fallback when no exact phrasebook match is available
  for (const entry of TRAVEL_PHRASEBOOK) {
    if (entry.category === "help" && /help|problem|lost|मदद/.test(normInput)) {
      return {
        source_lang: sourceLang,
        target_lang: targetLang,
        input_text: cleaned,
        translated_text: entry.text[targetLang],
        engine: "phrasebook",
      };
    }
  }

  const labelByTarget: Record<SupportedLanguage, string> = {
    en: `"${cleaned}" — translation unavailable offline for this phrase.`,
    hi: `"${cleaned}" — इस वाक्य का ऑफ़लाइन अनुवाद उपलब्ध नहीं है।`,
    es: `"${cleaned}" — traducción sin conexión no disponible.`,
    fr: `"${cleaned}" — traduction hors ligne indisponible.`,
    de: `"${cleaned}" — Offline-Übersetzung nicht verfügbar.`,
    ja: `「${cleaned}」— この表現のオフライン翻訳は利用できません。`,
  };

  void translatedWords;
  return {
    source_lang: sourceLang,
    target_lang: targetLang,
    input_text: cleaned,
    translated_text: labelByTarget[targetLang],
    engine: "glossary",
  };
}
