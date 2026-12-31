import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INITIAL_CITIES } from "@/data/cities";
import { INITIAL_LANDMARKS } from "@/data/landmarks";
import type { City, Landmark } from "@/types/domain";
import { CityDetailClient } from "./CityDetailClient";

export const dynamic = "force-dynamic";

const API_ORIGIN = (process.env.API_ORIGIN || "http://127.0.0.1:4000").replace(/\/+$/, "");

async function loadCityDetail(slug: string): Promise<{ city: City; landmarks: Landmark[] } | null> {
  try {
    const res = await fetch(`${API_ORIGIN}/api/v1/cities/${encodeURIComponent(slug)}?compact=1`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    });
    if (res.status === 404) return null;
    if (res.ok) {
      const data = (await res.json()) as { city: City; landmarks: Landmark[] };
      return data;
    }
  } catch {
    // Fallback to built-in seed data only if the API process is temporarily unreachable
  }

  const fallbackCity = INITIAL_CITIES.find((c) => c.slug === slug && c.is_live);
  if (!fallbackCity) return null;
  const fallbackLandmarks = INITIAL_LANDMARKS.filter(
    (l) => l.city_slug === slug && l.status === "published"
  );
  return { city: fallbackCity, landmarks: fallbackLandmarks };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadCityDetail(slug);
  if (!data) {
    return { title: "City not found — Darshan" };
  }
  return {
    title: `${data.city.name} — Darshan`,
    description: data.city.tagline,
  };
}

export default async function CityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadCityDetail(slug);
  if (!data) {
    notFound();
  }
  return <CityDetailClient initialCity={data.city} initialLandmarks={data.landmarks} />;
}
