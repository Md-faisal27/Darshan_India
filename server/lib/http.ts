import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodTypeAny } from "zod";
import type { ApiErrorPayload, UserRecord, UserRole } from "@/types/domain";
import { getSessionSecret } from "@/lib/providers";
import {
  checkRateLimit,
  signSessionToken,
  verifySessionTokenPayload,
} from "@/lib/security";
import { getRepo } from "../repositories";

export const SESSION_COOKIE_NAME = "wv_session";

export interface AuthenticatedRequest extends Request {
  user?: UserRecord | null;
  isNewUser?: boolean;
}

export function isCookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return process.env.NODE_ENV === "production";
}

export function sendApiError(
  res: Response,
  code: ApiErrorPayload["error"]["code"],
  message: string,
  status: number,
  action?: ApiErrorPayload["error"]["action"]
): Response {
  const payload: ApiErrorPayload = {
    error: { code, message, ...(action ? { action } : {}) },
  };
  return res.status(status).json(payload);
}

export function asyncHandler(
  fn: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req as AuthenticatedRequest, res, next)).catch(next);
  };
}

export function enforceRateLimit(
  req: Request,
  res: Response,
  routeKey: string,
  userId?: string,
  maxRequests = 60
): boolean {
  // Uses Express req.ip (respects configured `trust proxy` hops instead of trusting raw headers)
  const ip = req.ip || req.socket.remoteAddress || "local";
  const result = checkRateLimit(`${routeKey}:${userId ?? ip}`, maxRequests, 60_000);
  if (!result.allowed) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil(result.resetMs / 1000))));
    sendApiError(
      res,
      "RATE_LIMITED",
      "Too many requests. Please wait a moment and try again.",
      429,
      "RETRY"
    );
    return false;
  }
  return true;
}

export async function getCurrentUser(req: Request): Promise<UserRecord | null> {
  const raw = (req.cookies as Record<string, string | undefined> | undefined)?.[
    SESSION_COOKIE_NAME
  ];
  const payload = verifySessionTokenPayload(raw, getSessionSecret());
  if (!payload) return null;
  const user = await getRepo().findUserById(payload.uid);
  if (!user) return null;
  if ((user.token_version ?? 0) !== payload.ver) return null;
  return user;
}

export function attachSessionCookie(res: Response, userId: string, tokenVersion = 0): void {
  const token = signSessionToken(userId, getSessionSecret(), tokenVersion);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30 * 1000,
    secure: isCookieSecure(),
  });
}

export function clearSessionCookie(res: Response): void {
  res.cookie(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isCookieSecure(),
  });
}

export function sanitizeUser(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    display_name: user.display_name,
    role: user.role,
    auth_provider: user.auth_provider,
    guest_questions_used: user.guest_questions_used,
    guest_narrations_previewed: user.guest_narrations_previewed,
    daily_questions_used: user.daily_questions_used,
    preferences: user.preferences,
    created_at: user.created_at,
  };
}

export async function ensureActiveSession(userId: string, cityId: string | null): Promise<string> {
  return getRepo().ensureActiveSession(userId, cityId);
}

export function requireAuth(
  message = "Authentication required.",
  action?: ApiErrorPayload["error"]["action"]
): RequestHandler {
  return (req, res, next) => {
    getCurrentUser(req)
      .then((user) => {
        if (!user) {
          sendApiError(res, "UNAUTHENTICATED", message, 401, action);
          return;
        }
        (req as AuthenticatedRequest).user = user;
        next();
      })
      .catch(next);
  };
}

export function requireSignedIn(
  message = "Please sign in to access Guide, Translate, and Scan."
): RequestHandler {
  return (req, res, next) => {
    getCurrentUser(req)
      .then((user) => {
        if (!user || user.role === "guest") {
          sendApiError(res, "UNAUTHENTICATED", message, 401, "OPEN_LOGIN");
          return;
        }
        (req as AuthenticatedRequest).user = user;
        next();
      })
      .catch(next);
  };
}

export function requireRole(
  allowedRoles: UserRole[],
  message = "Insufficient permissions.",
  action?: ApiErrorPayload["error"]["action"]
): RequestHandler {
  return (req, res, next) => {
    getCurrentUser(req)
      .then((user) => {
        if (!user || user.role === "guest") {
          sendApiError(
            res,
            "UNAUTHENTICATED",
            "Please sign in with an authorized staff account.",
            401,
            "OPEN_LOGIN"
          );
          return;
        }
        if (!allowedRoles.includes(user.role)) {
          sendApiError(res, "FORBIDDEN", message, 403, action);
          return;
        }
        (req as AuthenticatedRequest).user = user;
        next();
      })
      .catch(next);
  };
}

/**
 * Validates req.body against a Zod schema, replacing req.body with parsed data
 * or returning a consistent 400 INVALID_INPUT error payload.
 */
export function validateBody<T extends ZodTypeAny>(
  schema: T,
  fallbackMessage = "Invalid request body."
): RequestHandler {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        "INVALID_INPUT",
        parsed.error.issues[0]?.message ?? fallbackMessage,
        400
      );
      return;
    }
    req.body = parsed.data;
    next();
  };
}
