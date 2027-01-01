"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Crown,
  Settings,
  ShieldCheck,
  Receipt,
  LogOut,
  LogIn,
  Trash2,
  Play,
  Globe,
  Flag,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppProvider";
import { AlertBanner, ConfirmDialog, Modal } from "@/components/ui";
import { apiFetch, apiJson, extractErrorMessage } from "@/lib/api-client";
import { PAYMENTS_ENABLED } from "@/lib/config";
import type { OrderRecord, PassRecord } from "@/types/domain";

type Tab = "passes" | "settings" | "privacy";

function getInitials(name?: string | null): string {
  const clean = (name || "Guest").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function AccountContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, lang, signingOut, updatePreferences, refreshSession, clearSession, signOut, showToast, tr } =
    useApp();

  const isHi = lang === "hi";
  const isGuest = !user || user.auth_provider === "guest";
  const isAdmin = user?.role === "admin";

  const defaultTab: Tab = PAYMENTS_ENABLED ? "passes" : "settings";
  const initialTab = (params.get("tab") as Tab) || defaultTab;
  const allowedTabs: Tab[] = PAYMENTS_ENABLED
    ? ["passes", "settings", "privacy"]
    : ["settings", "privacy"];
  const [tab, setTab] = useState<Tab>(
    allowedTabs.includes(initialTab) ? initialTab : defaultTab
  );
  const [passes, setPasses] = useState<PassRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [remainingLabel, setRemainingLabel] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Incorrect historical date or fact");
  const [reportPlace, setReportPlace] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const loadBilling = useCallback(async () => {
    if (!PAYMENTS_ENABLED) return;
    const [pRes, oRes] = await Promise.all([
      fetch("/api/v1/passes/active"),
      fetch("/api/v1/orders"),
    ]);
    if (pRes.ok) {
      const pd = (await pRes.json()) as { passes: PassRecord[]; remaining_label: string | null };
      setPasses(pd.passes);
      setRemainingLabel(pd.remaining_label);
    }
    if (oRes.ok) {
      const od = (await oRes.json()) as { orders: OrderRecord[] };
      setOrders(od.orders);
    }
  }, []);

  useEffect(() => {
    if (!PAYMENTS_ENABLED) return;
    let active = true;
    Promise.all([
      fetch("/api/v1/passes/active").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/v1/orders").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([pd, od]: [
        { passes: PassRecord[]; remaining_label: string | null } | null,
        { orders: OrderRecord[] } | null,
      ]) => {
        if (!active) return;
        if (pd) {
          setPasses(pd.passes);
          setRemainingLabel(pd.remaining_label);
        }
        if (od) setOrders(od.orders);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const handleActivatePass = async (passId: string) => {
    const res = await fetch(`/api/v1/passes/${passId}/activate`, { method: "POST" });
    if (res.ok) {
      showToast("24-hour pass activated!", "success");
      await loadBilling();
      await refreshSession();
    } else {
      const d = (await res.json()) as { error?: { message: string } };
      showToast(d.error?.message || "Could not activate pass.", "error");
    }
  };

  const handleConfirmDeleteAccount = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await apiFetch("/api/v1/me/data?scope=account", { method: "DELETE" });
      setConfirmDeleteOpen(false);
      clearSession({ suppressAuthRedirect: true });
      showToast(
        isHi
          ? "आपका अकाउंट और सभी डेटा स्थायी रूप से हटा दिए गए हैं।"
          : "Your account and all data have been permanently deleted.",
        "success"
      );
      router.replace("/");
    } catch (err) {
      showToast(
        extractErrorMessage(
          err,
          isHi ? "अकाउंट हटाने में समस्या आई।" : "Could not delete your account."
        ),
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    if (signingOut) return;
    await signOut();
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError(null);
    const trimmedDetails = reportDetails.trim();
    if (!trimmedDetails) {
      setReportError(isHi ? "कृपया समस्या का विवरण लिखें।" : "Please describe the issue.");
      return;
    }
    setReportBusy(true);
    try {
      await apiJson("/api/v1/me/reports", "POST", {
        reason: reportReason,
        landmark_name: reportPlace.trim() || undefined,
        details: trimmedDetails,
      });
      setReportOpen(false);
      setReportPlace("");
      setReportDetails("");
      setReportReason("Incorrect historical date or fact");
      showToast(
        isHi ? "आपकी रिपोर्ट समीक्षा के लिए भेज दी गई है।" : "Report sent for review. Thank you!",
        "success"
      );
    } catch (err) {
      setReportError(
        extractErrorMessage(
          err,
          isHi ? "रिपोर्ट भेजने में समस्या आई।" : "Could not submit your report."
        )
      );
    } finally {
      setReportBusy(false);
    }
  };

  const showSettingsCard = !PAYMENTS_ENABLED || tab === "settings";
  const showPrivacyCard = !PAYMENTS_ENABLED || tab === "privacy";

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Profile Hero Card */}
        <section className="wv-monument-card wv-jali-bg relative overflow-hidden rounded-2xl p-4 sm:p-6">
          <div className="relative flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--color-gold)] bg-[var(--color-sandstone)] text-base font-bold tracking-tight text-[var(--color-maroon)] sm:h-14 sm:w-14 sm:text-lg">
                {getInitials(user?.display_name)}
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold tracking-tight">
                  {user?.display_name ?? (isHi ? "अतिथि" : "Guest Traveler")}
                </h1>
                <p className="mt-0.5 truncate text-sm text-white/75">
                  {user?.email ?? user?.phone ?? (isHi ? "अतिथि सत्र" : "Guest session")}
                </p>
              </div>
            </div>

            {isGuest ? (
              <Link
                href="/login"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-[#1B1B2F] transition hover:bg-white/90"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {isHi ? "साइन इन" : "Sign in"}
              </Link>
            ) : (
              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleLogout()}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-gold)]/70 bg-[var(--color-ivory)]/12 px-4 text-sm font-medium text-[var(--color-ivory)] transition hover:bg-[var(--color-ivory)]/22 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {tr("signOut")}
              </button>
            )}
          </div>
        </section>

        {/* Tab Bar (only shown when payments are enabled) */}
        {PAYMENTS_ENABLED && (
          <div role="tablist" className="flex flex-wrap gap-2 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-1.5">
            {(
              [
                { id: "passes", label: "My Passes", icon: Crown },
                { id: "settings", label: "Settings", icon: Settings },
                { id: "privacy", label: "Privacy", icon: ShieldCheck },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition ${
                  tab === id
                    ? "bg-[var(--wv-primary)] text-[var(--wv-primary-fg)] shadow-sm"
                    : "text-[var(--wv-text-muted)] hover:text-[var(--wv-text)]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Passes section (kept behind PAYMENTS_ENABLED flag) */}
        {PAYMENTS_ENABLED && tab === "passes" && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Active & Unused Passes</h2>
                  <p className="text-xs text-[var(--wv-text-muted)]">
                    {remainingLabel ? `Current pass: ${remainingLabel}` : "No active 24-hour window running."}
                  </p>
                </div>
                <Link href="/pricing" className="wv-btn-accent inline-flex items-center px-4 text-xs">
                  Buy Day Pass or Trip Pack
                </Link>
              </div>

              {passes.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-[var(--wv-surface-elevated)] p-4 text-sm text-[var(--wv-text-muted)]">
                  You don’t have any passes yet. Buy a ₹149 Day Pass or ₹499 Trip Pack when you’re ready.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {passes.map((pass) => (
                    <li
                      key={pass.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {pass.product_code === "TRIP7" ? "Trip Pack Day" : "Day Pass"} · 24h
                        </p>
                        <p className="text-xs text-[var(--wv-text-muted)]">
                          {pass.status === "active" && pass.expires_at
                            ? `Expires ${new Date(pass.expires_at).toLocaleString()}`
                            : pass.status === "unused"
                              ? "Ready — does not expire until activated"
                              : `Expired ${pass.expires_at ? new Date(pass.expires_at).toLocaleDateString() : ""}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            pass.status === "active"
                              ? "bg-[var(--wv-success-bg)] text-[var(--wv-success)]"
                              : pass.status === "unused"
                                ? "bg-[var(--wv-warn-bg)] text-[var(--wv-warn)]"
                                : "bg-[var(--wv-surface)] text-[var(--wv-text-muted)]"
                          }`}
                        >
                          {pass.status}
                        </span>
                        {pass.status === "unused" && (
                          <button
                            type="button"
                            onClick={() => void handleActivatePass(pass.id)}
                            className="wv-btn-accent inline-flex min-h-[36px] items-center gap-1 px-3 text-xs"
                          >
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                            Activate
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Receipt className="h-4 w-4 text-[var(--wv-accent)]" aria-hidden="true" />
                Order Receipts
              </h2>
              {orders.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--wv-text-muted)]">No payment receipts yet.</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[460px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--wv-border)] text-[var(--wv-text-muted)]">
                        <th className="py-2 pr-3">Receipt</th>
                        <th className="py-2 pr-3">Plan</th>
                        <th className="py-2 pr-3">Amount</th>
                        <th className="py-2 pr-3">Method</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--wv-border)]">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-2.5 pr-3 font-mono">{ord.receipt_number}</td>
                          <td className="py-2.5 pr-3">{ord.product_code}</td>
                          <td className="py-2.5 pr-3 font-semibold">₹{ord.amount_inr}</td>
                          <td className="py-2.5 pr-3 uppercase">{ord.payment_method}</td>
                          <td className="py-2.5 capitalize">{ord.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Preferences Card */}
        {showSettingsCard && (
          <section className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-[var(--wv-text)]">
              {isHi ? "पसंद" : "Preferences"}
            </h2>

            <div className="mt-5 max-w-sm">
              {/* App Language */}
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--wv-text-muted)]">
                  <Globe className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden="true" />
                  <span>{isHi ? "ऐप की भाषा" : "App language"}</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-1">
                  {(
                    [
                      { code: "en", label: "English" },
                      { code: "hi", label: "हिन्दी" },
                    ] as const
                  ).map(({ code, label }) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => void updatePreferences({ ui_language: code })}
                      className={`min-h-[40px] rounded-xl text-sm font-medium transition ${
                        lang === code
                          ? "bg-[var(--color-maroon)] text-[var(--color-ivory)]"
                          : "text-[var(--wv-text-muted)] hover:text-[var(--wv-text)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Report an Issue Card */}
        <section className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-[var(--color-maroon)]">
                <Flag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--wv-text)]">
                  {isHi ? "समस्या की रिपोर्ट करें" : "Report an issue"}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--wv-text-muted)]">
                  {isHi
                    ? "गलत जानकारी, समय या ऐप की किसी समस्या की सूचना टीम को दें।"
                    : "Flag wrong facts, opening hours, or app issues for review."}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isGuest}
              onClick={() => {
                setReportError(null);
                setReportOpen(true);
              }}
              className="wv-btn-secondary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 px-5 text-sm font-medium disabled:opacity-50"
            >
              <Flag className="h-4 w-4 text-[var(--color-maroon)]" aria-hidden="true" />
              {isHi ? "रिपोर्ट करें" : "Report"}
            </button>
          </div>
        </section>

        {/* Privacy & Data Card */}
        {showPrivacyCard && (
          <section className="rounded-3xl border border-[var(--wv-border)] bg-[var(--wv-surface)] p-4 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--wv-success-bg)] text-[var(--wv-success)]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--wv-text)]">
                  {isHi ? "गोपनीयता और डेटा" : "Privacy & data"}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--wv-text-muted)]">
                  {isHi
                    ? "आपकी आवाज़ कभी सेव नहीं होती। लोकेशन केवल यात्रा के दौरान उपयोग होती है।"
                    : "Your voice audio is never stored. Location is used only while you explore."}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={deleting || isAdmin}
                onClick={() => setConfirmDeleteOpen(true)}
                title={isAdmin ? "Admin accounts cannot be self-deleted." : undefined}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#6B1E2E]/45 bg-[#6B1E2E]/10 px-5 text-sm font-medium text-[#6B1E2E] transition hover:bg-[#6B1E2E] hover:text-[#FAF6EE] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {isHi ? "अकाउंट हटाएँ" : "Delete account"}
              </button>
            </div>
            {isAdmin && (
              <p className="mt-3 text-xs text-[var(--wv-text-muted)]">
                {isHi
                  ? "एडमिन अकाउंट को यहाँ से नहीं हटाया जा सकता।"
                  : "Admin accounts cannot be self-deleted."}
              </p>
            )}
          </section>
        )}

        <Modal
          open={reportOpen}
          title={isHi ? "समस्या की रिपोर्ट करें" : "Report an issue"}
          titleId="account-report-title"
          closeDisabled={reportBusy}
          onClose={() => setReportOpen(false)}
        >
          <form onSubmit={(e) => void handleSubmitReport(e)}>
            {reportError && (
              <AlertBanner variant="error" onDismiss={() => setReportError(null)} className="mb-4">
                {reportError}
              </AlertBanner>
            )}

            <div className="space-y-3.5">
              <div>
                <label htmlFor="account-report-reason" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                  {isHi ? "समस्या का प्रकार" : "Issue type"}
                </label>
                <select
                  id="account-report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3 text-sm text-[var(--color-espresso)]"
                >
                  <option value="Incorrect historical date or fact">Incorrect historical date or fact</option>
                  <option value="Outdated opening hours or ticket rule">Outdated opening hours or ticket rule</option>
                  <option value="Wrong landmark or location">Wrong landmark or location</option>
                  <option value="Translation or menu scan issue">Translation or menu scan issue</option>
                  <option value="Audio or app issue">Audio or app issue</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="account-report-place" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                  {isHi ? "स्थान / स्मारक (वैकल्पिक)" : "Place / Landmark (optional)"}
                </label>
                <input
                  id="account-report-place"
                  type="text"
                  maxLength={120}
                  value={reportPlace}
                  onChange={(e) => setReportPlace(e.target.value)}
                  placeholder={isHi ? "जैसे: दशाश्वमेध घाट" : "e.g., Dashashwamedh Ghat"}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] px-3.5 text-sm text-[var(--color-espresso)] placeholder:text-[var(--color-espresso-muted)]/60"
                />
              </div>

              <div>
                <label htmlFor="account-report-details" className="block text-xs font-medium text-[var(--color-espresso-muted)]">
                  {isHi ? "विवरण" : "Details"}
                </label>
                <textarea
                  id="account-report-details"
                  rows={3}
                  required
                  maxLength={1000}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder={isHi ? "क्या गलत लगा या क्या सुधार चाहिए..." : "Describe what looked inaccurate or broken..."}
                  className="mt-1 w-full rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] p-3 text-sm text-[var(--color-espresso)] placeholder:text-[var(--color-espresso-muted)]/60"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => setReportOpen(false)}
                className="wv-btn-secondary min-h-[42px] px-4 text-sm"
              >
                {isHi ? "रद्द करें" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={reportBusy}
                className="wv-btn-accent inline-flex min-h-[42px] items-center gap-2 px-5 text-sm font-medium disabled:opacity-60"
              >
                {reportBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {isHi ? "रिपोर्ट भेजें" : "Submit report"}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={confirmDeleteOpen}
          title={isHi ? "अकाउंट स्थायी रूप से हटाएँ?" : "Delete account permanently?"}
          description={
            isHi
              ? "आपकी प्रोफ़ाइल, बातचीत, स्कैन, पास, ऑर्डर और रिपोर्ट डेटाबेस से स्थायी रूप से हटा दिए जाएँगे। यह क्रिया वापस नहीं की जा सकती।"
              : "This permanently removes your profile, sessions, interactions, scans, passes, orders, and reports from the database. This action cannot be undone."
          }
          cancelLabel={isHi ? "रद्द करें" : "Cancel"}
          confirmLabel={isHi ? "हाँ, हटाएँ" : "Yes, delete"}
          loadingLabel={isHi ? "हटाया जा रहा है…" : "Deleting…"}
          loading={deleting}
          variant="danger"
          icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
          onCancel={() => setConfirmDeleteOpen(false)}
          onConfirm={() => void handleConfirmDeleteAccount()}
        />
      </div>
    </AppShell>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--wv-surface)]" />
            <div className="h-52 animate-pulse rounded-3xl bg-[var(--wv-surface)]" />
          </div>
        </AppShell>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
