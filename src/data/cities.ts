import type { City } from "@/types/domain";

export const INITIAL_CITIES: City[] = [
  {
    id: "city_varanasi",
    slug: "varanasi",
    name: "Varanasi",
    name_hi: "वाराणसी",
    state: "Uttar Pradesh",
    country: "India",
    tagline: "Sacred ghats, silk alleys, and living river rituals",
    tagline_hi: "पवित्र घाट, बनारसी गलियाँ और जीवंत गंगा परंपरा",
    description:
      "One of the world's oldest continuously inhabited cities, stretching along the western crescent of the Ganga. Curated walks cover the historic riverfront ghats, temple precincts, silk bazaars, and Buddhist Sarnath.",
    description_hi:
      "गंगा के पश्चिमी अर्धचंद्र तट पर बसा विश्व के प्राचीनतम जीवंत नगरों में से एक। इसमें प्रमुख घाट, मंदिर, ऐतिहासिक बाज़ार और सारनाथ शामिल हैं।",
    languages: ["en", "hi", "es", "fr", "de", "ja"],
    is_live: true,
    center: { lat: 25.3068, lng: 83.0103 },
    map_bounds: { minLat: 25.265, maxLat: 25.39, minLng: 82.97, maxLng: 83.04 },
    hero_gradient: "bg-[#6B1E2E]",
    accent_hex: "#6B1E2E",
    offline_pack_mb: 34,
  },
  {
    id: "city_agra",
    slug: "agra",
    name: "Agra",
    name_hi: "आगरा",
    state: "Uttar Pradesh",
    country: "India",
    tagline: "Mughal marble geometry, riverfront gardens, and red sandstone forts",
    tagline_hi: "मुग़ल संगमरमर कला, यमुना किनारे बाग़ और लाल बलुआ पत्थर के दुर्ग",
    description:
      "Capital of the Mughal Empire during its golden architectural century. Explore three UNESCO World Heritage Sites alongside lesser-visited tombs, river gardens, and old craft bazaars.",
    description_hi:
      "मुग़ल वास्तुकला के स्वर्ण युग की राजधानी। तीन यूनेस्को विश्व धरोहर स्थलों के साथ शांत मकबरे, यमुना उद्यान और पारंपरिक बाज़ार घूमिए।",
    languages: ["en", "hi", "es", "fr", "de", "ja"],
    is_live: true,
    center: { lat: 27.1751, lng: 78.0421 },
    map_bounds: { minLat: 27.08, maxLat: 27.22, minLng: 77.65, maxLng: 78.08 },
    hero_gradient: "bg-[#1F4E4A]",
    accent_hex: "#1F4E4A",
    offline_pack_mb: 38,
  },
  {
    id: "city_jaipur",
    slug: "jaipur",
    name: "Jaipur",
    name_hi: "जयपुर",
    state: "Rajasthan",
    country: "India",
    tagline: "The planned Pink City of observatories, hill forts, and stepwells",
    tagline_hi: "वेधशालाओं, पहाड़ी क़िलों और बावड़ियों का नियोजित गुलाबी नगर",
    description:
      "Founded in 1727 by Maharaja Sawai Jai Singh II on principles of Vastu grid planning and inscribed as a UNESCO World Heritage City in 2019. Discover palaces, hilltop forts, markets, and astronomical instruments.",
    description_hi:
      "1727 में महाराजा सवाई जय सिंह द्वितीय द्वारा बसाया गया और 2019 में यूनेस्को विश्व धरोहर नगर घोषित। महल, क़िले, जंतर मंतर और ऐतिहासिक बाज़ारों की कहानियाँ सुनें।",
    languages: ["en", "hi", "es", "fr", "de", "ja"],
    is_live: true,
    center: { lat: 26.9239, lng: 75.8267 },
    map_bounds: { minLat: 26.86, maxLat: 27.01, minLng: 75.78, maxLng: 75.88 },
    hero_gradient: "bg-[#541926]",
    accent_hex: "#6B1E2E",
    offline_pack_mb: 36,
  },
];
