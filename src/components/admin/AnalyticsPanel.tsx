"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { PAYMENTS_ENABLED } from "@/lib/config";
import type { AnalyticsSnapshot } from "@/types/domain";

export interface AnalyticsPanelProps {
  analytics: AnalyticsSnapshot;
  updatedAt: string | null;
  refreshing: boolean;
  onRefresh: () => void;
}

export function AnalyticsPanel({
  analytics,
  updatedAt,
  refreshing,
  onRefresh,
}: AnalyticsPanelProps) {
  const kpis = [
    {
      label: "Page Views",
      val: `${analytics.total_page_views}`,
      sub: `${analytics.today_page_views} today`,
    },
    {
      label: "Unique Visitors (7d)",
      val: `${analytics.unique_visitors_7d}`,
      sub: "Privacy-friendly daily count",
    },
    {
      label: "Total Users",
      val: `${analytics.total_users}`,
      sub: "Registered accounts",
    },
    {
      label: "Activation Rate",
      val: `${analytics.guests_activated_pct}%`,
      sub: `${analytics.total_interactions} total interactions`,
    },
    {
      label: "Helpful (Thumbs Up)",
      val: analytics.total_ratings > 0 ? `${analytics.thumbs_up_pct}%` : "—",
      sub:
        analytics.total_ratings > 0
          ? `${analytics.total_ratings} rated answers`
          : "No ratings yet",
    },
    {
      label: "p50 / p95 Latency",
      val: `${(analytics.latency_p50_ms / 1000).toFixed(1)}s / ${(analytics.latency_p95_ms / 1000).toFixed(1)}s`,
      sub: "Guide Q&A response time",
    },
    {
      label: "Wrong-Fact Rate",
      val: `${analytics.wrong_fact_rate_pct}%`,
      sub: `${analytics.open_reports} active in queue`,
    },
    ...(PAYMENTS_ENABLED
      ? [
          {
            label: "Total Revenue",
            val: `₹${analytics.total_revenue_inr}`,
            sub: `Refund rate ${analytics.refund_rate_pct}%`,
          },
          {
            label: "Free-to-Paid Conv.",
            val: `${analytics.free_to_paid_pct}%`,
            sub: "Paid users vs non-staff",
          },
          {
            label: "Questions / Pass-day",
            val: `${analytics.questions_per_pass_day}`,
            sub: "Q&A per activated pass",
          },
        ]
      : []),
  ];

  const maxViews = Math.max(...analytics.daily_visits.map((d) => d.views), 1);
  const maxActivity = Math.max(
    ...analytics.daily_activity.map((d) => d.qa + d.narrations + d.translations + d.scans),
    1
  );
  const maxPageViews = Math.max(...analytics.top_pages.map((p) => p.views), 1);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--wv-text-muted)]">
          Live metrics from real visits, accounts, and feature usage
          {updatedAt ? ` · Updated ${updatedAt}` : ""}
        </p>
        <button
          type="button"
          disabled={refreshing}
          onClick={onRefresh}
          className="wv-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3.5 text-xs font-medium disabled:opacity-60"
        >
          <RotateCcw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="wv-card-flat min-w-0 p-3 sm:p-4">
            <p className="text-[11px] leading-snug text-[var(--wv-text-muted)] sm:text-xs">{kpi.label}</p>
            <p className="mt-1 break-words text-lg leading-tight font-bold text-[var(--wv-text)] sm:text-2xl">{kpi.val}</p>
            <p className="mt-0.5 text-[10px] leading-snug text-[var(--wv-text-muted)] sm:text-[11px]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* 7-Day Traffic & Usage Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="wv-card-flat p-4 sm:p-5">
          <h2 className="text-base font-bold">7-Day Page Views</h2>
          <div className="mt-5 grid h-40 grid-cols-7 items-end gap-1.5 sm:h-44 sm:gap-3">
            {analytics.daily_visits.map((day) => {
              const pct = day.views === 0 ? 4 : Math.max(12, Math.round((day.views / maxViews) * 100));
              return (
                <div key={day.date} className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5 sm:gap-2">
                  <span className="text-[10px] font-semibold text-[var(--wv-text)] sm:text-[11px]">{day.views}</span>
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full max-w-[44px] rounded-t-lg ${
                      day.views === 0
                        ? "border border-[var(--color-gold)]/35 bg-[var(--color-ivory)]"
                        : "bg-[var(--color-maroon)]"
                    }`}
                    title={`${day.day} (${day.date}): ${day.views} views, ${day.unique_visitors} unique visitors`}
                  />
                  <span className="truncate text-[10px] text-[var(--wv-text-muted)] sm:text-xs">{day.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="wv-card-flat p-4 sm:p-5">
          <h2 className="text-base font-bold">
            7-Day Feature Usage (Narrations + Q&amp;A + Translate + Scan)
          </h2>
          <div className="mt-5 grid h-40 grid-cols-7 items-end gap-1.5 sm:h-44 sm:gap-3">
            {analytics.daily_activity.map((day) => {
              const total = day.qa + day.narrations + day.translations + day.scans;
              const pct = total === 0 ? 4 : Math.max(12, Math.round((total / maxActivity) * 100));
              return (
                <div key={day.day} className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5 sm:gap-2">
                  <span className="text-[10px] font-semibold text-[var(--wv-text)] sm:text-[11px]">{total}</span>
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full max-w-[44px] rounded-t-lg ${
                      total === 0
                        ? "border border-[var(--color-gold)]/35 bg-[var(--color-ivory)]"
                        : "bg-[var(--color-teal)]"
                    }`}
                    title={`${day.day}: ${day.narrations} narrations, ${day.qa} Q&A, ${day.translations} translate, ${day.scans} scan`}
                  />
                  <span className="truncate text-[10px] text-[var(--wv-text-muted)] sm:text-xs">{day.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Pages */}
      <div className="wv-card-flat p-4 sm:p-5">
        <h2 className="text-base font-bold">Top Visited Pages</h2>
        {analytics.top_pages.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--wv-text-muted)]">
            No page visits recorded yet. Visits from real users will appear here automatically.
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {analytics.top_pages.map((entry) => {
              const widthPct = Math.max(4, Math.round((entry.views / maxPageViews) * 100));
              return (
                <li key={entry.path} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 break-all font-mono text-[var(--wv-text)]">{entry.path}</span>
                    <span className="shrink-0 font-semibold text-[var(--wv-text)]">
                      {entry.views} {entry.views === 1 ? "view" : "views"}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--color-ivory)]">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-2 rounded-full bg-[var(--color-maroon)]"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* City Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {analytics.city_breakdown.map((city) => (
          <div key={city.city} className="wv-card-flat p-4">
            <p className="text-sm font-bold">{city.city}</p>
            <p className="mt-1 text-xs text-[var(--wv-text-muted)]">
              {city.published}/{city.landmarks} landmarks published · {city.interactions} interactions
            </p>
            <div className="mt-3 h-2 w-full rounded-full bg-[var(--wv-surface-elevated)]">
              <div
                style={{
                  width: `${Math.round((city.published / Math.max(1, city.landmarks)) * 100)}%`,
                }}
                className="h-2 rounded-full bg-[var(--wv-success)]"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
