import type { Request, Response } from "express";
import { Router } from "express";
import type { z } from "zod";
import { PAYMENTS_ENABLED } from "@/lib/config";
import {
  checkConciergeAccess,
  formatRemainingTime,
  getActivePass,
  getUnusedPasses,
} from "@/lib/passes";
import { createRazorpayOrder, getRazorpayWebhookSecret } from "@/lib/providers";
import { signRazorpayPayload, verifyRazorpaySignature } from "@/lib/security";
import { makeId } from "@/lib/store";
import {
  asyncHandler,
  enforceRateLimit,
  requireSignedIn,
  sendApiError,
  validateBody,
  type AuthenticatedRequest,
} from "../lib/http";
import { orderCreateSchema } from "../lib/schemas";
import { getRepo } from "../repositories";

export const commerceRouter = Router();

// GET /api/v1/orders
commerceRouter.get(
  "/orders",
  requireSignedIn("Sign in to view your orders."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const orders = await getRepo().listUserOrders(req.user!.id);
    res.json({ orders });
  })
);

// POST /api/v1/orders
commerceRouter.post(
  "/orders",
  requireSignedIn("Sign in to place an order."),
  validateBody(orderCreateSchema, "Select DAY or TRIP7 pass product."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (!PAYMENTS_ENABLED) {
      sendApiError(
        res,
        "FORBIDDEN",
        "Payments are currently disabled. All features are free to use.",
        403
      );
      return;
    }

    const user = req.user!;
    if (!enforceRateLimit(req, res, "orders", user.id, 15)) return;

    const body = req.body as z.infer<typeof orderCreateSchema>;
    const repo = getRepo();
    const product = await repo.findPassProductByCode(body.product_code);
    if (!product) {
      sendApiError(res, "NOT_FOUND", "Pass product not found.", 404);
      return;
    }

    const receipt = `DR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const rzpOrder = await createRazorpayOrder({ amountInr: product.price_inr, receipt });
    const order = await repo.createOrder({
      id: makeId("ord"),
      user_id: user.id,
      product_id: product.id,
      product_code: product.code,
      razorpay_order_id: rzpOrder.id,
      razorpay_payment_id: null,
      amount_inr: product.price_inr,
      payment_method: body.payment_method,
      status: "created",
      created_at: new Date().toISOString(),
      paid_at: null,
      refunded_at: null,
      receipt_number: receipt,
    });

    const webhookPayloadObj =
      rzpOrder.mode === "demo"
        ? {
            event: "payment.captured",
            payload: {
              payment: {
                entity: {
                  id: `pay_demo_${Date.now().toString(36)}`,
                  order_id: order.razorpay_order_id,
                  amount: product.price_inr * 100,
                  currency: "INR",
                  method: body.payment_method === "card" ? "card" : "upi",
                  status: "captured",
                },
              },
            },
          }
        : null;

    const demoRaw = webhookPayloadObj ? JSON.stringify(webhookPayloadObj) : null;
    const demoSignature = demoRaw ? signRazorpayPayload(demoRaw, getRazorpayWebhookSecret()) : null;

    res.json({
      order,
      product,
      mode: rzpOrder.mode,
      razorpay_key_id: process.env.RAZORPAY_KEY_ID || null,
      demo_webhook:
        rzpOrder.mode === "demo" ? { raw_body: demoRaw, signature: demoSignature } : null,
    });
  })
);

// GET /api/v1/passes/active
commerceRouter.get(
  "/passes/active",
  requireSignedIn("Sign in to view your passes."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const allUserPasses = await getRepo().listUserPasses(user.id);
    const activePass = getActivePass(allUserPasses, user.id);
    const unusedPasses = getUnusedPasses(allUserPasses, user.id);
    const access = checkConciergeAccess(user, allUserPasses);

    res.json({
      active_pass: activePass,
      remaining_label: activePass ? formatRemainingTime(activePass) : null,
      unused_count: unusedPasses.length,
      passes: allUserPasses,
      access: {
        allowed: access.allowed,
        free_questions_remaining: access.free_questions_remaining,
        daily_questions_remaining: access.daily_questions_remaining,
        has_active_pass: Boolean(activePass),
      },
    });
  })
);

// POST /api/v1/passes/:id/activate
commerceRouter.post(
  "/passes/:id/activate",
  requireSignedIn("Sign in to activate a pass."),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const outcome = await getRepo().activateUserPass(req.user!.id, String(req.params.id));

    if (outcome.status === "NOT_FOUND") {
      sendApiError(res, "NOT_FOUND", "Pass not found.", 404);
      return;
    }
    if (outcome.status === "ALREADY_USED") {
      sendApiError(res, "INVALID_INPUT", "This pass has already been activated or expired.", 400);
      return;
    }

    res.json({ pass: outcome.pass, status: "active" });
  })
);

// Raw-body Razorpay webhook handler (mounted directly before express.json)
export async function handleRazorpayWebhook(req: Request, res: Response): Promise<void> {
  const rawBody = Buffer.isBuffer(req.body)
    ? req.body.toString("utf8")
    : typeof req.body === "string"
      ? req.body
      : JSON.stringify(req.body ?? {});
  const signature = req.header("x-razorpay-signature") ?? null;

  if (!verifyRazorpaySignature(rawBody, signature, getRazorpayWebhookSecret())) {
    sendApiError(res, "UNAUTHENTICATED", "Invalid Razorpay webhook signature. Request rejected.", 401);
    return;
  }

  let parsed: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
  };
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    sendApiError(res, "INVALID_INPUT", "Invalid webhook JSON body.", 400);
    return;
  }

  const event = parsed.event;
  const payment = parsed.payload?.payment?.entity;
  const razorpayOrderId = payment?.order_id;
  const razorpayPaymentId = payment?.id;

  if (!razorpayOrderId || !razorpayPaymentId) {
    sendApiError(res, "INVALID_INPUT", "Missing order_id or payment id.", 400);
    return;
  }

  const repo = getRepo();
  if (event === "payment.failed") {
    await repo.markOrderFailed(razorpayOrderId, razorpayPaymentId);
    res.json({ ok: true, status: "failed_recorded" });
    return;
  }

  if (event !== "payment.captured") {
    res.json({ ok: true, ignored_event: event ?? "unknown" });
    return;
  }

  const result = await repo.captureOrderAndIssuePasses(razorpayOrderId, razorpayPaymentId);
  if (result.state !== "ok") {
    sendApiError(res, "NOT_FOUND", "Matching order or product not found.", 404);
    return;
  }

  res.json({
    ok: true,
    verified: true,
    order: result.order,
    passes_created: result.passes?.length ?? 0,
    passes: result.passes ?? [],
    idempotent: result.alreadyProcessed,
  });
}
