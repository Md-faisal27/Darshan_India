import type { InterestTag, Landmark, NearbyLandmark } from "../types/domain.ts";

const EARTH_RADIUS_M = 6371000;

export function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance in meters between two WGS84 coordinates.
 */
export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_M * c);
}

export function isValidCoordinates(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function findNearbyLandmarks(
  landmarks: Landmark[],
  lat: number,
  lng: number,
  options?: {
    radiusOverrideM?: number;
    maxSearchDistanceM?: number;
    interests?: InterestTag[];
    includeUnpublished?: boolean;
    limit?: number;
  }
): NearbyLandmark[] {
  const maxDist = options?.maxSearchDistanceM ?? 15000;
  const interests = options?.interests ?? [];
  const limit = options?.limit ?? 15;

  const candidates: NearbyLandmark[] = [];

  for (const lm of landmarks) {
    if (!options?.includeUnpublished && lm.status !== "published") continue;
    const distance = haversineDistanceMeters(lat, lng, lm.lat, lm.lng);
    const effectiveRadius = options?.radiusOverrideM ?? lm.radius_m;
    const withinRadius = distance <= effectiveRadius;
    if (distance <= maxDist || withinRadius) {
      const interestOverlap =
        interests.length > 0
          ? lm.tags.filter((tag) => interests.includes(tag)).length
          : 0;
      // Lower score is better; matching interests reduce effective ranking distance by 25m each (outside radius tie-break)
      const score = (withinRadius ? 0 : 1000) + distance - interestOverlap * 25;
      candidates.push({
        ...lm,
        distance_m: distance,
        within_radius: withinRadius,
        score,
      });
    }
  }

  return candidates.sort((a, b) => a.score - b.score).slice(0, limit);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(1, Math.round(meters))} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
