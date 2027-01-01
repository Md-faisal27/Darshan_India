"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalLink, Loader2, MapPin, Search } from "lucide-react";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

interface PlaceResult {
  label: string;
  lat: number;
  lng: number;
}

interface GoogleMapsGlobal {
  maps: {
    Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
      setCenter: (pos: { lat: number; lng: number }) => void;
      setZoom: (z: number) => void;
      addListener: (event: string, cb: (e: { latLng?: { lat: () => number; lng: () => number } }) => void) => void;
    };
    Marker: new (opts: Record<string, unknown>) => {
      setPosition: (pos: { lat: number; lng: number }) => void;
      addListener: (event: string, cb: (e: { latLng?: { lat: () => number; lng: () => number } }) => void) => void;
    };
    Circle: new (opts: Record<string, unknown>) => {
      setCenter: (pos: { lat: number; lng: number }) => void;
      setRadius: (r: number) => void;
    };
  };
}

let googleScriptPromise: Promise<GoogleMapsGlobal | null> | null = null;

function loadGoogleMapsScript(apiKey: string): Promise<GoogleMapsGlobal | null> {
  if (typeof window === "undefined" || !apiKey) return Promise.resolve(null);
  const w = window as unknown as { google?: GoogleMapsGlobal };
  if (w.google?.maps) return Promise.resolve(w.google);
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve((window as unknown as { google?: GoogleMapsGlobal }).google ?? null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
  return googleScriptPromise;
}

function createMaroonPinIcon(): L.DivIcon {
  return L.divIcon({
    className: "darshan-map-pin",
    html: `<svg width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 1C7.268 1 1 7.268 1 15C1 24.5 15 37 15 37C15 37 29 24.5 29 15C29 7.268 22.732 1 15 1Z" fill="#6B1E2E" stroke="#FAF6EE" stroke-width="2"/>
      <circle cx="15" cy="15" r="5" fill="#FAF6EE"/>
    </svg>`,
    iconSize: [30, 38],
    iconAnchor: [15, 37],
  });
}

export interface CityMapPickerProps {
  citySlug: string;
  cityName: string;
  cityCenter: { lat: number; lng: number };
  lat: number;
  lng: number;
  radiusM: number;
  onChangeCoords: (lat: number, lng: number) => void;
}

export function CityMapPicker({
  citySlug,
  cityName,
  cityCenter,
  lat,
  lng,
  radiusM,
  onChangeCoords,
}: CityMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onChangeRef = useRef(onChangeCoords);
  useEffect(() => {
    onChangeRef.current = onChangeCoords;
  }, [onChangeCoords]);

  // Leaflet refs
  const leafletMapRef = useRef<L.Map | null>(null);
  const leafletMarkerRef = useRef<L.Marker | null>(null);
  const leafletCircleRef = useRef<L.Circle | null>(null);

  // Google Maps refs
  const gMapRef = useRef<InstanceType<GoogleMapsGlobal["maps"]["Map"]> | null>(null);
  const gMarkerRef = useRef<InstanceType<GoogleMapsGlobal["maps"]["Marker"]> | null>(null);
  const gCircleRef = useRef<InstanceType<GoogleMapsGlobal["maps"]["Circle"]> | null>(null);

  const lastCityRef = useRef(citySlug);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Initialize interactive map (official Google Maps when key is set, else OpenStreetMap/Leaflet)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let cancelled = false;

    const initLeaflet = () => {
      if (cancelled || leafletMapRef.current) return;
      const map = L.map(el, {
        center: [lat, lng],
        zoom: 13,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      const circle = L.circle([lat, lng], {
        radius: radiusM,
        color: "#6B1E2E",
        fillColor: "#6B1E2E",
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(map);

      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: createMaroonPinIcon(),
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onChangeRef.current(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
      });

      map.on("click", (e: L.LeafletMouseEvent) => {
        onChangeRef.current(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });

      leafletMapRef.current = map;
      leafletMarkerRef.current = marker;
      leafletCircleRef.current = circle;

      // Ensure tiles fill correctly inside freshly opened modals
      window.setTimeout(() => {
        if (!cancelled) map.invalidateSize();
      }, 150);
    };

    if (GOOGLE_MAPS_KEY) {
      void loadGoogleMapsScript(GOOGLE_MAPS_KEY).then((g) => {
        if (cancelled) return;
        if (!g?.maps) {
          initLeaflet();
          return;
        }
        const map = new g.maps.Map(el, {
          center: { lat, lng },
          zoom: 13,
          mapTypeControl: false,
          streetViewControl: false,
        });
        const circle = new g.maps.Circle({
          map,
          center: { lat, lng },
          radius: radiusM,
          strokeColor: "#6B1E2E",
          strokeOpacity: 0.85,
          strokeWeight: 1.5,
          fillColor: "#6B1E2E",
          fillOpacity: 0.15,
        });
        const marker = new g.maps.Marker({
          map,
          position: { lat, lng },
          draggable: true,
        });
        map.addListener("click", (e) => {
          if (e.latLng) {
            onChangeRef.current(Number(e.latLng.lat().toFixed(5)), Number(e.latLng.lng().toFixed(5)));
          }
        });
        marker.addListener("dragend", (e) => {
          if (e.latLng) {
            onChangeRef.current(Number(e.latLng.lat().toFixed(5)), Number(e.latLng.lng().toFixed(5)));
          }
        });
        gMapRef.current = map;
        gMarkerRef.current = marker;
        gCircleRef.current = circle;
      });
    } else {
      initLeaflet();
    }

    return () => {
      cancelled = true;
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        leafletMarkerRef.current = null;
        leafletCircleRef.current = null;
      }
      gMapRef.current = null;
      gMarkerRef.current = null;
      gCircleRef.current = null;
    };
    // Mount once per modal open; updates handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-center map when switching selected city
  useEffect(() => {
    if (lastCityRef.current === citySlug) return;
    lastCityRef.current = citySlug;
    setResults([]);
    setSearchError(null);
    if (leafletMapRef.current) {
      leafletMapRef.current.setView([cityCenter.lat, cityCenter.lng], 13, { animate: true });
    }
    if (gMapRef.current) {
      gMapRef.current.setCenter({ lat: cityCenter.lat, lng: cityCenter.lng });
      gMapRef.current.setZoom(13);
    }
  }, [citySlug, cityCenter.lat, cityCenter.lng]);

  // Sync pin & geofence circle when coordinates or radius change
  useEffect(() => {
    if (leafletMarkerRef.current && leafletCircleRef.current && leafletMapRef.current) {
      leafletMarkerRef.current.setLatLng([lat, lng]);
      leafletCircleRef.current.setLatLng([lat, lng]);
      leafletCircleRef.current.setRadius(radiusM);
    }
    if (gMarkerRef.current && gCircleRef.current) {
      gMarkerRef.current.setPosition({ lat, lng });
      gCircleRef.current.setCenter({ lat, lng });
      gCircleRef.current.setRadius(radiusM);
    }
  }, [lat, lng, radiusM]);

  const handleSearchPlace = async () => {
    const q = searchQuery.trim();
    if (q.length < 2 || searching) return;
    setSearching(true);
    setSearchError(null);
    setResults([]);
    try {
      const res = await fetch(
        `/api/v1/geo/search?q=${encodeURIComponent(q)}&city=${encodeURIComponent(cityName)}`
      );
      if (!res.ok) {
        setSearchError("Could not search places right now. Click directly on the map.");
        return;
      }
      const data = (await res.json()) as { results?: PlaceResult[] };
      const list = data.results ?? [];
      setResults(list);
      if (list.length === 0) {
        setSearchError(`No results found for "${q}" in ${cityName}.`);
      }
    } catch {
      setSearchError("Connection error while searching.");
    } finally {
      setSearching(false);
    }
  };

  const handlePickResult = (place: PlaceResult) => {
    onChangeCoords(place.lat, place.lng);
    setResults([]);
    setSearchQuery(place.label.split(",")[0] || place.label);
    if (leafletMapRef.current) {
      leafletMapRef.current.setView([place.lat, place.lng], 16, { animate: true });
    }
    if (gMapRef.current) {
      gMapRef.current.setCenter({ lat: place.lat, lng: place.lng });
      gMapRef.current.setZoom(16);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--wv-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[var(--color-maroon)]" aria-hidden="true" />
          Click or drag pin in <strong>{cityName}</strong> ({lat.toFixed(4)}, {lng.toFixed(4)})
        </span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[var(--color-maroon)] hover:underline"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      {/* Place search inside selected city */}
      <div className="relative">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--wv-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleSearchPlace();
                }
              }}
              placeholder={`Search a place in ${cityName} (e.g. Golden Temple)…`}
              className="min-h-[38px] w-full rounded-xl border border-[var(--wv-border)] bg-[var(--wv-surface-elevated)] pr-3 pl-9 text-xs text-[var(--wv-text)] placeholder:text-[var(--wv-text-muted)]/60"
            />
          </div>
          <button
            type="button"
            disabled={searching || searchQuery.trim().length < 2}
            onClick={() => void handleSearchPlace()}
            className="wv-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-4 text-xs disabled:opacity-60"
          >
            {searching && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            Find
          </button>
        </div>

        {searchError && (
          <p className="mt-1 text-[11px] text-[var(--color-maroon)]">{searchError}</p>
        )}

        {results.length > 0 && (
          <ul className="mt-1 max-h-40 overflow-y-auto rounded-xl border border-[var(--color-gold)]/55 bg-[var(--color-ivory)] shadow-md">
            {results.map((r, idx) => (
              <li key={`${r.lat}-${r.lng}-${idx}`}>
                <button
                  type="button"
                  onClick={() => handlePickResult(r)}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-xs text-[var(--color-espresso)] hover:bg-[var(--color-sandstone)]"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-maroon)]" aria-hidden="true" />
                  <span className="line-clamp-2">{r.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Live interactive map */}
      <div
        ref={containerRef}
        aria-label={`Interactive map picker for ${cityName}`}
        className="relative z-0 h-52 w-full overflow-hidden rounded-xl border border-[var(--color-gold)]/60 bg-[var(--color-ivory)] sm:h-64"
      />
    </div>
  );
}
