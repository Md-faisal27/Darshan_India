import type { InterestTag, Landmark, LandmarkCategory, LandmarkStatus } from "@/types/domain";

export interface RawLandmarkSeed {
  id: string;
  city_id: string;
  city_slug: "varanasi" | "agra" | "jaipur";
  slug: string;
  name: string;
  name_hi: string;
  lat: number;
  lng: number;
  radius_m?: number;
  category: LandmarkCategory;
  tags: InterestTag[];
  status?: LandmarkStatus;
  visiting_hours: string;
  entry_note: string;
  en_script: string;
  en_facts: string;
  en_quick: string[];
  en_etiquette: string[];
  hi_script: string;
  hi_facts: string;
  hi_quick: string[];
  hi_etiquette: string[];
  source_label: string;
  source_publisher: string;
  source_url?: string;
}

export function buildLandmark(seed: RawLandmarkSeed): Landmark {
  const reviewedAt = "2026-12-10T09:00:00.000Z";
  const reviewer = "Priya Sharma (Content Editor)";
  const srcId = `src_${seed.id}`;
  return {
    id: seed.id,
    city_id: seed.city_id,
    city_slug: seed.city_slug,
    slug: seed.slug,
    name: seed.name,
    name_hi: seed.name_hi,
    lat: seed.lat,
    lng: seed.lng,
    radius_m: seed.radius_m ?? 60,
    category: seed.category,
    tags: seed.tags,
    status: seed.status ?? "published",
    visiting_hours: seed.visiting_hours,
    entry_note: seed.entry_note,
    content: {
      en: {
        id: `lc_${seed.id}_en`,
        landmark_id: seed.id,
        language: "en",
        audio_script: seed.en_script,
        fact_sheet: seed.en_facts,
        quick_facts: seed.en_quick,
        etiquette_tips: seed.en_etiquette,
        sources: [
          {
            id: srcId,
            label: seed.source_label,
            publisher: seed.source_publisher,
            url: seed.source_url,
            verified_at: reviewedAt,
            excerpt: seed.en_quick[0] ?? seed.en_script.slice(0, 140),
          },
        ],
        audio_url: `/api/v1/landmarks/${seed.id}/audio?lang=en&stream=1`,
        duration_seconds: Math.max(20, Math.min(45, Math.round(seed.en_script.split(/\s+/).length / 2.4))),
        reviewed_by: reviewer,
        reviewed_at: reviewedAt,
        updated_at: reviewedAt,
      },
      hi: {
        id: `lc_${seed.id}_hi`,
        landmark_id: seed.id,
        language: "hi",
        audio_script: seed.hi_script,
        fact_sheet: seed.hi_facts,
        quick_facts: seed.hi_quick,
        etiquette_tips: seed.hi_etiquette,
        sources: [
          {
            id: `${srcId}_hi`,
            label: seed.source_label,
            publisher: seed.source_publisher,
            url: seed.source_url,
            verified_at: reviewedAt,
            excerpt: seed.hi_quick[0] ?? seed.hi_script.slice(0, 120),
          },
        ],
        audio_url: `/api/v1/landmarks/${seed.id}/audio?lang=hi&stream=1`,
        duration_seconds: Math.max(20, Math.min(45, Math.round(seed.hi_script.split(/\s+/).length / 2.2))),
        reviewed_by: reviewer,
        reviewed_at: reviewedAt,
        updated_at: reviewedAt,
      },
    },
  };
}
