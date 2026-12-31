import type { Landmark } from "@/types/domain";
import { VARANASI_LANDMARKS } from "./landmarks-varanasi.ts";
import { AGRA_LANDMARKS } from "./landmarks-agra.ts";
import { JAIPUR_LANDMARKS } from "./landmarks-jaipur.ts";

export const INITIAL_LANDMARKS: Landmark[] = [
  ...VARANASI_LANDMARKS,
  ...AGRA_LANDMARKS,
  ...JAIPUR_LANDMARKS,
];

export const DEMO_LOCATIONS = [
  {
    label: "Dashashwamedh Ghat, Varanasi",
    city_slug: "varanasi",
    lat: 25.3068,
    lng: 83.0103,
  },
  {
    label: "Kashi Vishwanath Corridor, Varanasi",
    city_slug: "varanasi",
    lat: 25.3109,
    lng: 83.0107,
  },
  {
    label: "Dhamek Stupa, Sarnath",
    city_slug: "varanasi",
    lat: 25.3811,
    lng: 83.0245,
  },
  {
    label: "Taj Mahal Main View, Agra",
    city_slug: "agra",
    lat: 27.1751,
    lng: 78.0421,
  },
  {
    label: "Agra Fort Amar Singh Gate, Agra",
    city_slug: "agra",
    lat: 27.1795,
    lng: 78.0211,
  },
  {
    label: "Hawa Mahal, Jaipur",
    city_slug: "jaipur",
    lat: 26.9239,
    lng: 75.8267,
  },
  {
    label: "Amber Fort, Jaipur",
    city_slug: "jaipur",
    lat: 26.9855,
    lng: 75.8513,
  },
];
