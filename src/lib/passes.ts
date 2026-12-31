import type { OrderRecord, PassProduct, PassRecord, UserRecord } from "../types/domain.ts";

export const GUEST_FREE_QUESTION_LIMIT = 3;
export const DAILY_PASS_QUESTION_CAP = 150;

export function todayIsoDate(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function refreshPassExpiry(pass: PassRecord, now = new Date()): PassRecord {
  if (pass.status === "active" && pass.expires_at) {
    if (new Date(pass.expires_at).getTime() <= now.getTime()) {
      return { ...pass, status: "expired" };
    }
  }
  return pass;
}

export function getActivePass(passes: PassRecord[], userId: string, now = new Date()): PassRecord | null {
  const userPasses = passes
    .filter((p) => p.user_id === userId)
    .map((p) => refreshPassExpiry(p, now));

  const active = userPasses
    .filter((p) => p.status === "active" && p.expires_at && new Date(p.expires_at).getTime() > now.getTime())
    .sort((a, b) => new Date(b.expires_at ?? 0).getTime() - new Date(a.expires_at ?? 0).getTime());

  return active[0] ?? null;
}

export function getUnusedPasses(passes: PassRecord[], userId: string): PassRecord[] {
  return passes.filter((p) => p.user_id === userId && p.status === "unused");
}

export function getRemainingPassMinutes(pass: PassRecord | null, now = new Date()): number {
  if (!pass || pass.status !== "active" || !pass.expires_at) return 0;
  const diffMs = new Date(pass.expires_at).getTime() - now.getTime();
  return Math.max(0, Math.floor(diffMs / 60000));
}

export function formatRemainingTime(pass: PassRecord | null, now = new Date()): string {
  const mins = getRemainingPassMinutes(pass, now);
  if (mins <= 0) return "Expired";
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs >= 1) return `${hrs}h ${rem}m left`;
  return `${rem}m left`;
}

export interface AccessDecision {
  allowed: boolean;
  reason?: "PASS_REQUIRED" | "DAILY_CAP_REACHED";
  using_free_quota: boolean;
  free_questions_remaining: number;
  daily_questions_remaining: number;
  active_pass: PassRecord | null;
}

export function checkConciergeAccess(
  user: UserRecord,
  passes: PassRecord[],
  now = new Date()
): AccessDecision {
  if (user.role === "admin" || user.role === "editor") {
    return {
      allowed: true,
      using_free_quota: false,
      free_questions_remaining: GUEST_FREE_QUESTION_LIMIT,
      daily_questions_remaining: DAILY_PASS_QUESTION_CAP,
      active_pass: getActivePass(passes, user.id, now),
    };
  }

  const activePass = getActivePass(passes, user.id, now);
  if (activePass) {
    const usedToday = user.daily_questions_date === todayIsoDate(now) ? user.daily_questions_used : 0;
    const remDaily = Math.max(0, DAILY_PASS_QUESTION_CAP - usedToday);
    if (remDaily <= 0) {
      return {
        allowed: false,
        reason: "DAILY_CAP_REACHED",
        using_free_quota: false,
        free_questions_remaining: 0,
        daily_questions_remaining: 0,
        active_pass: activePass,
      };
    }
    return {
      allowed: true,
      using_free_quota: false,
      free_questions_remaining: 0,
      daily_questions_remaining: remDaily,
      active_pass: activePass,
    };
  }

  const remFree = Math.max(0, GUEST_FREE_QUESTION_LIMIT - user.guest_questions_used);
  if (remFree > 0) {
    return {
      allowed: true,
      using_free_quota: true,
      free_questions_remaining: remFree,
      daily_questions_remaining: 0,
      active_pass: null,
    };
  }

  return {
    allowed: false,
    reason: "PASS_REQUIRED",
    using_free_quota: false,
    free_questions_remaining: 0,
    daily_questions_remaining: 0,
    active_pass: null,
  };
}

export function hasActivePassAccess(
  user: UserRecord,
  passes: PassRecord[],
  now = new Date()
): boolean {
  if (user.role === "admin" || user.role === "editor") return true;
  return Boolean(getActivePass(passes, user.id, now));
}

export function activatePass(
  pass: PassRecord,
  durationHours = 24,
  now = new Date()
): PassRecord {
  if (pass.status !== "unused") return refreshPassExpiry(pass, now);
  const activatedAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + durationHours * 3600 * 1000).toISOString();
  return {
    ...pass,
    status: "active",
    activated_at: activatedAt,
    expires_at: expiresAt,
  };
}

export function createPassesForOrder(
  order: OrderRecord,
  product: PassProduct,
  options?: { activateFirst?: boolean; idFactory?: () => string; now?: Date }
): PassRecord[] {
  const now = options?.now ?? new Date();
  const makeId = options?.idFactory ?? (() => `pass_${crypto.randomUUID().slice(0, 12)}`);
  const passes: PassRecord[] = [];
  for (let i = 0; i < product.passes_included; i++) {
    const base: PassRecord = {
      id: makeId(),
      user_id: order.user_id,
      product_id: product.id,
      product_code: product.code,
      order_id: order.id,
      status: "unused",
      activated_at: null,
      expires_at: null,
      created_at: now.toISOString(),
    };
    if (i === 0 && options?.activateFirst) {
      passes.push(activatePass(base, product.duration_hours, now));
    } else {
      passes.push(base);
    }
  }
  return passes;
}
