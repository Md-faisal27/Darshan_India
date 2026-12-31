import type {
  ConfidenceLevel,
  Landmark,
  SourceCitation,
  UILanguage,
} from "../types/domain.ts";

export type ConciergeIntent = "landmark_question" | "translate" | "menu_help";

export function classifyIntent(question: string): ConciergeIntent {
  const q = question.toLowerCase();
  if (
    /\b(translate|how do you say|in hindi|in english|in spanish|in french|in german|in japanese|meaning of)\b/.test(
      q
    ) ||
    /अनुवाद|मतलब क्या/.test(q)
  ) {
    return "translate";
  }
  if (
    /\b(menu|scan|dish|ingredients?|allergen|jain|veg menu|read this sign)\b/.test(q) ||
    /मेनू|व्यंजन/.test(q)
  ) {
    return "menu_help";
  }
  return "landmark_question";
}

export interface GroundedAnswer {
  intent: ConciergeIntent;
  answer_text: string;
  sources: SourceCitation[];
  confidence: ConfidenceLevel;
  not_sure: boolean;
  suggested_action?: "OPEN_TRANSLATE" | "OPEN_SCAN";
  landmark_id: string | null;
  landmark_name: string | null;
}

const OUT_OF_SCOPE_PATTERNS = [
  /\b(bitcoin|crypto|stock price|weather tomorrow|next week weather|cricket score|election|ipl|flight delay|hotel booking|uber|ola|train pnr|netflix|recipe for pasta|write code|python script)\b/i,
  /शेयर बाज़ार|बिटकॉइन|क्रिकेट स्कोर|कल का मौसम/,
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

/**
 * Splits verified fact sheet into sentences and scores overlap against the user's question.
 */
function pickRelevantFacts(question: string, landmark: Landmark, lang: UILanguage): {
  excerpt: string[];
  score: number;
} {
  const content = landmark.content[lang];
  const q = question.toLowerCase();
  const tokens = tokenize(q);

  const pool = [
    ...content.quick_facts,
    ...content.fact_sheet.split(/(?<=[.!?।])\s+/),
    `Visiting hours: ${landmark.visiting_hours}.`,
    `Entry: ${landmark.entry_note}.`,
    ...content.etiquette_tips,
  ].filter((s) => s.trim().length > 8);

  const scored = pool.map((sentence) => {
    const s = sentence.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (s.includes(tok)) score += 2;
    }
    if (/(who built|built by|constructed|when|year|date|history|कब|किसने बनवाया|इतिहास)/.test(q) &&
        /(built|commissioned|completed|rebuilt|founded|1[5-9]\d{2}|20\d{2}|bce|ce|निर्माण|बनाया|ईस्वी)/.test(s)) {
      score += 4;
    }
    if (/(open|close|hours|timing|friday|ticket|entry|price|fee|खुला|बंद|समय|टिकट|प्रवेश)/.test(q) &&
        /(open|close|hours|daily|friday|free|ticket|entry|खुला|बंद|निःशुल्क|टिकट|प्रवेश)/.test(s)) {
      score += 5;
    }
    if (/(photo|camera|phone|dress|shoes|rule|etiquette|allowed|फ़ोटो|मोबाइल|जूते|कपड़े|नियम)/.test(q) &&
        /(photo|camera|phone|locker|shoes|modest|dress|respect|फ़ोटो|मोबाइल|जूते|शालीन|मर्यादा)/.test(s)) {
      score += 5;
    }
    if (/(why|aarti|ritual|famous|meaning|story|significance|क्यों|आरती|महत्व|कहानी|प्रसिद्ध)/.test(q) &&
        /(aarti|means|tradition|sacred|famous|known|marks|unesco|परंपरा|आरती|अर्थ|प्रसिद्ध)/.test(s)) {
      score += 4;
    }
    if (/(height|tall|size|how big|mirror|sundial|cannon|ऊँचा|ऊँचाई|कितना बड़ा)/.test(q) &&
        /(meter|m |ft|feet|tall|diameter|tons|kg|953|84|मीटर|टन|फीट)/.test(s)) {
      score += 4;
    }
    return { sentence: sentence.trim(), score };
  });

  const best = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const unique: string[] = [];
  for (const item of best) {
    if (!unique.some((u) => u.includes(item.sentence.slice(0, 28)))) {
      unique.push(item.sentence);
    }
    if (unique.length >= 3) break;
  }

  return {
    excerpt: unique,
    score: best[0]?.score ?? 0,
  };
}

export function buildGroundedAnswer(params: {
  question: string;
  language: UILanguage;
  landmark: Landmark | null;
  allLandmarks: Landmark[];
}): GroundedAnswer {
  const { question, language, allLandmarks } = params;
  const intent = classifyIntent(question);

  if (intent === "translate") {
    return {
      intent,
      answer_text:
        language === "hi"
          ? "यह लाइव अनुवाद का प्रश्न लगता है। तेज़ दो-तरफ़ा बातचीत के लिए अनुवाद टैब खोलें — वहाँ 6 भाषाओं में तुरंत बोलकर अनुवाद उपलब्ध है।"
          : "That sounds like a live translation request. Open the Translate tab for two-way spoken conversation across English, Hindi, Spanish, French, German, and Japanese.",
      sources: [],
      confidence: "high",
      not_sure: false,
      suggested_action: "OPEN_TRANSLATE",
      landmark_id: params.landmark?.id ?? null,
      landmark_name: params.landmark?.name ?? null,
    };
  }

  if (intent === "menu_help") {
    return {
      intent,
      answer_text:
        language === "hi"
          ? "किसी भी मेनू या साइन बोर्ड को पढ़ने और बोलकर सुनने के लिए स्कैन टैब खोलें और फ़ोटो लें।"
          : "To read and translate a menu or street sign, open the Scan tab and capture a clear photo — Darshan will list each dish with descriptions and read it aloud.",
      sources: [],
      confidence: "high",
      not_sure: false,
      suggested_action: "OPEN_SCAN",
      landmark_id: params.landmark?.id ?? null,
      landmark_name: params.landmark?.name ?? null,
    };
  }

  // Try matching a landmark explicitly mentioned in the question if none is nearby
  let target = params.landmark;
  const qLower = question.toLowerCase();
  const explicitMatch = allLandmarks.find(
    (lm) =>
      lm.status === "published" &&
      (qLower.includes(lm.name.toLowerCase().split("(")[0].trim()) ||
        (lm.name_hi && question.includes(lm.name_hi.split("(")[0].trim())))
  );
  if (explicitMatch) {
    target = explicitMatch;
  }

  const isOutOfScope = OUT_OF_SCOPE_PATTERNS.some((p) => p.test(question));

  if (!target || isOutOfScope) {
    const related = target
      ? target.content[language].quick_facts.slice(0, 2).join(" ")
      : "";
    return {
      intent,
      answer_text:
        language === "hi"
          ? target
            ? `मुझे इस विशिष्ट प्रश्न की प्रमाणित जानकारी उपलब्ध नहीं है। मैं केवल ${target.name_hi} के सत्यापित तथ्यों से उत्तर दे सकता हूँ। संबंधित तथ्य: ${related}`
            : "मैं इस बारे में निश्चित नहीं हूँ क्योंकि मेरे पास आपके वर्तमान स्थान से जुड़े सत्यापित तथ्य उपलब्ध नहीं हैं। किसी सूचीबद्ध स्मारक के पास जाएँ या उसका नाम लेकर पूछें।"
          : target
            ? `I'm not sure about that — I don't have a verified curated source for that detail. Here are closely related verified facts for ${target.name}: ${related}`
            : "I'm not sure about that, and I don't have a verified nearby landmark loaded yet. Walk closer to a curated landmark or ask by name (for example, Dashashwamedh Ghat, Taj Mahal, or Hawa Mahal).",
      sources: target ? target.content[language].sources : [],
      confidence: "low",
      not_sure: true,
      landmark_id: target?.id ?? null,
      landmark_name: target?.name ?? null,
    };
  }

  const content = target.content[language];
  const { excerpt, score } = pickRelevantFacts(question, target, language);

  if (score < 2 || excerpt.length === 0) {
    const fallbackFacts = content.quick_facts.slice(0, 2).join(" ");
    return {
      intent,
      answer_text:
        language === "hi"
          ? `मुझे इस सटीक सवाल के लिए सत्यापित डेटा नहीं मिला, इसलिए अनुमान लगाने के बजाय संबंधित प्रमाणित तथ्य बता रहा हूँ: ${fallbackFacts}`
          : `I'm not fully sure about that exact detail from our verified notes for ${target.name}. Rather than guess, here are closely related verified facts: ${fallbackFacts}`,
      sources: content.sources,
      confidence: "low",
      not_sure: true,
      landmark_id: target.id,
      landmark_name: target.name,
    };
  }

  // Handle "tell me the story / overview" gracefully
  if (/\b(story|overview|about this|tell me more|introduce|कहानी|बताओ|परिचय)\b/i.test(question)) {
    return {
      intent,
      answer_text: content.audio_script,
      sources: content.sources,
      confidence: "high",
      not_sure: false,
      landmark_id: target.id,
      landmark_name: target.name,
    };
  }

  const prefix =
    language === "hi"
      ? `${target.name_hi} के प्रमाणित स्रोतों के अनुसार: `
      : `According to verified notes for ${target.name}: `;

  return {
    intent,
    answer_text: `${prefix}${excerpt.join(" ")}`,
    sources: content.sources,
    confidence: score >= 5 ? "high" : "medium",
    not_sure: false,
    landmark_id: target.id,
    landmark_name: target.name,
  };
}
