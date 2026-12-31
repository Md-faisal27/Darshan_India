"use client";

import type { SupportedLanguage } from "@/types/domain";

export type PhotoScript = "auto" | SupportedLanguage;

const LANG_TO_TESS: Record<SupportedLanguage, string> = {
  en: "eng",
  hi: "hin",
  es: "spa",
  fr: "fra",
  de: "deu",
  ja: "jpn",
};

/**
 * Loads an image Blob into an HTMLImageElement.
 */
function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image"));
    };
    img.src = url;
  });
}

/**
 * Preprocesses a signboard or menu photo onto a high-contrast grayscale canvas:
 * - Scales to ideal OCR resolution (upscales small crops, caps huge phone photos at 2000px)
 * - Stretches dynamic range (2%–98% histogram clipping) to cut shadows and glare
 * - Auto-inverts dark signboards (light/yellow text on dark green/blue/black backgrounds)
 * - Applies mild contrast sharpening for crisper letter edges
 */
export async function preprocessForOcr(blob: Blob): Promise<{
  normalCanvas: HTMLCanvasElement;
  invertedCanvas: HTMLCanvasElement;
  preferInverted: boolean;
}> {
  const img = await loadImage(blob);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  // Target ~1400–2000 px on the longer side for sharp OCR without running out of memory
  let scale = 1;
  const maxDim = Math.max(srcW, srcH);
  if (maxDim < 1100) scale = Math.min(2.6, 1400 / Math.max(1, maxDim));
  else if (maxDim > 2000) scale = 2000 / maxDim;

  const contentW = Math.max(1, Math.round(srcW * scale));
  const contentH = Math.max(1, Math.round(srcH * scale));
  // Add a clean white quiet-zone border so tightly cropped text edges aren't clipped by Tesseract
  const pad = 24;
  const w = contentW + pad * 2;
  const h = contentH + pad * 2;

  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = w;
  normalCanvas.height = h;
  const normalCtx = normalCanvas.getContext("2d", { willReadFrequently: true });

  const invertedCanvas = document.createElement("canvas");
  invertedCanvas.width = w;
  invertedCanvas.height = h;
  const invertedCtx = invertedCanvas.getContext("2d", { willReadFrequently: true });

  if (!normalCtx || !invertedCtx) {
    return { normalCanvas, invertedCanvas, preferInverted: false };
  }

  normalCtx.fillStyle = "#ffffff";
  normalCtx.fillRect(0, 0, w, h);
  normalCtx.imageSmoothingEnabled = true;
  normalCtx.imageSmoothingQuality = "high";
  normalCtx.drawImage(img, pad, pad, contentW, contentH);

  const imgData = normalCtx.getImageData(pad, pad, contentW, contentH);
  const d = imgData.data;
  const hist = new Uint32Array(256);
  const gray = new Uint8Array(contentW * contentH);
  let brightCount = 0;

  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    // Perceived luminance
    const l = Math.min(255, Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]));
    gray[p] = l;
    hist[l]++;
    if (l >= 170) brightCount++;
  }

  const totalPixels = contentW * contentH;
  const brightFrac = brightCount / Math.max(1, totalPixels);

  // Compute 2nd, 50th (median), and 98th percentiles for robust contrast stretching
  let low = 0;
  let median = 128;
  let high = 255;
  let acc = 0;
  const lowTarget = totalPixels * 0.02;
  const medTarget = totalPixels * 0.5;
  const highTarget = totalPixels * 0.98;
  let gotLow = false;
  let gotMed = false;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (!gotLow && acc >= lowTarget) {
      low = v;
      gotLow = true;
    }
    if (!gotMed && acc >= medTarget) {
      median = v;
      gotMed = true;
    }
    if (acc >= highTarget) {
      high = v;
      break;
    }
  }
  const span = Math.max(24, high - low);

  // Only default to inverted mode when the image itself is genuinely dark (not a white menu on a dark table)
  const preferInverted = median < 105 && brightFrac < 0.28;

  const normalOut = normalCtx.createImageData(contentW, contentH);
  const invertedOut = invertedCtx.createImageData(contentW, contentH);
  const nd = normalOut.data;
  const id = invertedOut.data;

  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    let val = ((gray[p] - low) * 255) / span;
    val = Math.max(0, Math.min(255, val));
    // Smooth, continuous mild S-curve blend (no discontinuity; preserves thin Hindi matras)
    const norm = val / 255;
    const smooth = 0.7 * norm + 0.3 * (norm * norm * (3 - 2 * norm));
    const nByte = Math.max(0, Math.min(255, Math.round(smooth * 255)));
    const iByte = 255 - nByte;

    nd[i] = nByte;
    nd[i + 1] = nByte;
    nd[i + 2] = nByte;
    nd[i + 3] = 255;

    id[i] = iByte;
    id[i + 1] = iByte;
    id[i + 2] = iByte;
    id[i + 3] = 255;
  }

  normalCtx.putImageData(normalOut, pad, pad);

  invertedCtx.fillStyle = "#ffffff";
  invertedCtx.fillRect(0, 0, w, h);
  invertedCtx.putImageData(invertedOut, pad, pad);

  return { normalCanvas, invertedCanvas, preferInverted };
}

function cleanOcrLine(raw: string): string {
  return raw
    .replace(/\.{2,}|…+|·{2,}|_{2,}/g, " ")
    .replace(/[|¦~^_`\\]+/g, " ")
    .replace(/^[.,:;!?\-–—•*·"'()\[\]{}\s]+/, "")
    .replace(/[\-–—•*·\\\[\]{}]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

interface TesseractLineLike {
  text: string;
  confidence: number;
  words?: Array<{ text: string; confidence: number }>;
}

function collectLinesAtThreshold(
  blocks: Array<{ paragraphs?: Array<{ lines?: TesseractLineLike[] }> }>,
  minConf: number
): { keptLines: string[]; confidences: number[] } {
  const keptLines: string[] = [];
  const confidences: number[] = [];
  for (const block of blocks) {
    for (const para of block.paragraphs ?? []) {
      for (const line of para.lines ?? []) {
        const lineWords = (line.words ?? []).filter(
          (w) => w.confidence >= minConf && /[\p{L}\p{N}]/u.test(w.text)
        );
        const candidate =
          lineWords.length > 0
            ? cleanOcrLine(lineWords.map((w) => w.text).join(" "))
            : cleanOcrLine(line.text);

        const lineConf =
          lineWords.length > 0
            ? lineWords.reduce((s, w) => s + w.confidence, 0) / lineWords.length
            : line.confidence;

        if (candidate.length >= 2 && /[\p{L}\p{N}]/u.test(candidate) && lineConf >= minConf) {
          keptLines.push(candidate);
          confidences.push(lineConf);
        }
      }
    }
  }
  return { keptLines, confidences };
}

function extractCleanTextFromPage(page: {
  text: string;
  confidence: number;
  blocks?: Array<{
    paragraphs?: Array<{
      lines?: TesseractLineLike[];
    }>;
  }> | null;
}): { text: string; avgConfidence: number; lineCount: number } {
  let keptLines: string[] = [];
  let confidences: number[] = [];

  if (Array.isArray(page.blocks) && page.blocks.length > 0) {
    const strict = collectLinesAtThreshold(page.blocks, 28);
    keptLines = strict.keptLines;
    confidences = strict.confidences;
    // Retry with lower threshold so single-word stylized signboards aren't completely discarded
    if (keptLines.length === 0) {
      const relaxed = collectLinesAtThreshold(page.blocks, 15);
      keptLines = relaxed.keptLines;
      confidences = relaxed.confidences;
    }
  }

  // Fallback to raw page.text if blocks weren't populated
  if (keptLines.length === 0 && page.text) {
    for (const rawLine of page.text.split(/\r?\n/)) {
      const cleaned = cleanOcrLine(rawLine);
      if (cleaned.length >= 2 && /[\p{L}\p{N}]/u.test(cleaned)) {
        keptLines.push(cleaned);
      }
    }
    return {
      text: keptLines.join("\n"),
      avgConfidence: page.confidence || 0,
      lineCount: keptLines.length,
    };
  }

  const avgConf =
    confidences.length > 0
      ? confidences.reduce((s, c) => s + c, 0) / confidences.length
      : page.confidence || 0;

  return {
    text: keptLines.join("\n"),
    avgConfidence: avgConf,
    lineCount: keptLines.length,
  };
}

function scoreResult(res: { text: string; avgConfidence: number; lineCount: number }): number {
  const letters = (res.text.match(/[\p{L}]/gu) ?? []).length;
  if (letters < 2) return 0;
  return res.avgConfidence * 0.75 + Math.min(25, letters * 0.5);
}

export interface SmartOcrOutput {
  text: string;
  detectedLang: SupportedLanguage;
  confidence: number;
  wasInverted: boolean;
}

/**
 * Runs multi-stage Tesseract OCR on a preprocessed photo, reusing workers
 * and testing both normal/inverted polarity when confidence is weak so both
 * dark signboards and light menus on dark tables read cleanly.
 */
export async function runSmartOcr(
  blob: Blob,
  script: PhotoScript,
  onStatus: (label: string, progress: number) => void
): Promise<SmartOcrOutput> {
  onStatus("Enhancing image…", 8);
  const { normalCanvas, invertedCanvas, preferInverted } = await preprocessForOcr(blob);
  const primaryCanvas = preferInverted ? invertedCanvas : normalCanvas;
  const altCanvas = preferInverted ? normalCanvas : invertedCanvas;

  const { createWorker, OEM, PSM } = await import("tesseract.js");

  const runWithWorker = async (
    tessLang: string,
    label: string,
    baseProg: number,
    spanProg: number
  ): Promise<{
    res: { text: string; avgConfidence: number; lineCount: number };
    inverted: boolean;
  }> => {
    let phaseLabel = label;
    let phaseBase = baseProg;
    let phaseSpan = spanProg;
    onStatus(phaseLabel, phaseBase);
    const worker = await createWorker(tessLang, OEM.LSTM_ONLY, {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          onStatus(phaseLabel, Math.round(phaseBase + m.progress * phaseSpan));
        } else if (m.status === "loading language traineddata") {
          onStatus("Downloading language pack…", phaseBase);
        }
      },
    });
    try {
      const recognizeCanvas = async (
        targetCanvas: HTMLCanvasElement,
        psm: string
      ) => {
        await worker.setParameters({
          tessedit_pageseg_mode: psm as unknown as typeof PSM.AUTO,
          preserve_interword_spaces: "1",
          user_defined_dpi: "300",
        });
        const rec = await worker.recognize(
          targetCanvas,
          { rotateAuto: true },
          { text: true, blocks: true }
        );
        return extractCleanTextFromPage(rec.data);
      };

      let best = await recognizeCanvas(primaryCanvas, PSM.AUTO);
      let usedInverted = preferInverted;

      // Try opposite polarity if text wasn't read crisply (handles glare, colored signs, dark tables)
      if (best.avgConfidence < 74 || best.text.length < 4) {
        phaseLabel = "Refining contrast…";
        phaseBase = Math.min(92, baseProg + Math.round(spanProg * 0.45));
        phaseSpan = Math.max(6, Math.round(spanProg * 0.25));
        const alt = await recognizeCanvas(altCanvas, PSM.AUTO);
        if (scoreResult(alt) > scoreResult(best) + 2) {
          best = alt;
          usedInverted = !preferInverted;
        }
      }

      // Try SINGLE_BLOCK layout (keeps horizontal two-column menu dish + price rows aligned!)
      if (best.avgConfidence < 72 || best.lineCount < 2) {
        phaseLabel = "Aligning menu rows…";
        phaseBase = Math.min(93, baseProg + Math.round(spanProg * 0.7));
        phaseSpan = Math.max(5, Math.round(spanProg * 0.15));
        const blockRes = await recognizeCanvas(
          usedInverted ? invertedCanvas : normalCanvas,
          PSM.SINGLE_BLOCK
        );
        if (scoreResult(blockRes) > scoreResult(best) + 1) {
          best = blockRes;
        }
      }

      // If still weak (e.g. scattered signboard lettering), retry SPARSE_TEXT on the winning canvas
      if (best.avgConfidence < 55 || best.text.length < 4) {
        phaseLabel = "Scanning signboard layout…";
        phaseBase = Math.min(95, baseProg + Math.round(spanProg * 0.85));
        phaseSpan = Math.max(4, Math.round(spanProg * 0.15));
        const sparse = await recognizeCanvas(
          usedInverted ? invertedCanvas : normalCanvas,
          PSM.SPARSE_TEXT
        );
        if (scoreResult(sparse) > scoreResult(best)) {
          best = sparse;
        }
      }

      return { res: best, inverted: usedInverted };
    } finally {
      await worker.terminate();
    }
  };

  if (script !== "auto") {
    const out = await runWithWorker(LANG_TO_TESS[script], "Reading text…", 12, 84);
    return {
      text: out.res.text,
      detectedLang: script,
      confidence: Math.round(out.res.avgConfidence),
      wasInverted: out.inverted,
    };
  }

  // AUTO mode: try English first (avoids Devanagari noise on Latin signs)
  const engOut = await runWithWorker("eng", "Reading English text…", 12, 42);
  let best = engOut.res;
  let bestLang: SupportedLanguage = "en";
  let bestInverted = engOut.inverted;

  if (engOut.res.avgConfidence < 72 || engOut.res.text.length < 6) {
    const hinOut = await runWithWorker("hin", "Checking Hindi text…", 56, 40);
    if (scoreResult(hinOut.res) > scoreResult(best) + 4) {
      best = hinOut.res;
      bestLang = "hi";
      bestInverted = hinOut.inverted;
    }
  }

  return {
    text: best.text,
    detectedLang: bestLang,
    confidence: Math.round(best.avgConfidence),
    wasInverted: bestInverted,
  };
}
