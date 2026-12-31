import type { PassProduct } from "@/types/domain";

export const INITIAL_PASS_PRODUCTS: PassProduct[] = [
  {
    id: "prod_day",
    code: "DAY",
    name: "Day Pass",
    name_hi: "डे पास",
    description: "24 hours of unlimited audio stories, voice Q&A, live translation, and menu scans.",
    description_hi: "24 घंटे तक असीमित ऑडियो कहानियाँ, वॉयस सवाल-जवाब, लाइव अनुवाद और मेनू स्कैन।",
    price_inr: 149,
    duration_hours: 24,
    passes_included: 1,
    highlights: [
      "24 hours from first activation",
      "Unlimited proximity narrations in 3 cities",
      "Up to 150 grounded voice questions per day",
      "2-way conversation translation (6 languages)",
      "Camera menu & sign scanning with read-aloud",
    ],
    highlights_hi: [
      "पहली बार सक्रिय करने से 24 घंटे",
      "तीनों शहरों में असीमित ऑडियो कहानियाँ",
      "प्रतिदिन 150 तक प्रमाणित वॉयस सवाल",
      "6 भाषाओं में दो-तरफ़ा बातचीत अनुवाद",
      "कैमरे से मेनू और साइन स्कैन व ऑडियो",
    ],
  },
  {
    id: "prod_trip7",
    code: "TRIP7",
    name: "Trip Pack",
    name_hi: "ट्रिप पैक",
    description: "7 separate 24-hour day passes — activate only on the days you actually explore.",
    description_hi: "7 अलग 24-घंटे के डे पास — केवल उन्हीं दिनों में सक्रिय करें जब आप घूम रहे हों।",
    price_inr: 499,
    duration_hours: 24,
    passes_included: 7,
    highlights: [
      "7 flexible 24-hour passes (INR 71/day)",
      "Use across non-consecutive days in Varanasi, Agra & Jaipur",
      "All Day Pass features + priority offline city pack download",
      "Pause between travel days — unused passes never tick down",
      "Instant UPI & card receipt for trip expense tracking",
    ],
    highlights_hi: [
      "7 लचीले 24-घंटे के पास (₹71/दिन)",
      "वाराणसी, आगरा और जयपुर में अलग-अलग दिनों में उपयोग करें",
      "सभी डे पास सुविधाएँ + ऑफ़लाइन सिटी पैक",
      "यात्रा के बीच के दिनों में पास खर्च नहीं होता",
      "तुरंत UPI/कार्ड रसीद",
    ],
  },
];
