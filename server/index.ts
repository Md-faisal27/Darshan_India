import "./lib/env";
import crypto from "node:crypto";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { disconnectMongo } from "./db/mongo";
import { getDatabaseHealth, initDatabase } from "./repositories";
import { authRouter } from "./routes/auth";
import { meRouter } from "./routes/me";
import { catalogRouter } from "./routes/catalog";
import { conciergeRouter } from "./routes/concierge";
import { commerceRouter, handleRazorpayWebhook } from "./routes/commerce";
import { adminRouter } from "./routes/admin";
import { cmsRouter } from "./routes/cms";
import { adminCmsRouter } from "./routes/adminCms";
import { sendApiError } from "./lib/http";

const PORT = Number(process.env.PORT || process.env.API_PORT || 4000);
const FRONTEND_ORIGINS = (
  process.env.FRONTEND_ORIGIN || "http://localhost:3000,http://127.0.0.1:3000"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function assertProductionConfig(): void {
  if (process.env.NODE_ENV !== "production") return;
  const sessionSecret = process.env.WAYVOICE_SESSION_SECRET || "";
  if (
    sessionSecret.length < 24 ||
    sessionSecret.includes("change-in-prod") ||
    sessionSecret.includes("change-me")
  ) {
    throw new Error(
      "WAYVOICE_SESSION_SECRET must be set to a strong random string (24+ chars) in production."
    );
  }
  const hasGoogleId = Boolean(process.env.GOOGLE_CLIENT_ID?.trim());
  const hasGoogleSecret = Boolean(process.env.GOOGLE_CLIENT_SECRET?.trim());
  if (hasGoogleId !== hasGoogleSecret) {
    throw new Error(
      "Both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set together."
    );
  }
  if (PAYMENTS_ENABLED) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    if (!webhookSecret || webhookSecret.includes("local") || webhookSecret.includes("change-me")) {
      throw new Error(
        "RAZORPAY_WEBHOOK_SECRET must be configured with a production secret when payments are enabled."
      );
    }
  }
}

const app = express();
app.disable("x-powered-by");

const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
app.set("trust proxy", Number.isFinite(trustProxyHops) && trustProxyHops > 0 ? trustProxyHops : false);

// Security headers, request correlation ID, and structured request logging
app.use((req, res, next) => {
  const startMs = Date.now();
  const incomingId = req.header("x-request-id");
  const requestId =
    incomingId && /^[a-zA-Z0-9_-]{6,64}$/.test(incomingId)
      ? incomingId
      : crypto.randomUUID();
  res.setHeader("X-Request-Id", requestId);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  res.on("finish", () => {
    if (req.path === "/api/v1/health" && res.statusCode < 400) return;
    console.log(
      JSON.stringify({
        level: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
        requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - startMs,
      })
    );
  });
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || FRONTEND_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  })
);

app.use(cookieParser());

// Raw body MUST be parsed before express.json() for Razorpay HMAC-SHA256 verification
app.post(
  "/api/v1/webhooks/razorpay",
  express.raw({ type: "*/*", limit: "1mb" }),
  (req, res, next) => {
    Promise.resolve(handleRazorpayWebhook(req, res)).catch(next);
  }
);

app.use(express.json({ limit: "6mb" }));

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.json({
    ok: true,
    service: "darshan-express-api",
    database: getDatabaseHealth(),
    timestamp: new Date().toISOString(),
  });
});

// Modular API routers
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/me", meRouter);
app.use("/api/v1/cms", cmsRouter);
app.use("/api/v1/admin/cms", adminCmsRouter);
app.use("/api/v1", catalogRouter);
app.use("/api/v1", conciergeRouter);
app.use("/api/v1", commerceRouter);
app.use("/api/v1/admin", adminRouter);

// API 404 fallback
app.use("/api", (_req, res) => {
  sendApiError(res, "NOT_FOUND", "API endpoint not found.", 404);
});

// Central error handler (JSON syntax, URI errors, Multer limits, unexpected errors)
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const requestId = String(res.getHeader("X-Request-Id") || "unknown");
  if (err instanceof multer.MulterError) {
    const msg =
      err.code === "LIMIT_FILE_SIZE"
        ? "File exceeds the maximum upload size limit."
        : "Invalid file upload.";
    sendApiError(res, "INVALID_INPUT", msg, 400);
    return;
  }
  if (err instanceof SyntaxError && "body" in err) {
    sendApiError(res, "INVALID_INPUT", "Invalid JSON payload.", 400);
    return;
  }
  if (err instanceof URIError) {
    sendApiError(res, "INVALID_INPUT", "Malformed URL encoding.", 400);
    return;
  }
  console.error(
    JSON.stringify({
      level: "error",
      requestId,
      method: req.method,
      path: req.path,
      message: err instanceof Error ? err.message : String(err),
    })
  );
  sendApiError(res, "UPSTREAM_FAILED", "Internal server error.", 500);
});

async function bootstrap(): Promise<void> {
  assertProductionConfig();
  const repo = await initDatabase();
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Darshan Express API listening on http://localhost:${PORT} (db=${repo.backend})`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`[Express] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectMongo().catch(() => undefined);
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((err) => {
  console.error("[Express] Fatal startup error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
