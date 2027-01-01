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
    "Darshan replaces noisy crowds, generic chatbots, and guesswork with calm, editor-verified audio storytelling grounded in authoritative heritage records — built to serve curious travelers, pilgrims, and local cultural partners.",
  home_usps: [
    {
      id: "usp_1",
      title: "Verified Historical Grounding",
      description:
        "Every narration and Q&A answer cites curated fact sheets reviewed by our editorial desk rather than unverified guesses.",
    },
    {
      id: "usp_2",
      title: "Hands-Free Voice Experience",
      description:
        "Listen naturally with earphones using GPS proximity triggers and calm push-to-talk controls designed for sunlit streets.",
    },
    {
      id: "usp_3",
      title: "Built for Real Travelers",
      description:
        "Bridge language gaps across six languages and decode local menus or heritage signboards in seconds.",
    },
  ],
  about_hero_title: "About Darshan",
  about_hero_subtitle:
    "We build calm, trustworthy voice-first experiences that make India's living heritage effortless to understand.",
  about_banner_url: "",
  about_video_url: "",
  about_background:
    "Darshan began in the narrow lanes of Varanasi with a simple observation: travelers and pilgrims carry powerful phones, yet still struggle to find accurate stories, understand monument etiquette, or read everyday signboards. We brought together heritage researchers, voice engineers, and product designers to create a respectful audio companion that stays out of your way while enriching every step.",
  about_mission:
    "To deliver accurate, source-cited, voice-first cultural guidance that respects sacred spaces, supports multilingual travelers, and empowers local heritage ecosystems.",
  about_vision:
    "To become India's most trusted digital heritage companion — connecting every historic city, monument, and local community through verified storytelling.",
  about_team: [
    {
      id: "tm_1",
      name: "Aarav Kulkarni",
      role: "Founder & Product Lead",
      bio: "Leads product vision, traveler research, and heritage city partnerships across northern India.",
    },
    {
      id: "tm_2",
      name: "Priya Sharma",
      role: "Head of Editorial & Research",
      bio: "Oversees historical fact-checking, ASI source citations, and bilingual narration reviews.",
    },
    {
      id: "tm_3",
      name: "Rohan Verma",
      role: "Engineering Lead",
      bio: "Architects low-latency voice pipelines, geolocation matching, and our dynamic CMS platform.",
    },
  ],
  about_milestones: [
    {
      id: "ms_1",
      year: "2025",
      title: "Concept & Field Research",
      description:
        "Walked ghats and forts across Varanasi and Jaipur interviewing solo travelers, guides, and elders.",
    },
    {
      id: "ms_2",
      year: "2026 Q2",
      title: "First 60 Verified Landmarks",
      description:
        "Published curated bilingual audio scripts and fact sheets spanning Varanasi, Agra, and Jaipur.",
    },
    {
      id: "ms_3",
      year: "2026 Q4",
      title: "Live Translation & Menu Scanner",
      description:
        "Launched 6-language voice translation and camera OCR menu reading with prompt-injection safeguards.",
    },
    {
      id: "ms_4",
      year: "2027",
      title: "Dynamic CMS & Partner Expansion",
      description:
        "Opened our full editorial console for heritage cities, tourism boards, and cultural institutions.",
    },
  ],
  about_achievements: [
    { id: "ach_1", value: "3", label: "Pilot Heritage Cities" },
    { id: "ach_2", value: "60+", label: "Verified Landmarks" },
    { id: "ach_3", value: "6", label: "Supported Languages" },
    { id: "ach_4", value: "100%", label: "Source-Cited Q&A" },
  ],
  services_hero_title: "Services & Products",
  services_hero_subtitle:
    "Explore the voice tools, bilingual heritage packs, and institutional solutions powering Darshan.",
  blog_hero_title: "Blog & Insights",
  blog_hero_subtitle:
    "Stories from the field, product announcements, cultural research notes, and heritage travel guides.",
  careers_hero_title: "Careers at Darshan",
  careers_hero_subtitle:
    "Join researchers, engineers, and storytellers building India's calmest travel companion.",
  careers_perks: [
    "Flexible hybrid & remote work options",
    "Annual heritage city fieldwork stipend",
    "Direct ownership from research to live launch",
    "Learning budget for languages, history, and engineering",
  ],
  partners_hero_title: "Clients & Partners",
  partners_hero_subtitle:
    "Collaborating with tourism boards, museums, boutique stays, and cultural preservation groups.",
  testimonials_hero_title: "Testimonials & Reviews",
  testimonials_hero_subtitle:
    "Hear from travelers, families, and cultural partners who explore India with Darshan.",
  faqs_hero_title: "Frequently Asked Questions",
  faqs_hero_subtitle:
    "Clear answers about our voice guide, accuracy standards, privacy, language support, and partnerships.",
  contact_hero_title: "Contact Us",
  contact_hero_subtitle:
    "Questions about city coverage, partnerships, press, or traveler support? Our team is happy to help.",
  contact_email: "support@darshanindia.app",
  contact_phone: "+91 542 240 0192",
  contact_address: "2nd Floor, Heritage Innovation Hub, Dashashwamedh Road, Varanasi, Uttar Pradesh 221001, India",
  contact_hours: "Mon – Sat · 9:30 AM – 6:30 PM IST",
  contact_map_url: "https://www.google.com/maps/search/?api=1&query=Dashashwamedh+Ghat+Varanasi",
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
      body: "Curated scripts, brand identity, software, and published editorial articles belong to Darshan or its credited partners. You may link to public pages for non-commercial reference.",
    },
    {
      id: "term_4",
      heading: "Limitation of Liability & Updates",
      body: "While our editorial desk works diligently to verify facts from authoritative sources, Darshan is provided 'as is' without warranties of uninterrupted availability. We may update these terms as new cities and features launch.",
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
      "A calm audio guide that detects nearby ghats, forts, palaces, and temples and answers spoken follow-ups using verified editorial fact sheets.",
    features: [
      "English & Hindi bilingual narrations",
      "Hands-free proximity triggers",
      "Source citations attached to answers",
      "Adjustable playback speed & text fallback",
    ],
    price_label: "Free right now",
    badge: "Flagship",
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
      "Speak naturally with local shopkeepers, drivers, and guides across English, Hindi, Spanish, French, German, and Japanese — with instant voice playback.",
    features: [
      "Automatic source language detection",
      "Side-by-side conversation mode",
      "Clear audio pronunciation",
      "Low-bandwidth friendly design",
    ],
    price_label: "Included free",
    badge: "Popular",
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
    subtitle: "Instant OCR translation for menus and heritage plaques",
    description:
      "Snap or upload a photo of a local menu or directional board to read every line in your preferred language while keeping prices and dish names clear.",
    features: [
      "Rear camera capture & gallery upload",
      "Line-by-line editable OCR text",
      "Prompt-injection line filtering",
      "Audio readout for accessibility",
    ],
    price_label: "Included free",
    cta_label: "Open Scanner",
    cta_href: "/app/scan",
    sort_order: 3,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "srv_city_partnerships",
    slug: "heritage-city-cms-partnerships",
    kind: "solution",
    title: "Tourism & Museum Audio Partnerships",
    subtitle: "Custom verified audio packs powered by our dynamic CMS",
    description:
      "Partner with Darshan to launch official, source-checked audio tours for municipalities, museums, boutique hotels, and university campuses without mobile app downloads.",
    features: [
      "Dedicated editorial workflow (Draft → Reviewed → Published)",
      "Interactive map pin & geofence editor",
      "Live visitor analytics & wrong-fact triage",
      "Role-based access for staff editors",
    ],
    price_label: "Custom quote",
    badge: "For Partners",
    cta_label: "Contact Partnerships",
    cta_href: "/contact",
    sort_order: 4,
    is_published: true,
    updated_at: SEED_DATE,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: "post_verified_audio",
    slug: "why-verified-citations-matter-for-heritage-guides",
    title: "Why Verified Citations Matter for Heritage Audio Guides",
    excerpt:
      "Generic AI chatbots routinely invent temple dates and etiquette rules. Here is how our editorial fact-sheet pipeline keeps every story grounded.",
    body: "When a traveler stands at Dashashwamedh Ghat or inside Agra Fort, an inaccurate historical date or outdated camera rule breaks trust immediately.\n\nUnlike open-ended chatbots that improvise from unverified web snippets, Darshan pairs every landmark with an editor-reviewed fact sheet, concise audio script, and explicit source citation. When a visitor asks a follow-up question, our concierge grounds its answer inside those curated notes — and clearly says when it is unsure.\n\nWe also built a one-tap reporting workflow inside both Guide and Account so travelers can flag updated timings or corrections directly to our editorial queue.",
    category: "Heritage Research",
    author_name: "Priya Sharma",
    author_role: "Head of Editorial & Research",
    tags: ["accuracy", "editorial", "audio-guide"],
    reading_minutes: 3,
    is_featured: true,
    is_published: true,
    published_at: "2026-12-18T10:00:00.000Z",
    updated_at: SEED_DATE,
  },
  {
    id: "post_varanasi_walking",
    slug: "calm-morning-walk-across-varanasi-ghats",
    title: "Designing a Calm Morning Walk Across the Ghats of Varanasi",
    excerpt:
      "From Assi Ghat at dawn to Manikarnika, we tested audio pacing, earphone etiquette, and street noise fallbacks in real crowds.",
    body: "Varanasi is wonderfully alive — temple bells, boatmen calling from the water, and narrow sandstone lanes make reading a bright phone screen tiring.\n\nDuring our field trials, we tuned three details that make Darshan feel noticeably calmer:\n1. Concise 25–40 second narration bursts instead of five-minute lectures.\n2. High-contrast light ivory cards that remain legible under midday Indian sun.\n3. A quiet text-question fallback whenever bell ceremonies or traffic drown out microphones.\n\nPut in earphones, select Varanasi in Explore, and take the riverfront at your own pace.",
    category: "Product Insights",
    author_name: "Aarav Kulkarni",
    author_role: "Founder & Product Lead",
    tags: ["varanasi", "ux", "travel"],
    reading_minutes: 3,
    is_featured: false,
    is_published: true,
    published_at: "2026-12-10T09:00:00.000Z",
    updated_at: SEED_DATE,
  },
  {
    id: "post_cms_announcement",
    slug: "launching-dynamic-cms-and-partner-console",
    title: "Introducing Darshan's Dynamic CMS for Heritage Cities & Partners",
    excerpt:
      "Our editorial and admin teams can now publish pages, articles, job openings, partner showcases, and landmark updates live without developer deployments.",
    body: "Scaling verified travel guides across dozens of cities requires empowering historians, local curators, and operations teams directly.\n\nWith our newly integrated Content Management System, authorized staff can update site copy, launch new cities with an interactive map pin picker, publish research insights, post internships and full-time roles, triage enquiries and wrong-fact reports, and manage client partnerships right from the Operations Console.\n\nEvery change validates safely on the server and goes live immediately.",
    category: "Company News",
    author_name: "Rohan Verma",
    author_role: "Engineering Lead",
    tags: ["announcement", "cms", "platform"],
    reading_minutes: 2,
    is_featured: false,
    is_published: true,
    published_at: "2026-12-28T08:30:00.000Z",
    updated_at: SEED_DATE,
  },
];

export const DEFAULT_CAREERS: CareerOpening[] = [
  {
    id: "job_heritage_editor",
    title: "Heritage Content Researcher & Editor (EN / HI)",
    department: "Editorial",
    location: "Varanasi / Hybrid",
    work_mode: "hybrid",
    employment_type: "full-time",
    compensation: "Competitive + fieldwork stipend",
    summary:
      "Research, fact-check, and craft crisp bilingual audio scripts and etiquette notes for historic landmarks across India.",
    responsibilities: [
      "Compile source-cited fact sheets from ASI archives, gazetteers, and verified academic texts.",
      "Write warm, natural 30-second spoken narrations in English and Hindi.",
      "Review traveler-flagged accuracy reports and update published entries promptly.",
    ],
    requirements: [
      "Strong research and writing fluency in both English and Hindi.",
      "Degree or demonstrated portfolio in history, archaeology, journalism, or heritage tourism.",
      "Attention to cultural sensitivity and factual citation.",
    ],
    is_published: true,
    created_at: SEED_DATE,
    updated_at: SEED_DATE,
  },
  {
    id: "job_fullstack_intern",
    title: "Full-Stack Web Engineering Intern",
    department: "Engineering",
    location: "Remote (India)",
    work_mode: "remote",
    employment_type: "internship",
    compensation: "Paid monthly stipend",
    summary:
      "Help refine our Next.js App Router PWA, Express API, MongoDB geospatial queries, and real-time voice workflows.",
    responsibilities: [
      "Build accessible, mobile-first React/TypeScript components following our heritage design system.",
      "Write Zod-validated REST endpoints and automated unit/integration tests.",
      "Profile performance and optimize audio/OCR responsiveness on mid-range Android devices.",
    ],
    requirements: [
      "Comfort with TypeScript, React/Next.js, and REST APIs.",
      "Familiarity with MongoDB or relational data modeling.",
      "Clear written communication and curiosity for product quality.",
    ],
    is_published: true,
    created_at: SEED_DATE,
    updated_at: SEED_DATE,
  },
  {
    id: "job_partnerships",
    title: "City Partnerships Associate",
    department: "Growth & Operations",
    location: "Jaipur / Agra",
    work_mode: "onsite",
    employment_type: "full-time",
    compensation: "Fixed + travel allowance",
    summary:
      "Build relationships with boutique hotels, licensed guides, museums, and cultural venues to expand Darshan's footprint.",
    responsibilities: [
      "Onboard hospitality partners and conduct traveler feedback sessions.",
      "Coordinate pilot rollouts and multilingual signage placements.",
      "Track partner engagement and report insights to the product team.",
    ],
    requirements: [
      "Experience in hospitality, tourism, B2B partnerships, or community operations.",
      "Fluent English and Hindi; additional regional or foreign language is a plus.",
      "Comfortable working in the field across heritage precincts.",
    ],
    is_published: true,
    created_at: SEED_DATE,
    updated_at: SEED_DATE,
  },
];

export const DEFAULT_PARTNERS: PartnerItem[] = [
  {
    id: "prt_kashi_heritage",
    name: "Kashi Heritage Walks",
    kind: "partner",
    category: "Guided Experiences",
    description:
      "Collaborating on field-verified riverfront stories, evening aarti etiquette tips, and local historian reviews in Varanasi.",
    is_featured: true,
    sort_order: 1,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "prt_amer_stays",
    name: "Amer Courtyard Stays",
    kind: "client",
    category: "Hospitality",
    description:
      "Offering guests seamless QR access to Jaipur audio walks and live menu translation during check-in.",
    is_featured: true,
    sort_order: 2,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "prt_yamuna_archive",
    name: "Braj & Yamuna Archive Forum",
    kind: "alliance",
    category: "Cultural Research",
    description:
      "Knowledge alliance supporting accurate historical citations and monument conservation notices across Agra and Mathura.",
    is_featured: true,
    sort_order: 3,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "prt_deccan_voices",
    name: "Deccan Audio Collective",
    kind: "partner",
    category: "Voice & Localization",
    description:
      "Pronunciation QA and natural multilingual voice phrasing for Indian place names and culinary terms.",
    is_featured: false,
    sort_order: 4,
    is_published: true,
    updated_at: SEED_DATE,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "tst_1",
    author_name: "Meera Nair",
    author_role: "Solo Traveler",
    company: "Bengaluru",
    city: "Varanasi",
    rating: 5,
    story_title: "Finally enjoyed the ghats without staring at a screen",
    quote:
      "The 30-second audio stories around Dashashwamedh Ghat felt calm and respectful, and every timing question I asked cited its source clearly.",
    is_featured: true,
    sort_order: 1,
    is_published: true,
    created_at: SEED_DATE,
  },
  {
    id: "tst_2",
    author_name: "Thomas Weber",
    author_role: "Architect & Visitor",
    company: "Munich",
    city: "Jaipur",
    rating: 5,
    story_title: "Saved us at street-food shops and auto stands",
    quote:
      "Using the live translator and scanning Hindi menus made our Jaipur trip effortless. The typography is super readable even in bright afternoon sunlight.",
    is_featured: true,
    sort_order: 2,
    is_published: true,
    created_at: SEED_DATE,
  },
  {
    id: "tst_3",
    author_name: "Ananya Deshmukh",
    author_role: "Operations Manager",
    company: "Amer Courtyard Stays",
    city: "Jaipur",
    rating: 5,
    story_title: "Guests love having a reliable local companion",
    quote:
      "Our guests ask far fewer repetitive directions questions and genuinely appreciate having etiquette tips and verified history ready on their phones.",
    is_featured: true,
    sort_order: 3,
    is_published: true,
    created_at: SEED_DATE,
  },
  {
    id: "tst_4",
    author_name: "Siddharth Rao",
    author_role: "Family Traveler",
    company: "Hyderabad",
    city: "Agra",
    rating: 4,
    story_title: "Concise, accurate, and easy for my parents to use",
    quote:
      "Switching between English and Hindi took one tap, and the clean interface meant my parents could play stories on their own without getting lost in menus.",
    is_featured: false,
    sort_order: 4,
    is_published: true,
    created_at: SEED_DATE,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq_diff",
    question: "How is Darshan different from maps or generic chatbots?",
    answer:
      "Darshan combines proximity-triggered audio stories, source-cited Q&A grounded in editor-reviewed fact sheets, 6-language live translation, and menu/signboard scanning in one calm voice-first flow.",
    category: "Product",
    sort_order: 1,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_cost",
    question: "Is there a monthly or yearly subscription?",
    answer:
      "No. Darshan is currently free to explore with no subscription required. Whenever optional trip passes are active, they are one-time passes with no auto-renewal.",
    category: "Pricing",
    sort_order: 2,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_account",
    question: "Do I need an account to listen or use the tools?",
    answer:
      "You can browse public pages, cities, articles, FAQs, and company info freely. Signing in with email/password or Google unlocks audio playback, Guide, Translate, Scan, and synced settings.",
    category: "Account",
    sort_order: 3,
    is_published: true,
    updated_at: SEED_DATE,
  },
  {
    id: "faq_languages",
    question: "Which languages are supported?",
    answer:
      "Full interface and curated audio narrations are available in English and Hindi. Live voice/text translation and photo menu scanning support English, Hindi, Spanish, French, German, and Japanese.",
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
  {
    id: "faq_partners",
    question: "Can a hotel, museum, or tourism board partner with Darshan?",
    answer:
      "Yes. Reach out through our Contact Us page to discuss custom city packs, verified audio tours, and partner CMS access.",
    category: "Partnerships",
    sort_order: 6,
    is_published: true,
    updated_at: SEED_DATE,
  },
];
