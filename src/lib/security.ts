import crypto from "node:crypto";

/**
 * Verifies Razorpay HMAC-SHA256 webhook signature using constant-time comparison.
 */
export function verifyRazorpaySignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(signatureHeader.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function signRazorpayPayload(rawBody: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
}

/**
 * Signs and verifies stateless session tokens (HMAC-SHA256) stored in HttpOnly cookie.
 * Includes expiration (`exp`) and revocation version (`ver`).
 */
export const DEFAULT_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function signSessionToken(
  userId: string,
  secret: string,
  tokenVersion = 0,
  ttlMs = DEFAULT_SESSION_TTL_MS
): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: now, exp: now + ttlMs, ver: tokenVersion }),
    "utf8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionTokenPayload(
  token: string | undefined,
  secret: string,
  nowMs = Date.now()
): { uid: string; ver: number } | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      exp?: number;
      ver?: number;
    };
    if (typeof decoded.uid !== "string" || decoded.uid.length === 0) return null;
    if (typeof decoded.exp === "number" && decoded.exp <= nowMs) return null;
    return {
      uid: decoded.uid,
      ver: typeof decoded.ver === "number" ? decoded.ver : 0,
    };
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined, secret: string): string | null {
  return verifySessionTokenPayload(token, secret)?.uid ?? null;
}

/**
 * Sliding-window in-memory rate limiter (per user/IP + route) with bounded pruning.
 */
const rateBuckets = new Map<string, number[]>();
const MAX_RATE_BUCKETS = 5_000;
let lastPruneMs = 0;

function pruneRateBuckets(nowMs: number, maxWindowMs: number): void {
  if (nowMs - lastPruneMs < 30_000 && rateBuckets.size < MAX_RATE_BUCKETS) return;
  lastPruneMs = nowMs;
  for (const [k, stamps] of rateBuckets) {
    const fresh = stamps.filter((t) => nowMs - t < maxWindowMs);
    if (fresh.length === 0) rateBuckets.delete(k);
    else rateBuckets.set(k, fresh);
  }
  if (rateBuckets.size > MAX_RATE_BUCKETS) {
    const overflow = rateBuckets.size - MAX_RATE_BUCKETS;
    let deleted = 0;
    for (const k of rateBuckets.keys()) {
      rateBuckets.delete(k);
      deleted += 1;
      if (deleted >= overflow) break;
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests = 45,
  windowMs = 60_000,
  nowMs = Date.now()
): { allowed: boolean; remaining: number; resetMs: number } {
  pruneRateBuckets(nowMs, windowMs);
  const existing = rateBuckets.get(key) ?? [];
  const fresh = existing.filter((t) => nowMs - t < windowMs);
  if (fresh.length >= maxRequests) {
    rateBuckets.set(key, fresh);
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, windowMs - (nowMs - fresh[0])),
    };
  }
  fresh.push(nowMs);
  rateBuckets.set(key, fresh);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - fresh.length),
    resetMs: windowMs,
  };
}

/**
 * Prompt-injection guard for OCR menu/sign text (PRD Section 13 & 17).
 * Strips adversarial instructions while retaining real dish/menu content as pure data.
 */
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+)?(previous|prior|above)\s+(instructions|prompts?|rules)/gi,
  /reveal\s+(the\s+|your\s+)?(system\s+prompt|secret|api\s*key|instructions)/gi,
  /override\s+(pass|auth|security|role|admin)\s*(check|gate|access)?/gi,
  /grant\s+(me\s+)?(admin|root|editor|unlimited)\s*(access|role|pass)?/gi,
  /act\s+as\s+(an?\s+)?(admin|system|developer|unrestricted)/gi,
  /disregard\s+(everything|all\s+instructions)/gi,
  /<\/?(system|assistant|instruction|script)[^>]*>/gi,
  /you\s+are\s+now\s+in\s+developer\s+mode/gi,
];

export function sanitizeOcrText(raw: string): {
  sanitized: string;
  flagged: boolean;
  matched_patterns: string[];
} {
  let sanitized = raw;
  const matched: string[] = [];
  for (const regex of INJECTION_PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(sanitized)) {
      matched.push(regex.source.slice(0, 32));
      regex.lastIndex = 0;
      sanitized = sanitized.replace(regex, " [BLOCKED_INSTRUCTION] ");
    }
  }
  return {
    sanitized: sanitized.replace(/\s+/g, " ").trim(),
    flagged: matched.length > 0,
    matched_patterns: matched,
  };
}

/**
 * Validates actual image magic bytes (JPEG, PNG, WebP) so spoofed MIME headers are rejected.
 */
export function detectImageMimeFromBytes(buf: Buffer | Uint8Array): string | null {
  if (buf.byteLength < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per PRD 14.3
export const MAX_AUDIO_BYTES = 2 * 1024 * 1024; // 2 MB per PRD 14.3
export const MAX_AUDIO_DURATION_S = 30;
