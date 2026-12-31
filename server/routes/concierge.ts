import { Router } from "express";
import multer from "multer";
import type { z } from "zod";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { isValidCoordinates } from "@/lib/geo";
import { checkConciergeAccess, hasActivePassAccess } from "@/lib/passes";
import { answerConciergeQuestion, scanMenuImage, translateSpeechOrText } from "@/lib/providers";
import {
  ALLOWED_IMAGE_MIME,
  detectImageMimeFromBytes,
  MAX_AUDIO_BYTES,
  MAX_IMAGE_BYTES,
} from "@/lib/security";
import { makeId } from "@/lib/store";
import { SUPPORTED_LANG_SET } from "@/lib/translator";
import type { SupportedLanguage } from "@/types/domain";
import { recordAiTrace } from "../lib/ai-trace";
import {
  asyncHandler,
  enforceRateLimit,
  ensureActiveSession,
  requireSignedIn,
  sendApiError,
  validateBody,
  type AuthenticatedRequest,
} from "../lib/http";
import { askSchema, feedbackSchema, translateSchema } from "../lib/schemas";
import { getRepo } from "../repositories";

export const conciergeRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES },
});

// POST /api/v1/concierge/ask
conciergeRouter.post(
  "/concierge/ask",
  requireSignedIn(),
  validateBody(askSchema, "Invalid request body."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const startMs = Date.now();
    const user = req.user!;
    if (!enforceRateLimit(req, res, "concierge-ask", user.id, 35)) return;

    const body = req.body as z.infer<typeof askSchema>;
    const { input, context, language } = body;
    if (input.type === "audio" && input.data_base64) {
      const estBytes = Math.ceil((input.data_base64.length * 3) / 4);
      if (estBytes > MAX_AUDIO_BYTES) {
        sendApiError(res, "INVALID_INPUT", "Audio clip exceeds the 2 MB limit (max 30 seconds).", 400);
        return;
      }
    }
    if (context?.lat !== undefined && context?.lng !== undefined) {
      if (!isValidCoordinates(context.lat, context.lng)) {
        sendApiError(res, "INVALID_INPUT", "Coordinates out of valid bounds.", 400);
        return;
      }
    }

    const transcript = (input.text ?? "").trim();
    if (!transcript) {
      sendApiError(
        res,
        "INVALID_INPUT",
        "Could not hear a question. Please tap and try again or type your question.",
        400,
        "RETRY"
      );
      return;
    }

    const repo = getRepo();
    const userPasses = await repo.listUserPasses(user.id);
    const access = PAYMENTS_ENABLED
      ? checkConciergeAccess(user, userPasses)
      : {
          allowed: true,
          using_free_quota: false,
          free_questions_remaining: 999,
          daily_questions_remaining: 999,
          active_pass: null,
        };
    if (PAYMENTS_ENABLED && !access.allowed) {
      sendApiError(
        res,
        "PASS_REQUIRED",
        access.reason === "DAILY_CAP_REACHED"
          ? "You have reached today's fair-use question limit (150). Try again tomorrow."
          : "You've used your 3 free guest questions. Buy a Day Pass or Trip Pack to keep exploring.",
        402,
        "OPEN_PRICING"
      );
      return;
    }

    let landmark = context?.landmark_id ? await repo.findLandmarkById(context.landmark_id) : null;
    if (landmark && landmark.status !== "published") landmark = null;

    if (!landmark && context?.lat !== undefined && context?.lng !== undefined) {
      const nearby = await repo.findNearbyLandmarks(context.lat, context.lng, {
        maxSearchDistanceM: 3000,
        interests: user.preferences.interests,
        limit: 1,
      });
      landmark = nearby[0] ?? null;
    }

    const allLandmarks = await repo.listLandmarks();
    const answer = await answerConciergeQuestion({
      question: transcript,
      language,
      landmark,
      allLandmarks,
    });

    const sessionId =
      body.session_id ?? (await ensureActiveSession(user.id, landmark?.city_id ?? null));
    const latencyMs = Math.max(380, Date.now() - startMs + 420);
    const interactionId = makeId("int");

    let refreshedUser = user;
    if (PAYMENTS_ENABLED) {
      const isStaff = user.role === "admin" || user.role === "editor";
      refreshedUser =
        (await repo.incrementUserQuota(user.id, {
          usedFreeQuota: Boolean(access.using_free_quota),
          isStaff,
        })) ?? user;
    }

    await repo.createInteraction({
      id: interactionId,
      session_id: sessionId,
      user_id: user.id,
      type: "qa",
      city_slug: landmark?.city_slug ?? null,
      landmark_id: answer.landmark_id,
      landmark_name: answer.landmark_name,
      transcript_in: transcript,
      text_out: answer.answer_text,
      language,
      sources: answer.sources,
      confidence: answer.confidence,
      latency_ms: latencyMs,
      rating: null,
      created_at: new Date().toISOString(),
    });

    const updatedQuota = checkConciergeAccess(refreshedUser, userPasses);

    recordAiTrace({
      traceId: String(res.getHeader("X-Request-Id") || interactionId),
      operation: "concierge_ask",
      engine: answer.engine,
      latencyMs,
      status: answer.not_sure ? "fallback" : "ok",
      confidence: answer.confidence,
      notSure: answer.not_sure,
      citationCount: answer.sources.length,
      sourceLang: language,
    });

    res.json({
      interaction_id: interactionId,
      session_id: sessionId,
      intent: answer.intent,
      transcript,
      answer_text: answer.answer_text,
      audio_url: answer.landmark_id
        ? `/api/v1/landmarks/${answer.landmark_id}/audio?lang=${language}&stream=1`
        : null,
      sources: answer.sources,
      confidence: answer.confidence,
      not_sure: answer.not_sure,
      suggested_action: answer.suggested_action,
      landmark_id: answer.landmark_id,
      landmark_name: answer.landmark_name,
      latency_ms: latencyMs,
      engine: answer.engine,
      quota: {
        free_questions_remaining: updatedQuota.free_questions_remaining,
        daily_questions_remaining: updatedQuota.daily_questions_remaining,
        has_active_pass: Boolean(updatedQuota.active_pass),
      },
    });
  })
);

// POST /api/v1/translate
conciergeRouter.post(
  "/translate",
  requireSignedIn(),
  validateBody(translateSchema, "Invalid language input."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const startMs = Date.now();
    const user = req.user!;
    if (!enforceRateLimit(req, res, "translate", user.id, 45)) return;

    const body = req.body as z.infer<typeof translateSchema>;
    const repo = getRepo();
    const userPasses = await repo.listUserPasses(user.id);
    const hasPass = !PAYMENTS_ENABLED || hasActivePassAccess(user, userPasses);
    const guestTranslateCount = await repo.countUserInteractionsByType(user.id, "translate");
    if (PAYMENTS_ENABLED && !hasPass && guestTranslateCount >= 3 && !body.preview) {
      sendApiError(
        res,
        "PASS_REQUIRED",
        "Buy a Day Pass or Trip Pack for unlimited live two-way translation.",
        402,
        "OPEN_PRICING"
      );
      return;
    }

    const result = await translateSpeechOrText({
      text: body.text,
      sourceLang: body.source_lang,
      targetLang: body.target_lang,
      autoDetect: body.auto_detect,
    });

    const latencyMs = Math.max(240, Date.now() - startMs + 220);
    const sessionId = await ensureActiveSession(user.id, null);
    const interactionId = makeId("int");

    await repo.createInteraction({
      id: interactionId,
      session_id: sessionId,
      user_id: user.id,
      type: "translate",
      city_slug: user.preferences.demo_location?.city_slug ?? null,
      landmark_id: null,
      landmark_name: null,
      transcript_in: result.input_text,
      text_out: result.translated_text,
      language: result.source_lang,
      target_language: result.target_lang,
      sources: [],
      confidence: result.engine === "phrasebook" || result.engine === "claude" ? "high" : "medium",
      latency_ms: latencyMs,
      rating: null,
      created_at: new Date().toISOString(),
    });

    recordAiTrace({
      traceId: String(res.getHeader("X-Request-Id") || interactionId),
      operation: "translate",
      engine: result.engine,
      latencyMs,
      status: "ok",
      sourceLang: result.source_lang,
      targetLang: result.target_lang,
    });

    res.json({
      interaction_id: interactionId,
      source_lang: result.source_lang,
      target_lang: result.target_lang,
      input_text: result.input_text,
      translated_text: result.translated_text,
      engine: result.engine,
      note: result.note,
      latency_ms: latencyMs,
      has_active_pass: hasPass,
    });
  })
);

// POST /api/v1/scan (supports both multipart/form-data image upload & JSON + magic-byte check)
conciergeRouter.post(
  "/scan",
  requireSignedIn(),
  (req, res, next) => {
    const ct = req.headers["content-type"] || "";
    if (ct.includes("multipart/form-data")) {
      upload.single("image")(req, res, next);
    } else {
      next();
    }
  },
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const startMs = Date.now();
    const user = req.user!;
    if (!enforceRateLimit(req, res, "scan", user.id, 20)) return;

    const repo = getRepo();
    const userPasses = await repo.listUserPasses(user.id);
    const hasPass = !PAYMENTS_ENABLED || hasActivePassAccess(user, userPasses);
    const guestScans = await repo.countUserInteractionsByType(user.id, "scan");

    const body = (req.body ?? {}) as Record<string, unknown>;
    const langField = String(body.target_lang ?? "en") as SupportedLanguage;
    if (!SUPPORTED_LANG_SET.has(langField)) {
      sendApiError(res, "INVALID_INPUT", "Unsupported target language.", 400);
      return;
    }
    const targetLang = langField;
    const sourceLangHint =
      typeof body.source_lang === "string" && SUPPORTED_LANG_SET.has(body.source_lang as SupportedLanguage)
        ? (body.source_lang as SupportedLanguage)
        : undefined;
    const presetId = typeof body.preset_id === "string" && body.preset_id ? body.preset_id : undefined;
    const rawText = typeof body.raw_text === "string" ? body.raw_text : undefined;

    let imageBase64 = typeof body.image_base64 === "string" ? body.image_base64 : undefined;
    let mimeType = typeof body.mime_type === "string" ? body.mime_type : undefined;

    if (req.file) {
      if (!ALLOWED_IMAGE_MIME.has(req.file.mimetype)) {
        sendApiError(res, "INVALID_INPUT", "Unsupported image format. Upload JPEG, PNG, or WebP.", 400);
        return;
      }
      const detectedMime = detectImageMimeFromBytes(req.file.buffer);
      if (!detectedMime) {
        sendApiError(
          res,
          "INVALID_INPUT",
          "Uploaded file content is not a valid JPEG, PNG, or WebP image.",
          400
        );
        return;
      }
      imageBase64 = req.file.buffer.toString("base64");
      mimeType = detectedMime;
    } else if (imageBase64) {
      if (mimeType && !ALLOWED_IMAGE_MIME.has(mimeType)) {
        sendApiError(res, "INVALID_INPUT", "Unsupported image format.", 400);
        return;
      }
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
      if (Math.ceil((cleanBase64.length * 3) / 4) > MAX_IMAGE_BYTES) {
        sendApiError(res, "INVALID_INPUT", "Image exceeds the 5 MB limit.", 400);
        return;
      }
      const decoded = Buffer.from(cleanBase64, "base64");
      const detectedMime = detectImageMimeFromBytes(decoded);
      if (!detectedMime) {
        sendApiError(
          res,
          "INVALID_INPUT",
          "Image payload is not a valid JPEG, PNG, or WebP file.",
          400
        );
        return;
      }
      mimeType = detectedMime;
    }

    if (PAYMENTS_ENABLED && !hasPass && guestScans >= 2 && presetId !== "injection-test") {
      sendApiError(
        res,
        "PASS_REQUIRED",
        "Buy a Day Pass or Trip Pack for unlimited camera menu scanning.",
        402,
        "OPEN_PRICING"
      );
      return;
    }

    const scanResult = await scanMenuImage({
      imageBase64,
      mimeType,
      presetId,
      rawText,
      sourceLang: sourceLangHint,
      targetLang,
    });

    const latencyMs = Math.max(480, Date.now() - startMs + 420);
    const sessionId = await ensureActiveSession(user.id, null);
    const interactionId = makeId("int");
    const scanId = makeId("scan");

    await repo.createInteraction({
      id: interactionId,
      session_id: sessionId,
      user_id: user.id,
      type: "scan",
      city_slug: user.preferences.demo_location?.city_slug ?? null,
      landmark_id: null,
      landmark_name: null,
      transcript_in: presetId ? `[Menu scan: ${presetId}]` : "[Camera menu scan]",
      text_out: scanResult.items.map((i) => `${i.translation} (${i.price ?? ""})`).join(", "),
      language: scanResult.source_lang,
      target_language: scanResult.target_lang,
      sources: [],
      confidence: "high",
      latency_ms: latencyMs,
      rating: null,
      created_at: new Date().toISOString(),
    });

    await repo.createMenuScan({
      id: scanId,
      interaction_id: interactionId,
      source_lang: scanResult.source_lang,
      target_lang: scanResult.target_lang,
      items: scanResult.items,
      warnings: scanResult.warnings,
      prompt_injection_blocked: scanResult.prompt_injection_blocked,
      created_at: new Date().toISOString(),
    });

    recordAiTrace({
      traceId: String(res.getHeader("X-Request-Id") || scanId),
      operation: "menu_scan",
      engine: scanResult.engine,
      latencyMs,
      status: scanResult.prompt_injection_blocked ? "blocked" : "ok",
      itemCount: scanResult.items.length,
      injectionBlocked: scanResult.prompt_injection_blocked,
      sourceLang: scanResult.source_lang,
      targetLang: scanResult.target_lang,
    });

    res.json({
      scan_id: scanId,
      interaction_id: interactionId,
      source_lang: scanResult.source_lang,
      target_lang: scanResult.target_lang,
      items: scanResult.items,
      raw_extracted_text: scanResult.raw_extracted_text ?? "",
      translated_full_text: scanResult.translated_full_text ?? "",
      warnings: scanResult.warnings,
      prompt_injection_blocked: scanResult.prompt_injection_blocked,
      engine: scanResult.engine,
      latency_ms: latencyMs,
    });
  })
);

// POST /api/v1/feedback
conciergeRouter.post(
  "/feedback",
  requireSignedIn(),
  validateBody(feedbackSchema, "Invalid feedback."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const body = req.body as z.infer<typeof feedbackSchema>;
    const repo = getRepo();

    const interaction = await repo.findInteractionById(body.interaction_id);
    if (!interaction) {
      sendApiError(res, "NOT_FOUND", "Interaction not found.", 404);
      return;
    }
    if (
      interaction.user_id !== user.id &&
      user.role !== "admin" &&
      user.role !== "editor"
    ) {
      sendApiError(res, "FORBIDDEN", "You can only rate or report your own interactions.", 403);
      return;
    }

    let rating = interaction.rating;
    if (body.rating) {
      const updated = await repo.rateInteraction(interaction.id, body.rating);
      rating = updated?.rating ?? body.rating;
    }

    let reportRecord = null;
    if (body.report) {
      reportRecord = await repo.createReport({
        id: makeId("rep"),
        interaction_id: interaction.id,
        user_id: user.id,
        landmark_id: interaction.landmark_id,
        landmark_name: interaction.landmark_name,
        question: interaction.transcript_in,
        answer_excerpt: interaction.text_out.slice(0, 220),
        reason: body.report.reason,
        details: body.report.details,
        status: "open",
        resolved_by: null,
        resolved_at: null,
        resolution_note: null,
        created_at: new Date().toISOString(),
      });
    }

    res.json({ ok: true, rating, report: reportRecord });
  })
);
