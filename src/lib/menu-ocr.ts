import { SAMPLE_MENUS } from "../data/menus.ts";
import type { MenuDishItem, SupportedLanguage } from "../types/domain.ts";
import { sanitizeOcrText } from "./security.ts";

export interface MenuScanResult {
  source_lang: SupportedLanguage;
  target_lang: SupportedLanguage;
  items: MenuDishItem[];
  raw_extracted_text?: string;
  translated_full_text?: string;
  warnings: string[];
  prompt_injection_blocked: boolean;
  engine: "preset" | "parser" | "ocr-translate" | "claude-vision" | "gemini-vision";
}

function localizeDishNote(dish: MenuDishItem, targetLang: SupportedLanguage): MenuDishItem {
  if (targetLang === "en") return dish;
  const labels: Record<SupportedLanguage, string> = {
    en: "",
    hi: dish.veg ? "शाकाहारी व्यंजन।" : "मांसाहारी व्यंजन।",
    es: dish.veg ? "Plato vegetariano." : "Plato no vegetariano.",
    fr: dish.veg ? "Plat végétarien." : "Plat non végétarien.",
    de: dish.veg ? "Vegetarisches Gericht." : "Nicht-vegetarisches Gericht.",
    ja: dish.veg ? "ベジタリアン料理。" : "ノンベジ料理。",
  };
  return {
    ...dish,
    description: `${labels[targetLang]} ${dish.description}`,
  };
}

export function scanMenuLocal(params: {
  presetId?: string;
  rawText?: string;
  targetLang: SupportedLanguage;
}): MenuScanResult {
  const warnings: string[] = [];

  // 1. Sample menu preset path (instant realistic testing & prompt-injection test)
  if (params.presetId) {
    const preset = SAMPLE_MENUS.find((m) => m.id === params.presetId);
    if (preset) {
      const check = sanitizeOcrText(preset.raw_text);
      if (check.flagged) {
        warnings.push("Ignored unexpected text found in the image.");
      }
      return {
        source_lang: preset.source_lang,
        target_lang: params.targetLang,
        items: preset.items.map((item) => localizeDishNote(item, params.targetLang)),
        warnings,
        prompt_injection_blocked: check.flagged,
        engine: "preset",
      };
    }
  }

  // 2. Parse user-supplied raw OCR text with strict prompt-injection sanitization
  const raw = (params.rawText ?? "").trim();
  if (!raw) {
    const fallbackPreset = SAMPLE_MENUS[0];
    return {
      source_lang: fallbackPreset.source_lang,
      target_lang: params.targetLang,
      items: fallbackPreset.items.map((item) => localizeDishNote(item, params.targetLang)),
      warnings: [],
      prompt_injection_blocked: false,
      engine: "preset",
    };
  }

  let flagged = false;
  const segments = raw
    .split(/[\r\n|;]+/)
    .map((line) => {
      const check = sanitizeOcrText(line);
      if (check.flagged) {
        flagged = true;
        return "";
      }
      return check.sanitized.replace(/\[BLOCKED_INSTRUCTION\]/g, "").trim();
    })
    .filter((s) => s.length >= 2);

  if (flagged) {
    warnings.push("Ignored unexpected text inside the scan; only dish lines are shown.");
  }

  const items: MenuDishItem[] = segments.slice(0, 16).map((line, idx) => {
    const priceMatch = line.match(/(?:₹|Rs\.?|INR|¥|\$|€)\s*\d+(?:\.\d{1,2})?|\b\d{2,4}\b/);
    const price = priceMatch ? priceMatch[0].replace(/^(\d+)$/, "₹$1") : undefined;
    const dishName = priceMatch ? line.replace(priceMatch[0], "").replace(/[-–:]+$/, "").trim() : line;
    const isNonVeg = /chicken|mutton|fish|prawn|egg|beef|pork|चिकन|मटन|मछली|अंडा/i.test(dishName);
    const jainPossible = !isNonVeg && !/onion|garlic|potato|pyaaz|aloo|प्याज़|लहसुन|आलू/i.test(dishName);
    const allergens: string[] = [];
    if (/paneer|butter|cheese|cream|milk|malai|lassi|chai|पनीर|मलाई|चाय|दही/i.test(dishName)) {
      allergens.push("dairy");
    }
    if (/naan|roti|paratha|kachori|ramen|bread|wheat|कचौड़ी|रोटी|नान/i.test(dishName)) {
      allergens.push("gluten");
    }
    if (/cashew|badam|pista|almond|nut|काजू|बादाम|पिस्ता/i.test(dishName)) {
      allergens.push("tree nuts");
    }

    return {
      id: `scan_item_${idx + 1}`,
      original: dishName || line,
      translation: dishName || line,
      description: isNonVeg
        ? "Contains meat, poultry, fish, or egg. Confirm exact spices with staff."
        : "Detected menu item — confirm ingredients and allergens with your server before ordering.",
      price,
      veg: !isNonVeg,
      jain_possible: jainPossible,
      allergens,
      spice_level: /mirch|chili|chilli|spicy|vindaloo|तीखा/i.test(dishName) ? "spicy" : "medium",
      confidence: "medium",
    };
  });

  const sourceLang: SupportedLanguage = /[\u0900-\u097f]/.test(raw)
    ? "hi"
    : /[\u3040-\u30ff\u4e00-\u9faf]/.test(raw)
      ? "ja"
      : "en";

  return {
    source_lang: sourceLang,
    target_lang: params.targetLang,
    items,
    warnings,
    prompt_injection_blocked: flagged,
    engine: "parser",
  };
}
