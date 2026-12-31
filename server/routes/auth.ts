import crypto from "node:crypto";
import { Router } from "express";
import type { z } from "zod";
import { checkConciergeAccess, formatRemainingTime, getUnusedPasses, todayIsoDate } from "@/lib/passes";
import { isLiveLlmConfigured, isLiveRazorpayConfigured } from "@/lib/providers";
import { defaultPreferences, makeId } from "@/lib/store";
import {
  asyncHandler,
  attachSessionCookie,
  clearSessionCookie,
  enforceRateLimit,
  getCurrentUser,
  isCookieSecure,
  sanitizeUser,
  sendApiError,
  validateBody,
} from "../lib/http";
import { hashPasswordAsync, verifyPasswordAsync } from "../lib/passwords";
import { loginSchema, registerSchema } from "../lib/schemas";
import { getRepo } from "../repositories";
import type { UserRecord } from "@/types/domain";

export const authRouter = Router();

const OAUTH_STATE_COOKIE = "wv_oauth_state";

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function isDemoAuthEnabled(): boolean {
  // Fail-closed: passwordless demo role logins require explicit local opt-in
  return process.env.NODE_ENV !== "production" && process.env.WAYVOICE_DEMO_MODE === "true";
}

function getAppOrigin(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

function getGoogleRedirectUri(): string {
  return process.env.GOOGLE_REDIRECT_URI || `${getAppOrigin()}/api/v1/auth/google/callback`;
}

function safeNextPath(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "/app";
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/app";
}

async function buildPassStatus(user: UserRecord) {
  const passes = await getRepo().listUserPasses(user.id);
  const access = checkConciergeAccess(user, passes);
  const unusedCount = getUnusedPasses(passes, user.id).length;
  return {
    has_active_pass: Boolean(access.active_pass),
    active_pass: access.active_pass,
    remaining_label: access.active_pass ? formatRemainingTime(access.active_pass) : null,
    unused_count: unusedCount,
    free_questions_remaining: access.free_questions_remaining,
    daily_questions_remaining: access.daily_questions_remaining,
  };
}

// GET /api/v1/auth/session (does NOT auto-create guest accounts)
authRouter.get(
  "/session",
  asyncHandler(async (req, res) => {
    const user = await getCurrentUser(req);
    const modes = {
      llm: isLiveLlmConfigured() ? "live" : "demo-grounded",
      payments: isLiveRazorpayConfigured() ? "live" : "demo-verified-webhook",
      google_oauth: isGoogleOAuthConfigured(),
    };

    if (!user || user.role === "guest") {
      res.json({
        user: null,
        pass_status: {
          has_active_pass: false,
          active_pass: null,
          remaining_label: null,
          unused_count: 0,
          free_questions_remaining: 0,
          daily_questions_remaining: 0,
        },
        modes,
      });
      return;
    }

    const passStatus = await buildPassStatus(user);

    res.json({
      user: sanitizeUser(user),
      pass_status: passStatus,
      modes,
    });
  })
);

// POST /api/v1/auth/register (Email + Password account creation, rate limited)
authRouter.post(
  "/register",
  (req, res, next) => {
    if (!enforceRateLimit(req, res, "auth-register", undefined, 10)) return;
    next();
  },
  validateBody(registerSchema, "Invalid signup details."),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof registerSchema>;
    const email = body.email.toLowerCase();
    const repo = getRepo();
    if (await repo.findUserByEmail(email)) {
      sendApiError(
        res,
        "INVALID_INPUT",
        "An account with this email already exists. Please sign in instead.",
        409
      );
      return;
    }

    const created = await repo.createUser({
      id: makeId("usr"),
      email,
      phone: null,
      display_name: body.display_name,
      role: "traveler",
      auth_provider: "email",
      password_hash: await hashPasswordAsync(body.password),
      token_version: 0,
      guest_questions_used: 0,
      guest_narrations_previewed: 0,
      daily_questions_used: 0,
      daily_questions_date: todayIsoDate(),
      preferences: defaultPreferences(),
      created_at: new Date().toISOString(),
    });

    attachSessionCookie(res, created.id, created.token_version ?? 0);
    const passStatus = await buildPassStatus(created);
    res.status(201).json({ ok: true, user: sanitizeUser(created), pass_status: passStatus });
  })
);

// POST /api/v1/auth/login (Email + Password, rate limited; demo role logins disabled in production)
authRouter.post(
  "/login",
  (req, res, next) => {
    if (!enforceRateLimit(req, res, "auth-login", undefined, 20)) return;
    next();
  },
  validateBody(loginSchema, "Invalid login request."),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof loginSchema>;
    const repo = getRepo();

    if (body.provider === "password") {
      if (!body.email || !body.password) {
        sendApiError(res, "INVALID_INPUT", "Enter both email and password.", 400);
        return;
      }
      const target = await repo.findUserByEmail(body.email);
      if (!target) {
        sendApiError(res, "UNAUTHENTICATED", "No account found for that email. Create an account first.", 401);
        return;
      }
      if (!target.password_hash) {
        sendApiError(
          res,
          "UNAUTHENTICATED",
          target.auth_provider === "google"
            ? "This account uses Google Sign-In. Click Continue with Google."
            : "This account does not have a password set. Please create a new account.",
          401
        );
        return;
      }
      if (!(await verifyPasswordAsync(body.password, target.password_hash))) {
        sendApiError(res, "UNAUTHENTICATED", "Incorrect email or password.", 401);
        return;
      }
      attachSessionCookie(res, target.id, target.token_version ?? 0);
      const passStatus = await buildPassStatus(target);
      res.json({ ok: true, user: sanitizeUser(target), pass_status: passStatus });
      return;
    }

    if (!isDemoAuthEnabled()) {
      sendApiError(
        res,
        "FORBIDDEN",
        "Demo sign-in is disabled in this environment. Use email/password or Google Sign-In.",
        403
      );
      return;
    }

    let user = null;
    if (body.provider === "demo_admin") {
      user = await repo.findUserById("usr_admin");
    } else if (body.provider === "demo_editor") {
      user = await repo.findUserById("usr_editor");
    } else if (body.provider === "demo_traveler") {
      user = await repo.findUserById("usr_ananya");
    } else {
      user = (await getCurrentUser(req)) ?? null;
      if (!user) {
        user = await repo.createUser({
          id: makeId("usr_guest"),
          email: null,
          phone: null,
          display_name: "Guest Traveler",
          role: "guest",
          auth_provider: "guest",
          token_version: 0,
          guest_questions_used: 0,
          guest_narrations_previewed: 0,
          daily_questions_used: 0,
          daily_questions_date: todayIsoDate(),
          preferences: defaultPreferences(),
          created_at: new Date().toISOString(),
        });
      }
    }

    if (!user) {
      sendApiError(res, "NOT_FOUND", "Requested demo account is not seeded.", 404);
      return;
    }

    attachSessionCookie(res, user.id, user.token_version ?? 0);
    const passStatus = await buildPassStatus(user);
    res.json({ ok: true, user: sanitizeUser(user), pass_status: passStatus });
  })
);

// GET /api/v1/auth/google — Start real Google OAuth 2.0 flow
authRouter.get("/google", (req, res) => {
  const nextPath = safeNextPath(typeof req.query.next === "string" ? req.query.next : "/app");
  if (!isGoogleOAuthConfigured()) {
    res.redirect(`/login?next=${encodeURIComponent(nextPath)}&error=google_not_configured`);
    return;
  }

  const state = crypto.randomBytes(24).toString("hex");
  const payload = Buffer.from(JSON.stringify({ state, next: nextPath }), "utf8").toString(
    "base64url"
  );
  res.cookie(OAUTH_STATE_COOKIE, payload, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60 * 1000,
    secure: isCookieSecure(),
  });

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: getGoogleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// GET /api/v1/auth/google/callback — Verify OAuth state, exchange code, sign in user
authRouter.get(
  "/google/callback",
  asyncHandler(async (req, res) => {
    const rawStateCookie = (req.cookies as Record<string, string | undefined> | undefined)?.[
      OAUTH_STATE_COOKIE
    ];
    res.cookie(OAUTH_STATE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      secure: isCookieSecure(),
    });

    if (req.query.error) {
      res.redirect("/login?error=google_cancelled");
      return;
    }

    const code = typeof req.query.code === "string" ? req.query.code : "";
    const returnedState = typeof req.query.state === "string" ? req.query.state : "";
    if (!code || !returnedState || !rawStateCookie || !isGoogleOAuthConfigured()) {
      res.redirect("/login?error=google_failed");
      return;
    }

    let savedState = "";
    let nextPath = "/app";
    try {
      const parsed = JSON.parse(Buffer.from(rawStateCookie, "base64url").toString("utf8")) as {
        state?: string;
        next?: string;
      };
      savedState = parsed.state || "";
      nextPath = safeNextPath(parsed.next);
    } catch {
      res.redirect("/login?error=google_failed");
      return;
    }

    const a = Buffer.from(returnedState);
    const b = Buffer.from(savedState);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.redirect("/login?error=google_state_mismatch");
      return;
    }

    try {
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          redirect_uri: getGoogleRedirectUri(),
          grant_type: "authorization_code",
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!tokenRes.ok) {
        res.redirect("/login?error=google_token_failed");
        return;
      }
      const tokenData = (await tokenRes.json()) as { access_token?: string };
      if (!tokenData.access_token) {
        res.redirect("/login?error=google_token_failed");
        return;
      }

      const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(10_000),
      });
      if (!profileRes.ok) {
        res.redirect("/login?error=google_profile_failed");
        return;
      }
      const profile = (await profileRes.json()) as {
        email?: string;
        email_verified?: boolean;
        name?: string;
      };
      if (!profile.email || !profile.email_verified) {
        res.redirect("/login?error=google_unverified_email");
        return;
      }

      const email = profile.email.toLowerCase();
      const displayName = (profile.name || email.split("@")[0]).trim().slice(0, 80);
      const repo = getRepo();
      let user = await repo.findUserByEmail(email);
      if (!user) {
        user = await repo.createUser({
          id: makeId("usr"),
          email,
          phone: null,
          display_name: displayName,
          role: "traveler",
          auth_provider: "google",
          token_version: 0,
          guest_questions_used: 0,
          guest_narrations_previewed: 0,
          daily_questions_used: 0,
          daily_questions_date: todayIsoDate(),
          preferences: defaultPreferences(),
          created_at: new Date().toISOString(),
        });
      }

      attachSessionCookie(res, user.id, user.token_version ?? 0);
      res.redirect(nextPath);
    } catch {
      res.redirect("/login?error=google_failed");
    }
  })
);

// POST /api/v1/auth/logout (revokes token server-side via token_version bump)
authRouter.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const user = await getCurrentUser(req);
    if (user) {
      await getRepo().bumpTokenVersion(user.id);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  })
);
