"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mic,
  Languages,
  Camera,
  MapPin,
  LocateFixed,
  Play,
  ArrowRight,
  AlertTriangle,
  Compass,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/components/AppProvider";
import { INITIAL_CITIES } from "@/data/cities";
import { formatDistance } from "@/lib/geo";
import { getLivePosition, watchLivePosition, type GeoFailure, type GeoFix } from "@/lib/location";
import type { City, NearbyLandmark } from "@/types/domain";

export default function ExploreHomePage() {
  const router = useRouter();
  const { user, lang, tr, updatePreferences, showToast } = useApp();

  const [cities, setCities] = useState<City[]>(INITIAL_CITIES);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string>("");
  const [nearby, setNearby] = useState<NearbyLandmark[]>([]);
  const [closestLandmark, setClosestLandmark] = useState<{
    id: string;
    name: string;
    city_slug: string;
    distance_m: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsWatching, setGpsWatching] = useState(false);
  const [liveFix, setLiveFix] = useState<GeoFix | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [hasActiveSelection, setHasActiveSelection] = useState(false);
  const stopWatchRef = useRef<(() => void) | null>(null);

  // Load all live cities (including cities added via /admin)
  useEffect(() => {
    fetch("/api/v1/cities")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { cities?: City[] } | null) => {
        if (d?.cities && d.cities.length > 0) setCities(d.cities);
      })
      .catch(() => undefined);
  }, []);

  const fetchNearby = useCallback(
    async (lat: number, lng: number, options?: { radius?: number; citySlug?: string }) => {
      setLoading(true);
      setLocError(null);
      try {
        const qs = new URLSearchParams({
          lat: String(lat),
          lng: String(lng),
          compact: "1",
          ...(options?.radius ? { radius: String(options.radius) } : {}),
          ...(options?.citySlug ? { maxDistance: "50000" } : {}),
        });
        const res = await fetch(`/api/v1/landmarks/nearby?${qs.toString()}`);
        if (!res.ok) throw new Error("lookup-failed");
        const data = (await res.json()) as {
          landmarks: NearbyLandmark[];
          closest_landmark?: {
            id: string;
            name: string;
            city_slug: string;
            distance_m: number;
          } | null;
        };
        const filtered = options?.citySlug
          ? data.landmarks.filter((lm) => lm.city_slug === options.citySlug)
          : data.landmarks;
        setNearby(filtered);
        setClosestLandmark(data.closest_landmark ?? null);
      } catch {
        setLocError("Could not reach landmark service. Check your connection or try again.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Restore saved city or live GPS location only if the user previously chose one
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const loc = user?.preferences.demo_location;
      if (!loc) {
        setHasActiveSelection(false);
        setSelectedCitySlug("");
        setNearby([]);
        setClosestLandmark(null);
        return;
      }
      setHasActiveSelection(true);
      if (loc.label === "Live GPS position") {
        setSelectedCitySlug("__gps__");
        void fetchNearby(loc.lat, loc.lng, { radius: user?.preferences.radius_m });
      } else if (loc.city_slug) {
        setSelectedCitySlug(loc.city_slug);
        void fetchNearby(loc.lat, loc.lng, {
          radius: user?.preferences.radius_m,
          citySlug: loc.city_slug,
        });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user?.preferences.demo_location, user?.preferences.radius_m, fetchNearby]);

  useEffect(() => {
    return () => {
      stopWatchRef.current?.();
    };
  }, []);

  const applyGpsFix = useCallback(
    async (fix: GeoFix, notify: boolean) => {
      setLiveFix(fix);
      setLocError(null);
      setHasActiveSelection(true);
      setSelectedCitySlug("__gps__");
      await fetchNearby(fix.lat, fix.lng, { radius: user?.preferences.radius_m });
      await updatePreferences({
        demo_location: {
          lat: fix.lat,
          lng: fix.lng,
          label: "Live GPS position",
          city_slug: fix.city_slug,
        },
      });
      if (notify) {
        showToast(`GPS locked (±${fix.accuracy_m} m)`, "success");
      }
    },
    [fetchNearby, showToast, updatePreferences, user?.preferences.radius_m]
  );

  const handleUseGps = async () => {
    if (gpsWatching) {
      stopWatchRef.current?.();
      stopWatchRef.current = null;
      setGpsWatching(false);
      showToast("Live GPS paused.", "info");
      return;
    }

    setGpsBusy(true);
    setLocError(null);
    try {
      const fix = await getLivePosition();
      await applyGpsFix(fix, true);

      stopWatchRef.current?.();
      setGpsWatching(true);
      stopWatchRef.current = watchLivePosition(
        (updated) => {
          void applyGpsFix(updated, false);
        },
        (err: GeoFailure) => {
          setLocError(err.message);
          setGpsWatching(false);
        }
      );
    } catch (err) {
      const failure = err as GeoFailure;
      setLocError(failure.message || "Could not get GPS location.");
    } finally {
      setGpsBusy(false);
    }
  };

  const handleCitySelect = async (slug: string) => {
    stopWatchRef.current?.();
    stopWatchRef.current = null;
    setGpsWatching(false);
    setLiveFix(null);
    setLocError(null);

    if (!slug) {
      setSelectedCitySlug("");
      setHasActiveSelection(false);
      setNearby([]);
      setClosestLandmark(null);
      await updatePreferences({ demo_location: null });
      return;
    }

    if (slug === "__gps__") {
      await handleUseGps();
      return;
    }

    const city = cities.find((c) => c.slug === slug);
    if (!city) return;

    setSelectedCitySlug(city.slug);
    setHasActiveSelection(true);
    await fetchNearby(city.center.lat, city.center.lng, {
      radius: user?.preferences.radius_m,
      citySlug: city.slug,
    });
    await updatePreferences({
      demo_location: {
        lat: city.center.lat,
        lng: city.center.lng,
        label: `${city.name}, ${city.state}`,
        city_slug: city.slug,
      },
    });
    showToast(`Showing landmarks in ${city.name}`, "info");
  };

  const selectedCity =
    selectedCitySlug && selectedCitySlug !== "__gps__"
      ? cities.find((c) => c.slug === selectedCitySlug) ?? null
      : null;

  return (
    <AppShell>
      {/* Tablet two-pane (md: 640-1024px) & desktop clean hub */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.05fr_0.95fr]">
        {/* Dominant Action Column */}
        <section className="space-y-5">
          <div className="wv-card p-4 sm:p-6">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {lang === "hi" ? "चलने के लिए तैयार?" : "Ready to walk?"}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--wv-text-muted)]">
              {lang === "hi"
                ? "ईयरफ़ोन लगाएँ और एक टैप में आस-पास के स्मारकों की कहानियाँ सुनें।"
                : "Put in earphones and tap once. Darshan spots nearby landmarks and answers spoken follow-ups."}
            </p>

            <Link
              href="/app/guide"
              className="wv-btn-accent mt-6 flex min-h-[56px] w-full items-center justify-center gap-2.5 text-base"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
              <span>{tr("startGuide")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {/* Quick Tabs to Translate & Scan */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
              <Link
                href="/app/translate"
                className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2 text-xs font-medium transition hover:border-[var(--wv-accent)] sm:min-h-[52px] sm:gap-2 sm:text-sm"
              >
                <Languages className="h-4 w-4 shrink-0 text-[var(--wv-accent)]" aria-hidden="true" />
                <span className="truncate">{tr("navTranslate")}</span>
              </Link>
              <Link
                href="/app/scan"
                className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-2 text-xs font-medium transition hover:border-[var(--wv-accent)] sm:min-h-[52px] sm:gap-2 sm:text-sm"
              >
                <Camera className="h-4 w-4 shrink-0 text-[var(--wv-accent)]" aria-hidden="true" />
                <span className="truncate">{tr("navScan")}</span>
              </Link>
            </div>
          </div>

          {/* Location Switcher & GPS */}
          <div className="wv-card-flat p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="city-location-select"
                className="flex items-center gap-1.5 text-sm font-semibold"
              >
                <MapPin className="h-4 w-4 text-[var(--wv-accent)]" aria-hidden="true" />
                <span>Location</span>
              </label>
              <button
                type="button"
                disabled={gpsBusy}
                onClick={() => void handleUseGps()}
                aria-pressed={gpsWatching}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
                  gpsWatching
                    ? "border-[var(--wv-success)] bg-[var(--wv-success-bg)] text-[var(--wv-success)]"
                    : "border-[var(--wv-border)] hover:border-[var(--wv-accent)]"
                }`}
              >
                {gpsBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {gpsBusy ? "Locating…" : gpsWatching ? "Live GPS on" : "Use GPS"}
              </button>
            </div>

            <select
              id="city-location-select"
              value={selectedCitySlug}
              onChange={(e) => void handleCitySelect(e.target.value)}
              className="mt-3 min-h-[44px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] px-3 text-sm text-[var(--wv-text)]"
            >
              <option value="">Select a city…</option>
              {cities.map((city) => (
                <option key={city.slug} value={city.slug}>
                  {lang === "hi" ? city.name_hi : city.name}, {city.state}
                </option>
              ))}
              {selectedCitySlug === "__gps__" && (
                <option value="__gps__">Live GPS position</option>
              )}
            </select>

            {liveFix && (
              <p className="mt-2.5 text-xs text-[var(--wv-success)]">
                GPS locked: {liveFix.lat.toFixed(4)}, {liveFix.lng.toFixed(4)}
                {liveFix.accuracy_m > 0 ? ` (±${liveFix.accuracy_m} m)` : ""}
              </p>
            )}
          </div>
        </section>

        {/* Nearby Landmarks Column — only shown when a city is selected or GPS finds landmarks nearby */}
        <section aria-labelledby="nearby-heading" className="wv-card-flat p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="nearby-heading" className="text-lg font-bold">
              {selectedCity
                ? lang === "hi"
                  ? `${selectedCity.name_hi} के स्थान`
                  : `${selectedCity.name} landmarks`
                : tr("nearbyLandmarks")}
            </h2>
            {hasActiveSelection && (
              <span className="text-xs text-[var(--wv-text-muted)]">
                {loading ? "Finding…" : `${nearby.length} found`}
              </span>
            )}
          </div>

          {locError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--wv-error-bg)] p-3 text-xs text-[var(--wv-error)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locError}</span>
            </div>
          )}

          {!hasActiveSelection ? (
            <div className="mt-6 rounded-2xl bg-[var(--wv-surface-elevated)] p-6 text-center">
              <Compass className="mx-auto h-8 w-8 text-[var(--color-gold)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-[var(--wv-text)]">
                {lang === "hi"
                  ? "आस-पास के स्थान देखने के लिए कोई शहर चुनें या GPS चालू करें।"
                  : "Select a city or tap Use GPS to see landmarks nearby."}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {cities.map((city) => (
                  <button
                    key={city.slug}
                    type="button"
                    onClick={() => void handleCitySelect(city.slug)}
                    className="wv-btn-secondary min-h-[38px] px-3.5 text-xs"
                  >
                    {lang === "hi" ? city.name_hi : city.name}
                  </button>
                ))}
              </div>
            </div>
          ) : loading ? (
            <div className="mt-4 space-y-3" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-xl bg-[var(--wv-surface-elevated)]"
                />
              ))}
            </div>
          ) : nearby.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[var(--wv-surface-elevated)] p-6 text-center">
              <Compass className="mx-auto h-8 w-8 text-[var(--wv-text-muted)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-[var(--wv-text)]">
                {selectedCity
                  ? `No published landmarks in ${selectedCity.name} yet.`
                  : closestLandmark
                    ? `You're outside our covered cities right now. Nearest landmark: ${closestLandmark.name} (${formatDistance(closestLandmark.distance_m)} away).`
                    : tr("noLandmarksNearby")}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {cities.map((city) => (
                  <button
                    key={city.slug}
                    type="button"
                    onClick={() => void handleCitySelect(city.slug)}
                    className="wv-btn-secondary min-h-[38px] px-3.5 text-xs"
                  >
                    {lang === "hi" ? city.name_hi : city.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {nearby.slice(0, 8).map((lm) => (
                <li key={lm.id}>
                  <button
                    type="button"
                    onClick={async () => {
                      await updatePreferences({
                        demo_location: {
                          lat: lm.lat,
                          lng: lm.lng,
                          label: lm.name,
                          city_slug: lm.city_slug,
                        },
                      });
                      router.push(`/app/guide?landmark=${lm.id}`);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)]/70 p-3 text-left transition hover:border-[var(--wv-accent)] sm:p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--wv-text)]">
                          {lang === "hi" ? lm.name_hi : lm.name}
                        </span>
                        {lm.within_radius && (
                          <span className="rounded-full bg-[var(--wv-success-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--wv-success)]">
                            In range
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs capitalize text-[var(--wv-text-muted)]">
                        {lm.category} · {formatDistance(lm.distance_m)} · {lm.content[lang].duration_seconds}s story
                      </p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--wv-primary)] text-[var(--wv-primary-fg)]">
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
