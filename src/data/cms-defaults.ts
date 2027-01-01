import type {
  BlogPost,
  CareerOpening,
  FaqItem,
  PartnerItem,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from "@/types/cms";

const SEED_DATE = "2026-12-01T00:00:00.000Z";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  key: "default",
  company_name: "Darshan",
  tagline: "Voice-First Heritage Travel Concierge",
  home_hero_title: "Walk India's heritage with a calm voice guide in your ear.",
  home_hero_subtitle:
    "Human-verified stories, source-cited answers, 6-language live translation, and instant signboard & menu scanning across Varanasi, Agra, and Jaipur.",
  home_hero_banner_url: "",
  home_hero_video_url: "",
  home_cta_primary_label: "Explore",
  home_cta_secondary_label: "Play 20s demo",
  home_vision_title: "Preserving cultural context through trustworthy voice technology",
  home_vision_body:
    "Darshan pairs curated heritage storytelling, source-cited Q&A, live 6-language translation, and signboard/menu scanning in one calm, voice-first experience.",
  home_usps: [
    {
      id: "usp_1",
      title: "Verified Historical Grounding",
      description:
        "Narrations and Q&A answers cite curated fact sheets managed directly in the editorial console.",
    },
    {
      id: "usp_2",
      title: "Hands-Free Voice Experience",
      description:
        "Listen naturally with earphones using GPS proximity triggers and calm push-to-talk controls.",
    },
    {
      id: "usp_3",
      title: "Built for Real Travelers",
      description:
        "Translate across six languages and read local menus or heritage signboards in seconds.",
    },
  ],
  about_hero_title: "About Darshan",
  about_hero_subtitle:
    "Calm, trustworthy voice-first guidance for India's heritage cities.",
  about_banner_url: "",
  about_video_url: "",
  about_background:
    "Darshan brings together curated audio stories, source-cited Q&A, 6-language live translation, and photo signboard/menu scanning for travelers exploring heritage cities.",
  about_mission:
    "To make cultural context accessible through calm, accurate, voice-first guidance.",
  about_vision:
    "To connect historic cities and curious travelers through verified storytelling.",
  about_team: [],
  about_milestones: [],
  about_achievements: [
    { id: "ach_1", value: "3", label: "Heritage Cities" },
    { id: "ach_2", value: "60", label: "Curated Landmarks" },
    { id: "ach_3", value: "6", label: "Supported Languages" },
  ],
  services_hero_title: "Services & Products",
  services_hero_subtitle:
    "Explore the voice tools and features currently available inside Darshan.",
  blog_hero_title: "Blog & Insights",
  blog_hero_subtitle:
    "Articles, updates, and announcements published by the Darshan team.",
  careers_hero_title: "Careers at Darshan",
  careers_hero_subtitle:
    "Open positions and internships will be listed here when available.",
  careers_perks: [],
  partners_hero_title: "Clients & Partners",
  partners_hero_subtitle:
    "Organizations collaborating with Darshan will appear here.",
  testimonials_hero_title: "",
  testimonials_hero_subtitle: "",
  faqs_hero_title: "Frequently Asked Questions",
  faqs_hero_subtitle:
    "Clear answers about our voice guide, language support, accounts, and privacy.",
  contact_hero_title: "Contact Us",
  contact_hero_subtitle:
    "Have a question or enquiry? Send us a message using the form below.",
  contact_email: "",
  contact_phone: "",
  contact_address: "",
  contact_hours: "",
  contact_map_url: "",
  social_links: {
    website: "https://darshanindia-m38t.vercel.app",
    linkedin: "",
    twitter: "",
    instagram: "",
  },
  legal_effective_date: "January 1, 2027",
  privacy_sections: [
    {
      id: "priv_1",
      heading: "Information We Collect",
      body: "When you sign in, we store your display name, email address, authentication provider, and app preferences (such as language and speech rate). When you submit a contact enquiry or job application, we store only the details you provide to respond to your request.",
    },
    {
      id: "priv_2",
      heading: "Voice Audio & Location Data",
      body: "Raw microphone recordings are not permanently stored by default. Location coordinates are used solely during active exploration to match you with nearby landmarks and are never sold to third-party advertisers.",
    },
    {
      id: "priv_3",
      heading: "Analytics & Cookies",
      body: "We use privacy-friendly session cookies to keep you signed in and aggregate daily page-view counters without cross-site advertising trackers.",
    },
    {
      id: "priv_4",
      heading: "Your Data Rights",
      body: "You may export your activity data or permanently delete your account from the Account settings page at any time, in line with applicable Indian data protection principles (DPDP).",
    },
  ],
  terms_sections: [
    {
      id: "term_1",
      heading: "Use of Services",
      body: "Darshan provides digital heritage narration, grounded Q&A, language translation, and signboard/menu reading for informational and cultural guidance. Visiting hours, entry fees, and local temple rules may change, so always follow on-site signage.",
    },
    {
      id: "term_2",
      heading: "Account Responsibilities",
      body: "You are responsible for maintaining the confidentiality of your account credentials and ensuring that any content submitted through forms, feedback, or reports is accurate and respectful.",
    },
    {
      id: "term_3",
      heading: "Intellectual Property",
      body: "Curated scripts, brand identity, software, and published editorial articles belong to Darshan or its credited sources. You may link to public pages for non-commercial reference.",
    },
    {
      id: "term_4",
      heading: "Limitation of Liability & Updates",
      body: "While we work diligently to keep facts accurate, Darshan is provided 'as is' without warranties of uninterrupted availability. We may update these terms as new cities and features launch.",
    },
  ],
  updated_at: SEED_DATE,
  updated_by: "System",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "srv_voice_guide",
    slug: "voice-heritage-guide",
    kind: "product",
    title: "Voice Heritage Guide",
    subtitle: "GPS-triggered audio storytelling with cited Q&A",
    description:
      "Detects nearby ghats, forts, palaces, and temples and answers spoken follow-ups using curated fact sheets.",
    features: [
      "English & Hindi bilingual narrations",
      "Hands-free proximity triggers",
      "Source citations attached to answers",
      "Adjustable playback speed & text fallback",
    ],
    price_label: "Free right now",
    badge: "Live",
    cta_label: "Open Guide",
    cta_href: "/app/guide",
    sort_order: 1,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "srv_live_translate",
    slug: "live-6-language-translator",
    kind: "product",
    title: "Live 6-Language Translator",
    subtitle: "Two-way speech and text translation on the move",
    description:
      "Speak or type across English, Hindi, Spanish, French, German, and Japanese with voice playback.",
    features: [
      "Automatic source language detection",
      "Side-by-side conversation mode",
      "Voice pronunciation playback",
    ],
    price_label: "Free right now",
    badge: "Live",
    cta_label: "Try Translate",
    cta_href: "/app/translate",
    sort_order: 2,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "srv_menu_scan",
    slug: "camera-menu-and-sign-scanner",
    kind: "product",
    title: "Menu & Signboard Scanner",
    subtitle: "OCR translation for menus and heritage plaques",
    description:
      "Capture or upload a photo of a menu or signboard to extract and translate text into your preferred language.",
    features: [
      "Camera capture & gallery upload",
      "Editable extracted OCR text",
      "Audio readout support",
    ],
    price_label: "Free right now",
    badge: "Live",
    cta_label: "Open Scanner",
    cta_href: "/app/scan",
    sort_order: 3,
    is_published: true,
    updated_at: SEED_DATE,
  },
];

// Intentionally empty — add real entries via Admin Console → Website CMS
export const DEFAULT_BLOG_POSTS: BlogPost[] = [];
export const DEFAULT_CAREERS: CareerOpening[] = [];
export const DEFAULT_PARTNERS: PartnerItem[] = [];
export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq_diff",
    question: "How is Darshan different from maps or generic chatbots?",
    answer:
      "Darshan combines proximity-triggered audio stories, source-cited Q&A grounded in curated fact sheets, 6-language live translation, and menu/signboard scanning in one calm voice-first flow.",
    category: "Product",
    sort_order: 1,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_cost",
    question: "Is there a monthly or yearly subscription?",
    answer:
      "No. Darshan is currently free to explore with no subscription required.",
    category: "Pricing",
    sort_order: 2,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_account",
    question: "Do I need an account to listen or use the tools?",
    answer:
      "You can browse public pages freely. Signing in with email/password or Google unlocks audio playback, Guide, Translate, Scan, and synced settings.",
    category: "Account",
    sort_order: 3,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_languages",
    question: "Which languages are supported?",
    answer:
      "Interface and curated audio narrations are available in English and Hindi. Live voice/text translation and photo menu scanning support English, Hindi, Spanish, French, German, and Japanese.",
    category: "Product",
    sort_order: 4,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_privacy",
    question: "What happens to my voice recordings and GPS location?",
    answer:
      "Raw voice audio is not stored permanently by default. GPS location is used only during active sessions to find nearby landmarks, and you can delete your account anytime from Account settings.",
    category: "Privacy",
    sort_order: 5,
    is_published: true,
    updated_at: SEED_DATE,
  },
];
