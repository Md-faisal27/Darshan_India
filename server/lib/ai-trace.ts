/**
 * Lightweight, privacy-safe structured AI/OCR/translation span logger.
 * Emits zero PII, API keys, or raw user text — safe for log aggregators
 * and easy to forward to OpenTelemetry / Langfuse when LLM keys are enabled.
 */
export interface AiTraceSpan {
  traceId: string;
  operation: "concierge_ask" | "translate" | "menu_scan";
  engine: string;
  latencyMs: number;
  status: "ok" | "fallback" | "blocked";
  confidence?: "high" | "medium" | "low";
  notSure?: boolean;
  citationCount?: number;
  itemCount?: number;
  injectionBlocked?: boolean;
  sourceLang?: string;
  targetLang?: string;
}

export function recordAiTrace(span: AiTraceSpan): void {
  console.log(
    JSON.stringify({
      level: span.injectionBlocked ? "warn" : "info",
      event: "ai_trace",
      timestamp: new Date().toISOString(),
      ...span,
    })
  );
}
