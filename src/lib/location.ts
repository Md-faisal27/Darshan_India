"use client";

import { INITIAL_CITIES } from "@/data/cities";
import { haversineDistanceMeters } from "@/lib/geo";

export interface GeoFix {
  lat: number;
  lng: number;
  accuracy_m: number;
  city_slug: string;
  closest_city_name: string;
  distance_to_city_m: number;
  timestamp: number;
}

export interface GeoFailure {
  code: "INSECURE_CONTEXT" | "UNSUPPORTED" | "PERMISSION_DENIED" | "POSITION_UNAVAILABLE" | "TIMEOUT";
  message: string;
}

export function resolveNearestCity(lat: number, lng: number): {
  city_slug: string;
  closest_city_name: string;
  distance_to_city_m: number;
} {
  let best = INITIAL_CITIES[0];
  let bestDist = Infinity;
  for (const city of INITIAL_CITIES) {
    const d = haversineDistanceMeters(lat, lng, city.center.lat, city.center.lng);
    if (d < bestDist) {
      bestDist = d;
      best = city;
    }
  }
  return {
    city_slug: best.slug,
    closest_city_name: best.name,
    distance_to_city_m: bestDist,
  };
}

function toGeoFix(pos: GeolocationPosition): GeoFix {
  const lat = pos.coords.latitude;
  const lng = pos.coords.longitude;
  const nearest = resolveNearestCity(lat, lng);
  return {
    lat,
    lng,
    accuracy_m: Math.round(pos.coords.accuracy || 0),
    ...nearest,
    timestamp: pos.timestamp || Date.now(),
  };
}

function mapGeolocationError(err: GeolocationPositionError): GeoFailure {
  if (err.code === err.PERMISSION_DENIED) {
    return {
      code: "PERMISSION_DENIED",
      message: "Location access was blocked. Allow location access and try again.",
    };
  }
  if (err.code === err.POSITION_UNAVAILABLE) {
    return {
      code: "POSITION_UNAVAILABLE",
      message: "Location unavailable right now. Please try again.",
    };
  }
  return {
    code: "TIMEOUT",
    message:
      "Location timed out. Move near a window or outdoors and tap GPS again.",
  };
}

function checkSupport(): GeoFailure | null {
  if (typeof window === "undefined") {
    return { code: "UNSUPPORTED", message: "GPS is unavailable." };
  }
  const host = window.location.hostname;
  const isLocalhost = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  if (!window.isSecureContext && !isLocalhost) {
    return {
      code: "INSECURE_CONTEXT",
      message: "GPS requires a secure connection.",
    };
  }
  if (!("geolocation" in navigator)) {
    return {
      code: "UNSUPPORTED",
      message: "Your browser doesn't support GPS location.",
    };
  }
  return null;
}

/**
 * Fetches current position with automatic high-accuracy -> Wi-Fi/standard fallback
 * so laptops and indoor devices don't fail unnecessarily.
 */
export function getLivePosition(): Promise<GeoFix> {
  return new Promise((resolve, reject) => {
    const unsupported = checkSupport();
    if (unsupported) {
      reject(unsupported);
      return;
    }

    const fallbackLowAccuracy = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(toGeoFix(pos)),
        (err) => reject(mapGeolocationError(err)),
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
      );
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(toGeoFix(pos)),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(mapGeolocationError(err));
        } else {
          // Retry with standard/Wi-Fi accuracy for indoor laptops & weak GPS
          fallbackLowAccuracy();
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });
}

/**
 * Continuously watches position updates as the user walks.
 * Returns a cleanup function that stops watching.
 */
export function watchLivePosition(
  onFix: (fix: GeoFix) => void,
  onError: (err: GeoFailure) => void
): () => void {
  const unsupported = checkSupport();
  if (unsupported) {
    onError(unsupported);
    return () => undefined;
  }

  let active = true;
  let watchId: number | null = null;
  let triedFallback = false;

  const startWatch = (highAccuracy: boolean) => {
    if (!active) return;
    watchId = navigator.geolocation.watchPosition(
      (pos) => onFix(toGeoFix(pos)),
      (err) => {
        if (!active) return;
        if (highAccuracy && !triedFallback && err.code !== err.PERMISSION_DENIED) {
          triedFallback = true;
          if (watchId !== null) navigator.geolocation.clearWatch(watchId);
          startWatch(false);
          return;
        }
        onError(mapGeolocationError(err));
      },
      {
        enableHighAccuracy: highAccuracy,
        timeout: highAccuracy ? 12000 : 20000,
        maximumAge: highAccuracy ? 10000 : 60000,
      }
    );
  };

  startWatch(true);

  return () => {
    active = false;
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  };
}
