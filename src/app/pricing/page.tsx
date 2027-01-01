"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { PAYMENTS_ENABLED } from "@/lib/config";
import {
  Check,
  ShieldCheck,
  CreditCard,
  Smartphone,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import type { PassProduct, PassProductCode } from "@/types/domain";

function PricingContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { lang, showToast, refreshSession } = useApp();

  const [products, setProducts] = useState<PassProduct[]>([]);
  const [selected, setSelected] = useState<PassProductCode>(
    params.get("plan") === "TRIP7" ? "TRIP7" : "DAY"
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi");
  const [busy, setBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    receipt_number: string;
    product_code: PassProductCode;
    amount_inr: number;
    passes_created: number;
  } | null>(null);

  useEffect(() => {
    if (!PAYMENTS_ENABLED) return;
    fetch("/api/v1/products")
      .then((r) => r.json())
      .then((d: { products: PassProduct[] }) => setProducts(d.products))
      .catch(() => undefined);
  }, []);

  if (!PAYMENTS_ENABLED) {
    return (
      <main id="main-content" className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="wv-card p-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Darshan is free right now</h1>
          <p className="mt-3 text-sm text-[var(--wv-text-muted)]">
            Payments and passes are paused for now. Enjoy unlimited audio guides, voice Q&amp;A, live translation, and menu scanning at no cost.
          </p>
          <Link href="/app/guide" className="wv-btn-accent mt-6 inline-flex items-center px-6 text-sm">
            Start exploring
          </Link>
        </div>
      </main>
    );
  }

  const activeProduct = products.find((p) => p.code === selected);

  const handleCheckout = async (simulateOutcome: "success" | "fail") => {
    setBusy(true);
    setCheckoutError(null);
    try {
      const orderRes = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_code: selected, payment_method: paymentMethod }),
      });
      const orderData = (await orderRes.json()) as {
        order: { id: string; receipt_number: string; razorpay_order_id: string; amount_inr: number; product_code: PassProductCode };
        demo_webhook?: { raw_body: string; signature: string } | null;
        error?: { message: string };
      };
      if (!orderRes.ok) {
        setCheckoutError(orderData.error?.message || "Could not create order.");
        return;
      }

      if (simulateOutcome === "fail") {
        setCheckoutError("Payment declined or cancelled by UPI app. No money was charged — retry whenever ready.");
        showToast("Payment cancelled.", "error");
        return;
      }

      // Send signed webhook payload to verify HMAC-SHA256 signature & issue passes server-side
      if (orderData.demo_webhook) {
        const whRes = await fetch("/api/v1/webhooks/razorpay", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": orderData.demo_webhook.signature,
          },
          body: orderData.demo_webhook.raw_body,
        });
        const whData = (await whRes.json()) as {
          ok?: boolean;
          passes_created?: number;
          error?: { message: string };
        };
        if (!whRes.ok || !whData.ok) {
          setCheckoutError(whData.error?.message || "Webhook signature verification failed.");
          return;
        }
        setReceipt({
          receipt_number: orderData.order.receipt_number,
          product_code: orderData.order.product_code,
          amount_inr: orderData.order.amount_inr,
          passes_created: whData.passes_created ?? (selected === "TRIP7" ? 7 : 1),
        });
        await refreshSession();
        showToast("Pass activated! Enjoy exploring.", "success");
      } else {
        setCheckoutError("Live Razorpay Checkout requires client script key configuration.");
      }
    } catch {
      setCheckoutError("Network error while verifying payment. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main-content" className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--wv-warn-bg)] px-3 py-1 text-xs font-semibold text-[var(--wv-warn)]">
          Prices in INR · No auto-renewal
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Pay for the trip, not forever.
        </h1>
        <p className="mt-3 text-base text-[var(--wv-text-muted)]">
          Start free with 3 guest questions, then unlock unlimited voice guiding, live translation, and menu reading via UPI or card.
        </p>
      </div>

      {/* Plan Cards */}
      <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        {products.map((product) => {
          const isSelected = selected === product.code;
          const highlights = lang === "hi" ? product.highlights_hi : product.highlights;
          return (
            <div
              key={product.id}
              onClick={() => setSelected(product.code)}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(product.code);
                }
              }}
              className={`wv-card cursor-pointer p-6 transition ${
                isSelected
                  ? "border-2 border-[var(--wv-accent)] ring-2 ring-[var(--wv-accent)]/25"
                  : "hover:border-[var(--wv-accent)]/60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-[var(--wv-text)]">
                    {lang === "hi" ? product.name_hi : product.name}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--wv-text-muted)]">
                    {lang === "hi" ? product.description_hi : product.description}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                    product.code === "DAY"
                      ? "bg-[var(--wv-warn-bg)] text-[var(--wv-warn)]"
                      : "bg-[var(--wv-success-bg)] text-[var(--wv-success)]"
                  }`}
                >
                  {product.code === "DAY" ? "Most popular" : "Best value"}
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[var(--wv-text)]">
                  ₹{product.price_inr}
                </span>
                <span className="text-sm text-[var(--wv-text-muted)]">
                  {product.code === "DAY" ? "one-time · 24h" : "one-time · 7 × 24h"}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5">
                {highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-[var(--wv-text)]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--wv-success)]" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(product.code);
                  setReceipt(null);
                  setCheckoutError(null);
                  setCheckoutOpen(true);
                }}
                className={`mt-6 w-full px-5 text-sm ${
                  isSelected ? "wv-btn-accent" : "wv-btn-primary"
                }`}
              >
                Buy {product.name} · ₹{product.price_inr}
              </button>
            </div>
          );
        })}
      </div>

      {/* Comparison Table */}
      <section className="mx-auto mt-14 max-w-4xl" aria-labelledby="compare-heading">
        <h2 id="compare-heading" className="text-xl font-bold text-[var(--wv-text)]">
          Compare access tiers
        </h2>
        <div className="wv-card-flat mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--wv-border)] text-[var(--wv-text-muted)]">
                <th className="px-4 py-3 font-medium">Feature</th>
                <th className="px-4 py-3 font-medium">Guest</th>
                <th className="px-4 py-3 font-medium">Day Pass (₹149)</th>
                <th className="px-4 py-3 font-medium">Trip Pack (₹499)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--wv-border)]">
              {[
                ["Landmark narrations", "1 free story", "Unlimited (24h)", "Unlimited (7 × 24h)"],
                ["Grounded voice Q&A", "3 questions total", "Up to 150 / day", "Up to 150 / day"],
                ["Live 6-language translation", "3 free phrases", "Included", "Included"],
                ["Camera menu & sign scan", "2 free scans", "Included", "Included"],
                ["Offline city pack", "Browse only", "Included", "Included"],
                ["Flexible non-consecutive days", "—", "—", "Yes (activate per day)"],
              ].map(([feat, guest, day, trip]) => (
                <tr key={feat}>
                  <td className="px-4 py-3 font-medium text-[var(--wv-text)]">{feat}</td>
                  <td className="px-4 py-3 text-[var(--wv-text-muted)]">{guest}</td>
                  <td className="px-4 py-3 text-[var(--wv-text)]">{day}</td>
                  <td className="px-4 py-3 font-medium text-[var(--wv-success)]">{trip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-[var(--wv-text-muted)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--wv-success)]" aria-hidden="true" />
          Refund policy: Unused passes are eligible for a full refund within 7 days of purchase.
        </p>
      </section>

      {/* Razorpay Checkout Modal */}
      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B2118]/50 p-0 sm:items-center sm:p-4"
        >
          <div className="wv-card safe-bottom max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="checkout-title" className="text-xl font-bold">
                  {receipt ? "Payment confirmed" : "Checkout"}
                </h2>
                <p className="text-xs text-[var(--wv-text-muted)]">
                  {activeProduct?.name ?? selected} · ₹{activeProduct?.price_inr ?? (selected === "DAY" ? 149 : 499)} INR
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {receipt ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-[var(--wv-success-bg)] p-4 text-[var(--wv-success)]">
                  <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <div className="text-sm">
                    <p className="font-semibold">Payment confirmed!</p>
                    <p>
                      {receipt.passes_created} {receipt.passes_created === 1 ? "pass" : "passes"} issued; first 24-hour window is live now.
                    </p>
                  </div>
                </div>
                <dl className="space-y-2 rounded-xl bg-[var(--wv-surface-elevated)] p-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[var(--wv-text-muted)]">Receipt</dt>
                    <dd className="font-mono font-semibold">{receipt.receipt_number}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--wv-text-muted)]">Plan</dt>
                    <dd className="font-semibold">{receipt.product_code}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--wv-text-muted)]">Amount paid</dt>
                    <dd className="font-semibold">₹{receipt.amount_inr}</dd>
                  </div>
                </dl>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutOpen(false);
                      router.push("/app/guide");
                    }}
                    className="wv-btn-accent flex-1 text-sm"
                  >
                    Start Guide now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutOpen(false);
                      router.push("/app/account?tab=passes");
                    }}
                    className="wv-btn-secondary flex-1 text-sm"
                  >
                    View My Passes
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border text-sm font-medium transition ${
                      paymentMethod === "upi"
                        ? "border-[var(--wv-accent)] bg-[var(--wv-warn-bg)] text-[var(--wv-text)]"
                        : "border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] text-[var(--wv-text-muted)]"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    UPI / QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border text-sm font-medium transition ${
                      paymentMethod === "card"
                        ? "border-[var(--wv-accent)] bg-[var(--wv-warn-bg)] text-[var(--wv-text)]"
                        : "border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] text-[var(--wv-text-muted)]"
                    }`}
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Card
                  </button>
                </div>

                {checkoutError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-[var(--wv-error-bg)] p-3 text-xs text-[var(--wv-error)]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleCheckout("success")}
                  className="wv-btn-accent flex w-full items-center justify-center gap-2 text-sm"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Pay ₹{activeProduct?.price_inr ?? 149}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[var(--wv-bg)] text-[var(--wv-text)]">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1120px] px-4 py-16 text-center text-[var(--wv-text-muted)]">
            Loading passes…
          </div>
        }
      >
        <PricingContent />
      </Suspense>
      <Footer />
    </div>
  );
}
