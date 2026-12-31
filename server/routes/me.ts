import { Router } from "express";
import type { z } from "zod";
import {
  asyncHandler,
  clearSessionCookie,
  enforceRateLimit,
  requireAuth,
  requireSignedIn,
  sanitizeUser,
  sendApiError,
  validateBody,
  type AuthenticatedRequest,
} from "../lib/http";
import { preferencesPatchSchema, userReportSchema } from "../lib/schemas";
import { makeId } from "@/lib/store";
import { getRepo } from "../repositories";

export const meRouter = Router();

// PATCH /api/v1/me/preferences (requires signed-in user)
meRouter.patch(
  "/preferences",
  requireSignedIn("Sign in to update preferences."),
  validateBody(preferencesPatchSchema, "Invalid preferences."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const p = req.body as z.infer<typeof preferencesPatchSchema>;
    const updated = (await getRepo().updateUserPreferences(user.id, p)) ?? user;
    res.json({ user: sanitizeUser(updated) });
  })
);

// GET /api/v1/me/data (Full JSON export download)
meRouter.get(
  "/data",
  requireAuth("No active session found to export.", "OPEN_LOGIN"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const exported = await getRepo().exportUserData(user.id);
    const payload = {
      exported_at: new Date().toISOString(),
      dpdp_notice:
        "Raw voice audio is not stored by default. Only coarse city/landmark transcripts are retained.",
      profile: sanitizeUser(user),
      ...exported,
    };

    const dateStamp = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="darshan-my-data-${dateStamp}.json"`
    );
    res.setHeader("Cache-Control", "no-store");
    res.status(200).send(JSON.stringify(payload, null, 2));
  })
);

// DELETE /api/v1/me/data?scope=account|all|history (Cascading delete)
meRouter.delete(
  "/data",
  requireAuth("Session required."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const rawScope = String(req.query.scope || "history");
    const scope =
      rawScope === "account" || rawScope === "all" || rawScope === "history"
        ? rawScope
        : "history";

    if (scope === "account" && user.role === "admin") {
      sendApiError(res, "FORBIDDEN", "Admin accounts cannot be self-deleted.", 403);
      return;
    }

    const deletedCounts = await getRepo().deleteUserData(user, scope);
    if (scope === "account") clearSessionCookie(res);
    res.json({ ok: true, scope, ...deletedCounts });
  })
);

// POST /api/v1/me/reports (Submit a general user report to the admin review queue)
meRouter.post(
  "/reports",
  (req, res, next) => {
    if (!enforceRateLimit(req, res, "me-reports", undefined, 15)) return;
    next();
  },
  requireSignedIn("Sign in to submit a report."),
  validateBody(userReportSchema, "Invalid report details."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const body = req.body as z.infer<typeof userReportSchema>;
    const landmarkName = body.landmark_name?.trim() || null;

    const report = await getRepo().createReport({
      id: makeId("rep"),
      interaction_id: "user_report",
      user_id: user.id,
      landmark_id: null,
      landmark_name: landmarkName,
      question: landmarkName ? `User report · ${landmarkName}` : "User report",
      answer_excerpt: body.details.slice(0, 220),
      reason: body.reason,
      details: body.details,
      status: "open",
      resolved_by: null,
      resolved_at: null,
      resolution_note: null,
      created_at: new Date().toISOString(),
    });

    res.status(201).json({ ok: true, report });
  })
);
