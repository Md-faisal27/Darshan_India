"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  Flag,
  Receipt,
  BarChart3,
  Plus,
  Play,
  Square,
  CheckCircle2,
  X,
  RotateCcw,
  Trash2,
  Loader2,
  LogOut,
  Building2,
  Globe,
  Layers,
} from "lucide-react";
import dynamic from "next/dynamic";
import { ArchBackdrop } from "@/components/HeritageMotifs";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AnalyticsPanel } from "@/components/admin/AnalyticsPanel";
import { SiteCmsPanel } from "@/components/admin/cms/SiteCmsPanel";
import type {
  AdminCity,
  AdminTab,
  EnrichedOrder,
  IndiaCityOption,
  IndiaStateOption,
} from "@/components/admin/types";
import { useApp, type PassStatusInfo, type SessionUser } from "@/components/AppProvider";
import { ConfirmDialog } from "@/components/ui";
import { INITIAL_CITIES } from "@/data/cities";
import { apiFetch, apiJson, extractErrorMessage } from "@/lib/api-client";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { speakText, stopSpeaking } from "@/lib/speech";

const CityMapPicker = dynamic(
  () => import("@/components/CityMapPicker").then((m) => m.CityMapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] text-xs text-[var(--wv-text-muted)]">
        Loading interactive map…
      </div>
    ),
  }
);
import type {
  AnalyticsSnapshot,
  City,
  Landmark,
  LandmarkCategory,
  LandmarkStatus,
  ReportRecord,
} from "@/types/domain";

const CUSTOM_CITY_VALUE = "__custom__";

const CITY_THEME_OPTIONS: Array<{
  id: "maroon" | "teal" | "burgundy" | "forest";
  label: string;
  swatchClass: string;
}> = [
  { id: "maroon", label: "Royal Maroon", swatchClass: "bg-[#6B1E2E]" },
  { id: "teal", label: "Peacock Teal", swatchClass: "bg-[#1F4E4A]" },
  { id: "burgundy", label: "Deep Burgundy", swatchClass: "bg-[#541926]" },
  { id: "forest", label: "Heritage Forest", swatchClass: "bg-[#244743]" },
];

export default function AdminPage() {
  const {
    user,
    loadingSession,
    signingOut,
    refreshSession,
    applySession,
    waitForPendingLogout,
    signOut,
    clearSession,
    showToast,
  } = useApp();
  const [tab, setTab] = useState<AdminTab>("landmarks");
  const [cities, setCities] = useState<AdminCity[]>(() =>
    INITIAL_CITIES.map((c) => ({ ...c, landmark_count: 20, total_landmarks: 20 }))
  );
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [orders, setOrders] = useState<EnrichedOrder[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot | null>(null);
  const [analyticsUpdatedAt, setAnalyticsUpdatedAt] = useState<string | null>(null);
  const [refreshingAnalytics, setRefreshingAnalytics] = useState(false);
  const [cityFilter, setCityFilter] = useState("all");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [savingCity, setSavingCity] = useState(false);
  const [togglingCitySlug, setTogglingCitySlug] = useState<string | null>(null);
  const [deleteCityTarget, setDeleteCityTarget] = useState<AdminCity | null>(null);
  const [deletingCity, setDeletingCity] = useState(false);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [showStaffPassword, setShowStaffPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [updatingLandmarkId, setUpdatingLandmarkId] = useState<string | null>(null);
  const [savingLandmark, setSavingLandmark] = useState(false);
  const [triagingReportId, setTriagingReportId] = useState<string | null>(null);
  const [refundOrderTarget, setRefundOrderTarget] = useState<EnrichedOrder | null>(null);
  const [refundingOrder, setRefundingOrder] = useState(false);
  const [deleteLandmarkTarget, setDeleteLandmarkTarget] = useState<Landmark | null>(null);
  const [deletingLandmark, setDeletingLandmark] = useState(false);

  // Add City Form State
  const [indiaStates, setIndiaStates] = useState<IndiaStateOption[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [indiaCitiesCache, setIndiaCitiesCache] = useState<Record<string, IndiaCityOption[]>>({});
  const [loadingIndiaCities, setLoadingIndiaCities] = useState(false);
  const [selectedStateCode, setSelectedStateCode] = useState("");
  const [selectedCityOption, setSelectedCityOption] = useState("");
  const [cityName, setCityName] = useState("");
  const [cityState, setCityState] = useState("");
  const [cityCountry, setCityCountry] = useState("India");
  const [cityTagline, setCityTagline] = useState("");
  const [cityDescription, setCityDescription] = useState("");
  const [cityLat, setCityLat] = useState("24.5854");
  const [cityLng, setCityLng] = useState("73.7125");
  const [cityTheme, setCityTheme] = useState<"maroon" | "teal" | "burgundy" | "forest">("maroon");
  const [cityIsLive, setCityIsLive] = useState(true);

  // Add/Edit Landmark Form State
  const [formCity, setFormCity] = useState<string>("varanasi");
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<LandmarkCategory>("monument");
  const [formLat, setFormLat] = useState(25.308);
  const [formLng, setFormLng] = useState(83.011);
  const [formRadius, setFormRadius] = useState(60);
  const [formScript, setFormScript] = useState("");
  const [formFacts, setFormFacts] = useState("");
  const [formSource, setFormSource] = useState("ASI / Official Heritage Archive");
  const [formStatus, setFormStatus] = useState<LandmarkStatus>("draft");

  const isSignedIn = Boolean(user && user.role !== "guest");
  const isAuthorized = user?.role === "admin" || user?.role === "editor";

  const refreshAnalytics = useCallback(async () => {
    if (!isAuthorized) return;
    setRefreshingAnalytics(true);
    try {
      const anRes = await fetch("/api/v1/admin/analytics", { cache: "no-store" });
      if (anRes.status === 401 || anRes.status === 403) {
        await refreshSession();
        return;
      }
      if (anRes.ok) {
        const d = (await anRes.json()) as { analytics: AnalyticsSnapshot };
        setAnalytics(d.analytics);
        setAnalyticsUpdatedAt(new Date().toLocaleTimeString());
      }
    } finally {
      setRefreshingAnalytics(false);
    }
  }, [isAuthorized, refreshSession]);

  // Auto-refresh analytics every 30s while the Analytics tab is open and visible
  useEffect(() => {
    if (!isAuthorized || tab !== "analytics") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshAnalytics();
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [isAuthorized, tab, refreshAnalytics]);

  const loadData = useCallback(async () => {
    if (!isAuthorized) return;
    const [cityRes, lmRes, repRes, anRes] = await Promise.all([
      fetch("/api/v1/admin/cities", { cache: "no-store" }),
      fetch("/api/v1/admin/landmarks", { cache: "no-store" }),
      fetch("/api/v1/admin/reports", { cache: "no-store" }),
      fetch("/api/v1/admin/analytics", { cache: "no-store" }),
    ]);
    if (
      cityRes.status === 401 ||
      cityRes.status === 403 ||
      lmRes.status === 401 ||
      lmRes.status === 403 ||
      repRes.status === 401 ||
      repRes.status === 403 ||
      anRes.status === 401 ||
      anRes.status === 403
    ) {
      await refreshSession();
      return;
    }
    if (cityRes.ok) {
      const d = (await cityRes.json()) as { cities: AdminCity[] };
      setCities(d.cities);
    }
    if (lmRes.ok) {
      const d = (await lmRes.json()) as { landmarks: Landmark[] };
      setLandmarks(d.landmarks);
    }
    if (repRes.ok) {
      const d = (await repRes.json()) as { reports: ReportRecord[] };
      setReports(d.reports);
    }
    if (anRes.ok) {
      const d = (await anRes.json()) as { analytics: AnalyticsSnapshot };
      setAnalytics(d.analytics);
      setAnalyticsUpdatedAt(new Date().toLocaleTimeString());
    }
    if (PAYMENTS_ENABLED && user?.role === "admin") {
      const ordRes = await fetch("/api/v1/admin/orders", { cache: "no-store" });
      if (ordRes.status === 401 || ordRes.status === 403) {
        await refreshSession();
        return;
      }
      if (ordRes.ok) {
        const d = (await ordRes.json()) as { orders: EnrichedOrder[] };
        setOrders(d.orders);
      }
    }
  }, [isAuthorized, refreshSession, user?.role]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [loadData]);

  useEffect(() => {
    if (!modalOpen && !cityModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modalOpen && !savingLandmark) setModalOpen(false);
      if (cityModalOpen && !savingCity) setCityModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, savingLandmark, cityModalOpen, savingCity]);

  // Load all 28 Indian states & 8 UTs when opening Add City modal
  useEffect(() => {
    if (!cityModalOpen || indiaStates.length > 0 || loadingStates) return;
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setLoadingStates(true);
      fetch("/api/v1/geo/india/states")
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { states?: IndiaStateOption[] } | null) => {
          if (active && d?.states) setIndiaStates(d.states);
        })
        .catch(() => {
          if (active) showToast("Could not load Indian states list.", "error");
        })
        .finally(() => {
          if (active) setLoadingStates(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [cityModalOpen, indiaStates.length, loadingStates, showToast]);

  const handleSelectIndiaState = async (code: string) => {
    setSelectedStateCode(code);
    setSelectedCityOption("");
    setCityName("");
    const meta = indiaStates.find((s) => s.code === code);
    if (!meta) {
      setCityState("");
      return;
    }
    setCityState(meta.name);
    setCityCountry("India");
    if (meta.lat !== null && meta.lng !== null) {
      setCityLat(String(meta.lat));
      setCityLng(String(meta.lng));
    }
    if (indiaCitiesCache[code]) return;

    setLoadingIndiaCities(true);
    try {
      const data = await apiFetch<{ cities: IndiaCityOption[] }>(
        `/api/v1/geo/india/cities?state=${encodeURIComponent(code)}`
      );
      setIndiaCitiesCache((prev) => ({ ...prev, [code]: data.cities }));
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not load cities for that state."), "error");
    } finally {
      setLoadingIndiaCities(false);
    }
  };

  const handleSelectIndiaCity = (value: string) => {
    setSelectedCityOption(value);
    if (value === CUSTOM_CITY_VALUE || !value) {
      setCityName("");
      return;
    }
    const list = indiaCitiesCache[selectedStateCode] ?? [];
    const match = list.find((c) => c.name === value);
    if (match) {
      setCityName(match.name);
      if (match.lat !== null && match.lng !== null) {
        setCityLat(String(match.lat));
        setCityLng(String(match.lng));
      }
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);

    const trimmedEmail = staffEmail.trim();
    if (!trimmedEmail || !staffPassword) {
      setAuthError("Enter both your staff email and password.");
      return;
    }

    setAuthBusy(true);
    try {
      await waitForPendingLogout();
      const res = await apiJson<{ user: SessionUser; pass_status?: PassStatusInfo }>(
        "/api/v1/auth/login",
        "POST",
        {
          provider: "password",
          email: trimmedEmail,
          password: staffPassword,
        }
      );
      applySession(res.user, res.pass_status);
      setStaffPassword("");
      if (res.user.role !== "admin" && res.user.role !== "editor") {
        setAuthError(
          `Signed in as ${res.user.display_name} (${res.user.role}), which does not have Operations Console access.`
        );
        return;
      }
      showToast(
        `Signed in as ${res.user.role === "admin" ? "Admin" : "Content Editor"}.`,
        "success"
      );
    } catch (err) {
      setAuthError(extractErrorMessage(err, "Invalid staff credentials."));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSwitchAccount = async () => {
    setAuthError(null);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // Clear local state regardless
    }
    clearSession();
    setStaffEmail("");
    setStaffPassword("");
  };

  const handleStatusChange = async (lmId: string, status: LandmarkStatus) => {
    if (updatingLandmarkId) return;
    setUpdatingLandmarkId(lmId);
    try {
      const d = await apiJson<{ landmark: Landmark; audio_regenerated?: boolean }>(
        `/api/v1/admin/landmarks/${lmId}`,
        "PATCH",
        { status }
      );
      setLandmarks((prev) => prev.map((l) => (l.id === lmId ? d.landmark : l)));
      showToast(
        d.audio_regenerated
          ? "Published & audio narration cache refreshed!"
          : `Status updated to ${status}.`,
        "success"
      );
      void refreshAnalytics();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not update landmark status."), "error");
    } finally {
      setUpdatingLandmarkId(null);
    }
  };

  const handleCreateLandmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingLandmark) return;
    setSavingLandmark(true);
    try {
      await apiJson("/api/v1/admin/landmarks", "POST", {
        city_slug: formCity,
        name: formName.trim(),
        name_hi: formName.trim(),
        lat: Number(formLat),
        lng: Number(formLng),
        radius_m: Number(formRadius) || 60,
        category: formCategory,
        status: formStatus,
        en_script: formScript.trim(),
        en_facts: formFacts.trim(),
        source_label: formSource.trim(),
      });
      showToast("Landmark added to CMS!", "success");
      setModalOpen(false);
      setFormName("");
      setFormScript("");
      setFormFacts("");
      setFormStatus("draft");
      setFormRadius(60);
      void loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, "Failed to create landmark."), "error");
    } finally {
      setSavingLandmark(false);
    }
  };

  const handleConfirmDeleteLandmark = async () => {
    if (!deleteLandmarkTarget || deletingLandmark) return;
    setDeletingLandmark(true);
    try {
      await apiFetch(`/api/v1/admin/landmarks/${deleteLandmarkTarget.id}`, {
        method: "DELETE",
      });
      setLandmarks((prev) => prev.filter((l) => l.id !== deleteLandmarkTarget.id));
      showToast(`Deleted "${deleteLandmarkTarget.name}".`, "success");
      setDeleteLandmarkTarget(null);
      void refreshAnalytics();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not delete landmark."), "error");
    } finally {
      setDeletingLandmark(false);
    }
  };

  const handleTriageReport = async (repId: string, status: ReportRecord["status"]) => {
    if (triagingReportId) return;
    setTriagingReportId(repId);
    try {
      const d = await apiJson<{ report: ReportRecord }>(
        `/api/v1/admin/reports/${repId}`,
        "PATCH",
        { status, resolution_note: `Triaged as ${status}` }
      );
      setReports((prev) => prev.map((r) => (r.id === repId ? d.report : r)));
      showToast(`Report marked ${status}.`, "success");
      void refreshAnalytics();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not update report."), "error");
    } finally {
      setTriagingReportId(null);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundOrderTarget || refundingOrder) return;
    setRefundingOrder(true);
    try {
      await apiJson(`/api/v1/admin/orders/${refundOrderTarget.id}/refund`, "POST");
      showToast("Order refunded & passes expired.", "info");
      setRefundOrderTarget(null);
      void loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not refund order."), "error");
    } finally {
      setRefundingOrder(false);
    }
  };

  const handleCreateCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingCity) return;
    setSavingCity(true);
    try {
      const d = await apiJson<{ city: AdminCity }>("/api/v1/admin/cities", "POST", {
        name: cityName.trim(),
        state: cityState.trim(),
        country: cityCountry.trim() || "India",
        tagline: cityTagline.trim(),
        description: cityDescription.trim(),
        lat: Number(cityLat),
        lng: Number(cityLng),
        banner_theme: cityTheme,
        is_live: cityIsLive,
      });
      setCities((prev) => [...prev, d.city]);
      setFormCity(d.city.slug);
      setFormLat(d.city.center.lat);
      setFormLng(d.city.center.lng);
      showToast(`Added "${d.city.name}"!`, "success");
      setCityModalOpen(false);
      setSelectedStateCode("");
      setSelectedCityOption("");
      setCityName("");
      setCityState("");
      setCityCountry("India");
      setCityTagline("");
      setCityDescription("");
      setCityTheme("maroon");
      setCityIsLive(true);
      setTab("cities");
      void refreshAnalytics();
    } catch (err) {
      showToast(extractErrorMessage(err, "Failed to add city."), "error");
    } finally {
      setSavingCity(false);
    }
  };

  const handleToggleCityLive = async (city: AdminCity) => {
    if (togglingCitySlug) return;
    setTogglingCitySlug(city.slug);
    try {
      const d = await apiJson<{ city: City }>(`/api/v1/admin/cities/${city.slug}`, "PATCH", {
        is_live: !city.is_live,
      });
      setCities((prev) =>
        prev.map((c) => (c.slug === city.slug ? { ...c, is_live: d.city.is_live } : c))
      );
      showToast(
        d.city.is_live ? `${d.city.name} is now live.` : `${d.city.name} is now hidden.`,
        "success"
      );
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not update city visibility."), "error");
    } finally {
      setTogglingCitySlug(null);
    }
  };

  const handleConfirmDeleteCity = async () => {
    if (!deleteCityTarget || deletingCity) return;
    setDeletingCity(true);
    try {
      await apiFetch(`/api/v1/admin/cities/${deleteCityTarget.slug}`, { method: "DELETE" });
      setCities((prev) => prev.filter((c) => c.slug !== deleteCityTarget.slug));
      if (cityFilter === deleteCityTarget.slug) setCityFilter("all");
      if (formCity === deleteCityTarget.slug) {
        const nextCity = cities.find((c) => c.slug !== deleteCityTarget.slug);
        if (nextCity) setFormCity(nextCity.slug);
      }
      showToast(`Deleted "${deleteCityTarget.name}".`, "success");
      setDeleteCityTarget(null);
      void refreshAnalytics();
    } catch (err) {
      showToast(extractErrorMessage(err, "Could not delete city."), "error");
    } finally {
      setDeletingCity(false);
    }
  };

  const selectedCityMeta = cities.find((c) => c.slug === formCity) ?? cities[0] ?? INITIAL_CITIES[0];

  const visibleLandmarks =
    cityFilter === "all" ? landmarks : landmarks.filter((l) => l.city_slug === cityFilter);

  return (
    <div className="min-h-dvh bg-[var(--color-ivory)] text-[var(--color-espresso)]">
      <main
        id="main-content"
        className={
          !loadingSession && isAuthorized
            ? "mx-auto max-w-[1120px] min-w-0 px-3.5 py-6 sm:px-6 sm:py-8"
            : "relative flex min-h-dvh items-center justify-center overflow-x-clip px-3.5 py-8 sm:px-6 sm:py-10"
        }
      >
        {(loadingSession || signingOut || !isAuthorized) && (
          <ArchBackdrop className="absolute top-1/2 left-1/2 h-[560px] w-[780px] -translate-x-1/2 -translate-y-1/2 text-[var(--color-gold)] opacity-[0.18]" />
        )}

        {loadingSession || signingOut || !isAuthorized ? (
          <AdminAuthGate
            loading={loadingSession}
            signingOut={signingOut}
            isSignedIn={isSignedIn}
            user={user}
            staffEmail={staffEmail}
            staffPassword={staffPassword}
            showStaffPassword={showStaffPassword}
            authBusy={authBusy}
            authError={authError}
            onEmailChange={setStaffEmail}
            onPasswordChange={setStaffPassword}
            onToggleShowPassword={() => setShowStaffPassword((v) => !v)}
            onDismissError={() => setAuthError(null)}
            onSubmit={(e) => void handleStaffLogin(e)}
            onSwitchAccount={() => void handleSwitchAccount()}
          />
        ) : (
          <div className="min-w-0 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--wv-accent)]">
                  Darshan CMS · Signed in as {user?.display_name} ({user?.role})
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Operations Console</h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void signOut()}
                  className="wv-btn-secondary inline-flex items-center gap-1.5 px-3.5 text-xs disabled:opacity-60 sm:px-4 sm:text-sm"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
                {user?.role === "admin" && (
                  <button
                    type="button"
                    onClick={() => setCityModalOpen(true)}
                    className="wv-btn-secondary inline-flex items-center gap-1.5 px-3.5 text-xs sm:px-4 sm:text-sm"
                  >
                    <Building2 className="h-4 w-4 text-[var(--color-gold)]" aria-hidden="true" />
                    Add City
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="wv-btn-accent inline-flex items-center gap-1.5 px-4 text-xs sm:px-5 sm:text-sm"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Landmark
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-[var(--wv-border)] pb-3 sm:gap-2">
              {(
                [
                  { id: "cities", label: `Cities (${cities.length})`, icon: Building2 },
                  { id: "landmarks", label: `Landmarks (${landmarks.length})`, icon: MapPin },
                  {
                    id: "reports",
                    label: `Reports (${reports.filter((r) => r.status === "open" || r.status === "reviewed").length} active)`,
                    icon: Flag,
                  },
                  ...(PAYMENTS_ENABLED && user?.role === "admin"
                    ? ([{ id: "orders", label: `Orders (${orders.length})`, icon: Receipt }] as const)
                    : []),
                  { id: "analytics", label: "Analytics", icon: BarChart3 },
                  { id: "cms", label: "Website CMS", icon: Layers },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    if (id === "analytics") void refreshAnalytics();
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap transition sm:min-h-[42px] sm:gap-2 sm:px-4 sm:text-sm ${
                    tab === id
                      ? "bg-[var(--wv-primary)] text-[var(--wv-primary-fg)]"
                      : "border border-[var(--wv-border)] bg-[var(--wv-surface)] text-[var(--wv-text-muted)]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            {/* CITIES TAB */}
            {tab === "cities" && (
              <section className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cities.map((city) => (
                    <article key={city.id} className="wv-card-flat overflow-hidden">
                      <div
                        className={`wv-jali-bg flex h-28 flex-col justify-end border-b border-[var(--color-gold)]/45 ${city.hero_gradient} p-4 text-[var(--color-ivory)]`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] uppercase tracking-wider text-white/85">
                            {city.state}, {city.country}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              city.is_live
                                ? "bg-[var(--color-ivory)] text-[var(--color-teal)]"
                                : "bg-[var(--color-ivory)]/20 text-[var(--color-ivory)]"
                            }`}
                          >
                            {city.is_live ? "Live" : "Hidden"}
                          </span>
                        </div>
                        <h2 className="mt-0.5 text-xl font-bold text-[var(--color-ivory)]">
                          {city.name}
                        </h2>
                      </div>
                      <div className="space-y-3 p-4">
                        <div>
                          <p className="text-xs text-[var(--wv-text-muted)]">{city.name_hi}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-[var(--wv-text-muted)]">
                            {city.tagline}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--wv-text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[var(--color-gold)]" aria-hidden="true" />
                            {city.landmark_count}/{city.total_landmarks} published
                          </span>
                          <span className="font-mono text-[11px]">
                            {city.center.lat.toFixed(3)}, {city.center.lng.toFixed(3)}
                          </span>
                        </div>
                        {user?.role === "admin" && (
                          <div className="flex items-center justify-between gap-2 border-t border-[var(--wv-border)] pt-3">
                            <button
                              type="button"
                              disabled={togglingCitySlug === city.slug}
                              onClick={() => void handleToggleCityLive(city)}
                              className="wv-btn-secondary inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 px-3 text-xs disabled:opacity-60"
                            >
                              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                              {city.is_live ? "Hide" : "Publish"}
                            </button>
                            <button
                              type="button"
                              disabled={city.total_landmarks > 0}
                              title={
                                city.total_landmarks > 0
                                  ? "Remove all landmarks in this city before deleting it."
                                  : `Delete ${city.name}`
                              }
                              aria-label={`Delete ${city.name}`}
                              onClick={() => setDeleteCityTarget(city)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--wv-text-muted)] hover:border-[var(--wv-error)]/60 hover:bg-[var(--wv-error-bg)] hover:text-[var(--wv-error)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* LANDMARKS TAB */}
            {tab === "landmarks" && (
              <section className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCityFilter("all")}
                    className={`min-h-[36px] rounded-full border px-3.5 text-xs font-medium capitalize ${
                      cityFilter === "all"
                        ? "border-[var(--wv-accent)] bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
                        : "border-[var(--wv-border)] bg-[var(--wv-surface)]"
                    }`}
                  >
                    All
                  </button>
                  {cities.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => setCityFilter(c.slug)}
                      className={`min-h-[36px] rounded-full border px-3.5 text-xs font-medium ${
                        cityFilter === c.slug
                          ? "border-[var(--wv-accent)] bg-[var(--wv-accent)] text-[var(--wv-accent-fg)]"
                          : "border-[var(--wv-border)] bg-[var(--wv-surface)]"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>

                <div className="wv-card-flat overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--wv-border)] text-xs text-[var(--wv-text-muted)]">
                        <th className="px-4 py-3">Landmark</th>
                        <th className="px-4 py-3">City</th>
                        <th className="px-4 py-3">Audio</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Workflow</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--wv-border)]">
                      {visibleLandmarks.map((lm) => (
                        <tr key={lm.id}>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[var(--wv-text)]">{lm.name}</p>
                            <p className="text-xs text-[var(--wv-text-muted)]">{lm.name_hi}</p>
                          </td>
                          <td className="px-4 py-3 text-xs capitalize text-[var(--wv-text-muted)]">
                            {lm.city_slug}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (previewId === lm.id) {
                                  stopSpeaking();
                                  setPreviewId(null);
                                } else {
                                  setPreviewId(lm.id);
                                  speakText({
                                    text: lm.content.en.audio_script,
                                    lang: "en",
                                    onEnd: () => setPreviewId(null),
                                    onError: () => setPreviewId(null),
                                  });
                                }
                              }}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--wv-border)] px-3 text-xs"
                            >
                              {previewId === lm.id ? (
                                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                              ) : (
                                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                              )}
                              {lm.content.en.duration_seconds}s
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                lm.status === "published"
                                  ? "bg-[var(--wv-success-bg)] text-[var(--wv-success)]"
                                  : lm.status === "reviewed"
                                    ? "bg-[var(--wv-warn-bg)] text-[var(--wv-warn)]"
                                    : "bg-[var(--wv-surface-elevated)] text-[var(--wv-text-muted)]"
                              }`}
                            >
                              {lm.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`Change status for ${lm.name}`}
                                disabled={updatingLandmarkId === lm.id}
                                value={lm.status}
                                onChange={(e) =>
                                  void handleStatusChange(lm.id, e.target.value as LandmarkStatus)
                                }
                                className="min-h-[36px] rounded-lg border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2 text-xs disabled:opacity-60"
                              >
                                <option value="draft">Draft</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="published">Published</option>
                              </select>
                              {user?.role === "admin" && (
                                <button
                                  type="button"
                                  aria-label={`Delete ${lm.name}`}
                                  onClick={() => setDeleteLandmarkTarget(lm)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--wv-border)] text-[var(--wv-text-muted)] hover:border-[var(--wv-error)]/60 hover:bg-[var(--wv-error-bg)] hover:text-[var(--wv-error)]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* REPORTS TAB */}
            {tab === "reports" && (
              <section className="space-y-3">
                {reports.length === 0 ? (
                  <p className="wv-card-flat p-6 text-sm text-[var(--wv-text-muted)]">
                    No flagged reports in queue.
                  </p>
                ) : (
                  reports.map((rep) => (
                    <article key={rep.id} className="wv-card-flat p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 break-words">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-full bg-[var(--wv-warn-bg)] px-2.5 py-0.5 font-semibold capitalize text-[var(--wv-warn)]">
                              {rep.status}
                            </span>
                            <span className="font-semibold text-[var(--wv-text)]">{rep.reason}</span>
                            {rep.landmark_name && (
                              <span className="text-[var(--wv-text-muted)]">· {rep.landmark_name}</span>
                            )}
                          </div>
                          <p className="mt-2 text-sm font-medium">Q: {rep.question}</p>
                          <p className="mt-1 text-xs text-[var(--wv-text-muted)]">
                            Answer excerpt: “{rep.answer_excerpt}”
                          </p>
                          {rep.details && (
                            <p className="mt-2 rounded-lg bg-[var(--wv-surface-elevated)] p-2.5 text-xs">
                              Reporter note: {rep.details}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={triagingReportId === rep.id || rep.status === "reviewed"}
                            onClick={() => void handleTriageReport(rep.id, "reviewed")}
                            className="wv-btn-secondary min-h-[36px] px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {rep.status === "reviewed" ? "Reviewed" : "Mark Reviewed"}
                          </button>
                          <button
                            type="button"
                            disabled={triagingReportId === rep.id || rep.status === "resolved"}
                            onClick={() => void handleTriageReport(rep.id, "resolved")}
                            className="wv-btn-accent inline-flex min-h-[36px] items-center gap-1 px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {rep.status === "resolved" ? "Resolved" : "Resolve"}
                          </button>
                          {rep.status === "resolved" && (
                            <button
                              type="button"
                              disabled={triagingReportId === rep.id}
                              onClick={() => void handleTriageReport(rep.id, "open")}
                              className="wv-btn-secondary min-h-[36px] px-3 text-xs disabled:opacity-50"
                            >
                              Reopen
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            )}

            {/* ORDERS TAB (hidden while payments are disabled) */}
            {PAYMENTS_ENABLED && tab === "orders" && (
              <section className="wv-card-flat overflow-x-auto">
                {orders.length === 0 ? (
                  <p className="p-6 text-sm text-[var(--wv-text-muted)]">No orders yet.</p>
                ) : (
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--wv-border)] text-[var(--wv-text-muted)]">
                      <th className="px-4 py-3">Receipt / Razorpay ID</th>
                      <th className="px-4 py-3">Traveler</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--wv-border)]">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="px-4 py-3 font-mono">
                          <div>{ord.receipt_number}</div>
                          <div className="text-[10px] text-[var(--wv-text-muted)]">
                            {ord.razorpay_order_id}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[var(--wv-text)]">{ord.customer_name}</div>
                          <div className="text-[var(--wv-text-muted)]">{ord.customer_contact}</div>
                        </td>
                        <td className="px-4 py-3">
                          {ord.product_code} ({ord.passes_count}{" "}
                          {ord.passes_count === 1 ? "pass" : "passes"})
                        </td>
                        <td className="px-4 py-3 font-semibold">₹{ord.amount_inr}</td>
                        <td className="px-4 py-3 capitalize">{ord.status}</td>
                        <td className="px-4 py-3">
                          {ord.status === "paid" && (
                            <button
                              type="button"
                              disabled={refundingOrder}
                              onClick={() => setRefundOrderTarget(ord)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--wv-error)]/60 px-3 text-[var(--wv-error)] hover:bg-[var(--wv-error-bg)] disabled:opacity-50"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                )}
              </section>
            )}

            {/* ANALYTICS TAB (100% live & dynamic) */}
            {tab === "analytics" && analytics && (
              <AnalyticsPanel
                analytics={analytics}
                updatedAt={analyticsUpdatedAt}
                refreshing={refreshingAnalytics}
                onRefresh={() => void refreshAnalytics()}
              />
            )}

            {/* WEBSITE CMS TAB (all 10 pages, media, enquiries, applications) */}
            {tab === "cms" && (user?.role === "admin" || user?.role === "editor") && (
              <SiteCmsPanel userRole={user.role} showToast={showToast} />
            )}
          </div>
        )}
      </main>

      {/* Add Landmark Modal with Interactive Map Coordinate Picker */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-lm-title"
          onClick={() => {
            if (!savingLandmark) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B2118]/50 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => void handleCreateLandmark(e)}
            className="wv-card my-auto max-h-[90dvh] w-full max-w-2xl space-y-4 overflow-y-auto p-4 sm:p-6"
          >
            <div className="flex items-start justify-between">
              <h2 id="add-lm-title" className="text-xl font-bold">
                Add Curated Landmark
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={formCity}
                onChange={(e) => {
                  const slug = e.target.value;
                  setFormCity(slug);
                  const meta = cities.find((c) => c.slug === slug);
                  if (meta) {
                    setFormLat(meta.center.lat);
                    setFormLng(meta.center.lng);
                  }
                }}
                aria-label="City"
                className="min-h-[42px] rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
              >
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as LandmarkCategory)}
                aria-label="Category"
                className="min-h-[42px] rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm capitalize"
              >
                {["ghat", "temple", "fort", "palace", "monument", "market", "garden", "museum", "observatory", "stepwell"].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as LandmarkStatus)}
                aria-label="Status"
                className="min-h-[42px] rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="reviewed">Reviewed</option>
                <option value="published">Published</option>
              </select>
            </div>

            <input
              required
              placeholder="Landmark name (English)"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
            />

            {/* Interactive City Map Picker (Google Maps when key set, else OpenStreetMap/Leaflet) */}
            <div className="space-y-2">
              <CityMapPicker
                citySlug={selectedCityMeta.slug}
                cityName={selectedCityMeta.name}
                cityCenter={selectedCityMeta.center}
                lat={formLat}
                lng={formLng}
                radiusM={formRadius}
                onChangeCoords={(nextLat, nextLng) => {
                  setFormLat(nextLat);
                  setFormLng(nextLng);
                }}
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="number"
                  step="0.0001"
                  value={formLat}
                  onChange={(e) => setFormLat(Number(e.target.value))}
                  aria-label="Latitude"
                  className="min-h-[38px] rounded-lg border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2.5 text-xs"
                />
                <input
                  type="number"
                  step="0.0001"
                  value={formLng}
                  onChange={(e) => setFormLng(Number(e.target.value))}
                  aria-label="Longitude"
                  className="min-h-[38px] rounded-lg border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2.5 text-xs"
                />
                <input
                  type="number"
                  min={20}
                  max={300}
                  value={formRadius}
                  onChange={(e) => setFormRadius(Number(e.target.value))}
                  aria-label="Trigger radius in meters"
                  className="min-h-[38px] rounded-lg border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2.5 text-xs"
                />
              </div>
            </div>

            <textarea
              required
              rows={2}
              placeholder="Spoken narration script (English)"
              value={formScript}
              onChange={(e) => setFormScript(e.target.value)}
              className="w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Verified fact sheet used for grounded Q&A"
              value={formFacts}
              onChange={(e) => setFormFacts(e.target.value)}
              className="w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3 text-sm"
            />
            <input
              required
              placeholder="Authoritative source citation"
              value={formSource}
              onChange={(e) => setFormSource(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
            />

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                disabled={savingLandmark}
                onClick={() => setModalOpen(false)}
                className="wv-btn-secondary flex-1 text-sm disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingLandmark}
                className="wv-btn-accent inline-flex flex-1 items-center justify-center gap-2 text-sm disabled:opacity-60"
              >
                {savingLandmark && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {savingLandmark ? "Saving…" : "Save Landmark"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add City Modal */}
      {cityModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-city-title"
          onClick={() => {
            if (!savingCity) setCityModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B2118]/50 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => void handleCreateCity(e)}
            className="wv-card my-auto max-h-[90dvh] w-full max-w-xl space-y-4 overflow-y-auto p-4 sm:p-6"
          >
            <div className="flex items-start justify-between">
              <h2 id="add-city-title" className="text-xl font-bold">
                Add Heritage City
              </h2>
              <button
                type="button"
                disabled={savingCity}
                onClick={() => setCityModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--wv-surface-elevated)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="city-state-select" className="block text-xs font-medium text-[var(--wv-text-muted)]">
                  State / Union Territory (India)
                </label>
                <select
                  id="city-state-select"
                  required
                  value={selectedStateCode}
                  disabled={loadingStates}
                  onChange={(e) => void handleSelectIndiaState(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm text-[var(--wv-text)] disabled:opacity-60"
                >
                  <option value="">
                    {loadingStates ? "Loading states…" : "Select a state or UT"}
                  </option>
                  <optgroup label="States (28)">
                    {indiaStates
                      .filter((s) => s.type === "state")
                      .map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.name}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Union Territories (8)">
                    {indiaStates
                      .filter((s) => s.type === "ut")
                      .map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.name}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label htmlFor="city-name-select" className="block text-xs font-medium text-[var(--wv-text-muted)]">
                  City
                  {selectedStateCode && !loadingIndiaCities && indiaCitiesCache[selectedStateCode]
                    ? ` (${indiaCitiesCache[selectedStateCode].length})`
                    : ""}
                </label>
                <select
                  id="city-name-select"
                  required
                  value={selectedCityOption}
                  disabled={!selectedStateCode || loadingIndiaCities}
                  onChange={(e) => handleSelectIndiaCity(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm text-[var(--wv-text)] disabled:opacity-60"
                >
                  <option value="">
                    {!selectedStateCode
                      ? "Select state / UT first"
                      : loadingIndiaCities
                        ? "Loading cities…"
                        : "Select a city"}
                  </option>
                  {(indiaCitiesCache[selectedStateCode] ?? []).map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  {selectedStateCode && !loadingIndiaCities && (
                    <option value={CUSTOM_CITY_VALUE}>Other (enter manually)</option>
                  )}
                </select>
              </div>
            </div>

            {selectedCityOption === CUSTOM_CITY_VALUE && (
              <input
                required
                placeholder="Enter custom city or town name"
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
              />
            )}

            <div>
              <label htmlFor="city-country" className="block text-xs text-[var(--wv-text-muted)]">
                Country
              </label>
              <input
                id="city-country"
                required
                placeholder="Country"
                value={cityCountry}
                onChange={(e) => setCityCountry(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="city-lat" className="block text-xs text-[var(--wv-text-muted)]">
                  Center latitude
                </label>
                <input
                  id="city-lat"
                  type="number"
                  step="0.0001"
                  required
                  min={-90}
                  max={90}
                  value={cityLat}
                  onChange={(e) => setCityLat(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="city-lng" className="block text-xs text-[var(--wv-text-muted)]">
                  Center longitude
                </label>
                <input
                  id="city-lng"
                  type="number"
                  step="0.0001"
                  required
                  min={-180}
                  max={180}
                  value={cityLng}
                  onChange={(e) => setCityLng(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
                />
              </div>
            </div>

            <input
              required
              placeholder="Short tagline (e.g. City of Lakes, Palaces & Quiet Ghats)"
              value={cityTagline}
              onChange={(e) => setCityTagline(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Brief heritage description shown on the Cities page"
              value={cityDescription}
              onChange={(e) => setCityDescription(e.target.value)}
              className="w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] p-3 text-sm"
            />

            <div>
              <p className="mb-2 text-xs font-medium text-[var(--wv-text-muted)]">Banner accent color</p>
              <div className="flex flex-wrap gap-2">
                {CITY_THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={cityTheme === opt.id}
                    onClick={() => setCityTheme(opt.id)}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition ${
                      cityTheme === opt.id
                        ? "border-[var(--color-maroon)] bg-[var(--color-ivory)] text-[var(--color-espresso)] shadow-sm"
                        : "border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] text-[var(--wv-text-muted)]"
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-full border border-[var(--color-gold)]/50 ${opt.swatchClass}`}
                      aria-hidden="true"
                    />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--wv-text)]">
              <input
                type="checkbox"
                checked={cityIsLive}
                onChange={(e) => setCityIsLive(e.target.checked)}
                className="h-4 w-4 accent-[#6B1E2E]"
              />
              <span>Publish immediately on landing &amp; cities pages</span>
            </label>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                disabled={savingCity}
                onClick={() => setCityModalOpen(false)}
                className="wv-btn-secondary flex-1 text-sm disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingCity}
                className="wv-btn-accent inline-flex flex-1 items-center justify-center gap-2 text-sm disabled:opacity-60"
              >
                {savingCity && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {savingCity ? "Adding…" : "Save City"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteCityTarget)}
        title="Delete city?"
        description={
          <>
            Permanently remove <strong>{deleteCityTarget?.name}</strong> from Darshan?
          </>
        }
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deletingCity}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        onCancel={() => setDeleteCityTarget(null)}
        onConfirm={() => void handleConfirmDeleteCity()}
      />

      <ConfirmDialog
        open={Boolean(deleteLandmarkTarget)}
        title="Delete landmark?"
        description={
          <>
            Permanently remove <strong>{deleteLandmarkTarget?.name}</strong> from the CMS?
          </>
        }
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deletingLandmark}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        onCancel={() => setDeleteLandmarkTarget(null)}
        onConfirm={() => void handleConfirmDeleteLandmark()}
      />

      <ConfirmDialog
        open={Boolean(refundOrderTarget)}
        title={
          refundOrderTarget
            ? `Refund order ${refundOrderTarget.receipt_number}?`
            : "Refund order?"
        }
        description={
          refundOrderTarget
            ? `This marks ₹${refundOrderTarget.amount_inr} (${refundOrderTarget.customer_name}) as refunded and expires its ${refundOrderTarget.passes_count} issued pass(es).`
            : ""
        }
        confirmLabel="Confirm refund"
        loadingLabel="Refunding…"
        loading={refundingOrder}
        variant="danger"
        icon={<RotateCcw className="h-5 w-5" aria-hidden="true" />}
        onCancel={() => setRefundOrderTarget(null)}
        onConfirm={() => void handleConfirmRefund()}
      />
    </div>
  );
}
