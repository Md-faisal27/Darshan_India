import type { Landmark } from "@/types/domain";
import { buildLandmark } from "./landmark-helper.ts";

export const AGRA_LANDMARKS: Landmark[] = [
  buildLandmark({
    id: "lm_agr_01",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "taj-mahal-main-view",
    name: "Taj Mahal (Main Mausoleum)",
    name_hi: "ताजमहल (मुख्य मक़बरा)",
    lat: 27.1751,
    lng: 78.0421,
    radius_m: 110,
    category: "monument",
    tags: ["architecture", "history"],
    visiting_hours: "Sat–Thu sunrise to sunset (closed Fridays for prayers)",
    entry_note: "Ticketed UNESCO site; separate add-on ticket for main mausoleum terrace",
    en_script:
      "You're facing the Taj Mahal, commissioned in 1631 by Mughal Emperor Shah Jahan in memory of his wife Mumtaz Mahal, who died during childbirth. Completed in its main form by 1648 — with outer courtyards finished in 1653 — it blends Persian, Islamic, and Indian architecture in white Makrana marble. Notice how the four minarets tilt subtly outward so they'd fall away from the tomb in an earthquake.",
    en_facts:
      "The Taj Mahal was commissioned in 1631 by Mughal Emperor Shah Jahan as a mausoleum for Mumtaz Mahal; the tomb was substantially completed in 1648 and the entire complex around 1653. Built from white Makrana marble inlaid with semi-precious stones (pietra dura / parchin kari) in a symmetrical charbagh garden along the Yamuna. Chief architect tradition credits Ustad Ahmad Lahori. Inscribed as a UNESCO World Heritage Site in 1983. The four corner minarets lean slightly outward for seismic safety. Closed to tourists on Fridays.",
    en_quick: [
      "Commissioned 1631 by Shah Jahan; completed 1648–1653",
      "UNESCO World Heritage Site (1983); white Makrana marble with pietra dura inlay",
      "Four corner minarets tilt slightly outward for earthquake protection",
    ],
    en_etiquette: [
      "Closed every Friday; arrive at sunrise for softer light and shorter lines",
      "Wear shoe covers inside the marble mausoleum; no tripods or drones",
    ],
    hi_script:
      "आप ताजमहल के सामने खड़े हैं, जिसे मुग़ल सम्राट शाहजहाँ ने 1631 में अपनी पत्नी मुमताज़ महल की स्मृति में बनवाना शुरू किया। मुख्य मक़बरा 1648 में और पूरा परिसर 1653 तक तैयार हुआ। सफ़ेद मकराना संगमरमर पर कीमती पत्थरों की पच्चीकारी और चारों मीनारों का हल्का बाहर की ओर झुकाव इसकी अद्भुत इंजीनियरिंग दर्शाते हैं।",
    hi_facts:
      "ताजमहल 1983 में यूनेस्को विश्व धरोहर स्थल घोषित हुआ। मकराना संगमरमर से निर्मित यह मक़बरा चारबाग़ उद्यान शैली में यमुना तट पर स्थित है। शुक्रवार को पर्यटकों के लिए बंद रहता है।",
    hi_quick: [
      "1631–1653 के बीच शाहजहाँ द्वारा निर्मित",
      "1983 में यूनेस्को विश्व धरोहर स्थल",
      "शुक्रवार को बंद रहता है",
    ],
    hi_etiquette: [
      "मुख्य मक़बरे में शू-कवर पहनें",
      "ट्राइपॉड और ड्रोन वर्जित हैं",
    ],
    source_label: "UNESCO World Heritage Centre — Taj Mahal (#252)",
    source_publisher: "UNESCO / ASI",
    source_url: "https://whc.unesco.org/en/list/252/",
  }),
  buildLandmark({
    id: "lm_agr_02",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "taj-mahal-east-gate",
    name: "Taj Mahal East Gate (Darwaza-i-Rauza Entry)",
    name_hi: "ताजमहल पूर्वी द्वार",
    lat: 27.1726,
    lng: 78.0468,
    radius_m: 75,
    category: "monument",
    tags: ["architecture", "history"],
    visiting_hours: "Sat–Thu opens ~30 min before sunrise",
    entry_note: "Shortest morning entry queue; electric shuttle from Shilpgram parking",
    en_script:
      "The East Gate is usually the quickest entrance at sunrise. Because vehicles aren't allowed within 500 meters to protect the marble from air pollution, free battery shuttles ferry visitors from Shilpgram parking. Inside the forecourt, pass through the Great Gate where calligraphy around the red sandstone arch cleverly grows larger toward the top so every letter looks equal from the ground.",
    en_facts:
      "Taj Mahal East Gate is the primary morning access gate closest to Shilpgram parking. Motorized vehicles are restricted within 500 m (Taj Trapezium Zone rules) to limit emissions affecting marble. The Great Gate (Darwaza-i-Rauza) uses optical scaling in its calligraphy designed by Amanat Khan.",
    en_quick: [
      "Typically the fastest gate at sunrise",
      "500 m vehicle-free buffer protects Makrana marble",
      "Great Gate calligraphy scales upward to look uniform from below",
    ],
    en_etiquette: [
      "Keep bags compact — snacks, power banks, and pens are sometimes checked",
    ],
    hi_script:
      "ताजमहल का पूर्वी द्वार सूर्योदय के समय सबसे तेज़ प्रवेश के लिए जाना जाता है। संगमरमर को प्रदूषण से बचाने के लिए 500 मीटर के दायरे में वाहन वर्जित हैं। मुख्य लाल बलुआ पत्थर के द्वार पर सुलेख के अक्षर ऊपर की ओर बड़े बनाए गए हैं ताकि नीचे से सब एक समान दिखें।",
    hi_facts:
      "ताज ट्रैपेज़ियम ज़ोन नियमों के तहत 500 मीटर क्षेत्र वाहन-मुक्त है। शिल्पग्राम से बैटरी शटल उपलब्ध है।",
    hi_quick: [
      "सूर्योदय पर सबसे सुगम प्रवेश द्वार",
      "500 मीटर वाहन-मुक्त क्षेत्र",
    ],
    hi_etiquette: [
      "सुरक्षा जाँच के लिए हल्का बैग साथ रखें",
    ],
    source_label: "ASI Taj Mahal Visitor & Conservation Info",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_03",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "agra-fort",
    name: "Agra Fort (Amar Singh Gate)",
    name_hi: "आगरा क़िला (अमर सिंह द्वार)",
    lat: 27.1795,
    lng: 78.0211,
    radius_m: 95,
    category: "fort",
    tags: ["history", "architecture"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Ticketed UNESCO site; Amar Singh Gate is the active tourist entrance",
    en_script:
      "Behind these 21-meter-high red sandstone walls lies Agra Fort, the main imperial residence of the Mughals before Shah Jahan moved the capital to Delhi. Emperor Akbar rebuilt the brick stronghold in red sandstone starting in 1565, and his grandson Shah Jahan later added serene white marble palaces inside. Look for the sharp zigzag ramp at Amar Singh Gate — built to stall charging war elephants.",
    en_facts:
      "Agra Fort is a UNESCO World Heritage Site (1983). Rebuilt in red sandstone by Emperor Akbar starting in 1565 (completed c. 1573) on the Yamuna's right bank, covering roughly 94 acres with 2.5 km perimeter walls about 21 m high. Inside are palaces added by Jahangir and Shah Jahan, including Jahangiri Mahal, Khas Mahal, Diwan-i-Aam, Diwan-i-Khas, and Musamman Burj. Visitors enter via Amar Singh (Lahore) Gate.",
    en_quick: [
      "UNESCO World Heritage Site (1983); perimeter walls ~2.5 km",
      "Rebuilt by Akbar in 1565; marble palaces added by Shah Jahan",
      "Zigzag entry ramp designed to slow invading elephants",
    ],
    en_etiquette: [
      "Parts of the fort belong to the Indian Army and are off-limits — follow marked paths",
    ],
    hi_script:
      "21 मीटर ऊँची लाल बलुआ पत्थर की दीवारों के भीतर आगरा क़िला मुग़लों की मुख्य शाही राजधानी था। 1565 में अकबर ने इसे लाल पत्थर से पुनर्निर्मित करवाया और बाद में शाहजहाँ ने भीतर सफ़ेद संगमरमर के महल जोड़े। अमर सिंह द्वार की टेढ़ी चढ़ाई युद्ध हाथियों को रोकने के लिए बनाई गई थी।",
    hi_facts:
      "1983 में यूनेस्को विश्व धरोहर घोषित आगरा क़िला लगभग 2.5 किमी परिधि वाला भव्य दुर्ग है, जहाँ जहाँगीरी महल, दीवान-ए-ख़ास और मुसम्मन बुर्ज स्थित हैं।",
    hi_quick: [
      "1983 में यूनेस्को विश्व धरोहर स्थल",
      "1565 में अकबर द्वारा लाल पत्थर से निर्माण",
    ],
    hi_etiquette: [
      "क़िले का कुछ हिस्सा सैन्य क्षेत्र है — केवल निर्धारित मार्ग पर चलें",
    ],
    source_label: "UNESCO World Heritage Centre — Agra Fort (#251)",
    source_publisher: "UNESCO / ASI",
    source_url: "https://whc.unesco.org/en/list/251/",
  }),
  buildLandmark({
    id: "lm_agr_04",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "musamman-burj",
    name: "Musamman Burj (Octagonal Tower)",
    name_hi: "मुसम्मन बुर्ज",
    lat: 27.1797,
    lng: 78.0235,
    radius_m: 60,
    category: "palace",
    tags: ["history", "architecture"],
    visiting_hours: "Daily during Agra Fort hours",
    entry_note: "Included with Agra Fort ticket",
    en_script:
      "This ornate octagonal marble tower overlooking the Yamuna is where Emperor Shah Jahan spent his final years under house arrest by his son Aurangzeb. From these breezy carved balconies, the aging emperor could gaze straight across the river bend toward the distant silhouette of the Taj Mahal.",
    en_facts:
      "Musamman Burj (also called Saman Burj) is an octagonal marble tower inside Agra Fort built by Shah Jahan (1631–1640) for Mumtaz Mahal. It is renowned for its delicate pietra dura floral work and direct line of sight to the Taj Mahal. Shah Jahan was imprisoned here by Aurangzeb from 1658 until his death in 1666.",
    en_quick: [
      "Octagonal marble pavilion built by Shah Jahan (1631–1640)",
      "Direct framed view of the Taj Mahal across the Yamuna",
      "Where Shah Jahan spent 1658–1666 under house arrest",
    ],
    en_etiquette: [
      "Morning fog in December–January can briefly obscure the distant Taj view",
    ],
    hi_script:
      "यमुना की ओर झांकता यह अष्टकोणीय संगमरमर का बुर्ज वही स्थान है जहाँ शाहजहाँ ने अपने पुत्र औरंगज़ेब की नज़रबंदी में अंतिम वर्ष बिताए। यहाँ के नक्काशीदार झरोखों से दूर ताजमहल साफ़ दिखाई देता है।",
    hi_facts:
      "शाहजहाँ द्वारा 1631–1640 में निर्मित मुसम्मन बुर्ज से ताजमहल का सीधा दृश्य मिलता है। वे 1658 से 1666 तक यहीं रहे।",
    hi_quick: [
      "अष्टकोणीय संगमरमर बुर्ज",
      "यहीं से ताजमहल का सीधा दृश्य",
    ],
    hi_etiquette: [
      "सर्दियों की सुबह कोहरा छँटने पर सबसे साफ़ दृश्य मिलता है",
    ],
    source_label: "ASI Agra Circle — Agra Fort",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_05",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "mehtab-bagh",
    name: "Mehtab Bagh (Moonlight Garden)",
    name_hi: "मेहताब बाग़ (चाँदनी उद्यान)",
    lat: 27.1797,
    lng: 78.0421,
    radius_m: 90,
    category: "garden",
    tags: ["architecture", "history"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Ticketed ASI garden across the Yamuna — best sunset spot",
    en_script:
      "Directly opposite the Taj Mahal across the Yamuna sits Mehtab Bagh — the 'Moonlight Garden.' Aligned symmetrically on the exact north-south axis of the tomb, it was planted in the Mughal era to frame the Taj from the north. Come an hour before sunset when the white marble turns amber and rose without the crowds.",
    en_facts:
      "Mehtab Bagh is a charbagh garden complex directly north of the Taj Mahal on the opposite bank of the Yamuna. Originally laid out under Emperor Babur's early riverfront garden program and later restored/expanded in Shah Jahan's era as a viewing garden. Perfectly aligned with the Taj Mahal's central axis; offers crowd-free sunset views.",
    en_quick: [
      "Symmetrically aligned opposite the Taj Mahal across the Yamuna",
      "Classical Mughal charbagh layout ('Moonlight Garden')",
      "Ideal sunset photography point with minimal crowds",
    ],
    en_etiquette: [
      "Bring drinking water; limited stalls inside the garden",
    ],
    hi_script:
      "यमुना के उस पार ताजमहल के ठीक सामने स्थित मेहताब बाग़ को 'चाँदनी उद्यान' कहते हैं। यह मुग़ल चारबाग़ ठीक ताजमहल की सीध में बनाया गया था। सूर्यास्त के समय बिना भीड़ के यहाँ से ताज का सुनहरा रूप देखने लायक होता है।",
    hi_facts:
      "मेहताब बाग़ ताजमहल की उत्तर-दक्षिण धुरी पर स्थित चारबाग़ उद्यान है, जो सूर्यास्त के शांत दृश्य के लिए प्रसिद्ध है।",
    hi_quick: [
      "ताजमहल की सटीक सीध में स्थित उद्यान",
      "सूर्यास्त के लिए सबसे शांत स्थान",
    ],
    hi_etiquette: [
      "पानी की बोतल साथ रखें",
    ],
    source_label: "ASI Mehtab Bagh Conservation Report",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_06",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "itimad-ud-daulah",
    name: "Tomb of I'timad-ud-Daulah (Baby Taj)",
    name_hi: "एतमाद-उद-दौला का मक़बरा (बेबी ताज)",
    lat: 27.1929,
    lng: 78.0309,
    radius_m: 75,
    category: "monument",
    tags: ["architecture", "history"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Ticketed ASI site; much quieter than the Taj",
    en_script:
      "Locals call this gem the 'Baby Taj,' yet it was actually built earlier — between 1622 and 1628. Commissioned by Empress Nur Jahan for her father Mirza Ghiyas Beg, it marks the pivotal shift in Mughal architecture from red sandstone to inlaid white marble. Look closely at the painted wine flasks, cypress trees, and geometric stone jali screens.",
    en_facts:
      "Commissioned by Empress Nur Jahan (wife of Jahangir) for her father Mirza Ghiyas Beg (titled I'timad-ud-Daulah), built between 1622 and 1628. It is the first Mughal tomb constructed entirely in white marble and serves as an architectural precursor to the Taj Mahal, pioneering extensive pietra dura (parchin kari) stone inlay.",
    en_quick: [
      "Built 1622–1628 by Empress Nur Jahan for her father",
      "First major Mughal mausoleum built wholly in white marble",
      "Architectural precursor to the Taj Mahal's inlay craft",
    ],
    en_etiquette: [
      "Slip off footwear or wear covers on the central marble platform",
    ],
    hi_script:
      "इसे लोग 'बेबी ताज' कहते हैं, लेकिन यह ताजमहल से पहले 1622–1628 के बीच बना था। महारानी नूरजहाँ ने इसे अपने पिता मिर्ज़ा ग़यास बेग के लिए बनवाया। यह पूरी तरह सफ़ेद संगमरमर से बना पहला बड़ा मुग़ल मक़बरा है।",
    hi_facts:
      "नूरजहाँ द्वारा निर्मित यह मक़बरा लाल बलुआ पत्थर से संगमरमर और पच्चीकारी की ओर मुग़ल वास्तुकला का महत्वपूर्ण मोड़ माना जाता है।",
    hi_quick: [
      "1622–1628 में नूरजहाँ द्वारा निर्मित",
      "ताजमहल से पहले का संगमरमर मक़बरा",
    ],
    hi_etiquette: [
      "संगमरमर के मंच पर जूते उतारकर प्रवेश करें",
    ],
    source_label: "ASI Agra Circle — I'timad-ud-Daulah",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_07",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "akbars-tomb-sikandra",
    name: "Akbar's Tomb (Sikandra)",
    name_hi: "अकबर का मक़बरा (सिकंदरा)",
    lat: 27.2206,
    lng: 77.9506,
    radius_m: 95,
    category: "monument",
    tags: ["history", "architecture", "culture"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Ticketed ASI monument; spotted deer often roam the lawns",
    en_script:
      "Unlike other Mughal tombs topped with soaring domes, Emperor Akbar's resting place in Sikandra rises in four open terraced tiers of red sandstone crowned by a marble pavilion. Started by Akbar himself and completed by Jahangir in 1613, the massive south gate greets you with bold geometric marble inlay and soaring white minarets.",
    en_facts:
      "Located in Sikandra on the northern outskirts of Agra, Akbar's Tomb was begun by Akbar around 1605 and completed by his son Jahangir in 1613. Spanning a vast 119-acre charbagh garden, it uniquely lacks a central dome, blending Timurid, Hindu, Buddhist, and Jain architectural motifs.",
    en_quick: [
      "Completed in 1613 by Jahangir in a 119-acre charbagh",
      "Distinctive pyramidal tiered design with no central dome",
      "Grand south gate showcases bold polychrome pietra dura inlay",
    ],
    en_etiquette: [
      "Do not feed the roaming deer or langurs inside the garden",
    ],
    hi_script:
      "सिकंदरा में सम्राट अकबर का मक़बरा बाक़ी मुग़ल मक़बरों से अलग है — यहाँ गुंबद नहीं बल्कि लाल बलुआ पत्थर की सीढ़ीदार मंज़िलें हैं। 1613 में जहाँगीर द्वारा पूर्ण किए गए इस विशाल बाग़ में अकबर की सर्वधर्म समभाव सोच की वास्तुकला झलकती है।",
    hi_facts:
      "1613 में पूर्ण सिकंदरा मक़बरा 119 एकड़ चारबाग़ में फैला है और इसमें हिंदू, जैन व तैमूरी स्थापत्य तत्वों का संगम है।",
    hi_quick: [
      "1613 में पूर्ण, गुंबद रहित विशिष्ट शैली",
      "119 एकड़ उद्यान परिसर",
    ],
    hi_etiquette: [
      "हिरणों या बंदरों को खाना न खिलाएँ",
    ],
    source_label: "ASI Protected Monuments — Sikandra",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_08",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "fatehpur-sikri-buland-darwaza",
    name: "Buland Darwaza (Fatehpur Sikri)",
    name_hi: "बुलंद दरवाज़ा (फ़तेहपुर सीकरी)",
    lat: 27.0942,
    lng: 77.6626,
    radius_m: 90,
    category: "monument",
    tags: ["history", "architecture"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Free mosque courtyard; separate ticket for royal palace complex",
    en_script:
      "Towering 54 meters above the hilltop steps, Buland Darwaza — the 'Gate of Magnificence' — was built by Emperor Akbar to celebrate his Gujarat conquest. Carved into its sandstone arch is a famous Persian inscription reminding travelers that the world is merely a bridge: pass over it, don't build your house upon it.",
    en_facts:
      "Part of the Fatehpur Sikri UNESCO World Heritage Site (1986), Buland Darwaza rises about 54 meters (177 ft) including its grand stepped approach. Built around 1575–1601 (commonly dated 1575/1602 depending on inscription phase) in red and buff sandstone inlaid with white marble, it serves as the southern gateway to Jama Masjid.",
    en_quick: [
      "Approx. 54 m high — one of the world's tallest masonry gateways",
      "Commemorates Akbar's victory in Gujarat",
      "Part of Fatehpur Sikri UNESCO World Heritage Site (1986)",
    ],
    en_etiquette: [
      "Beware of unauthorized touts near the steps; buy tickets only at official counters",
    ],
    hi_script:
      "54 मीटर ऊँचा बुलंद दरवाज़ा दुनिया के सबसे ऊँचे भव्य द्वारों में से एक है। अकबर ने इसे गुजरात विजय की स्मृति में बनवाया। इसके मेहराब पर फ़ारसी में अंकित संदेश कहता है कि यह संसार एक पुल है — इसे पार करो, इस पर घर मत बनाओ।",
    hi_facts:
      "यूनेस्को विश्व धरोहर फ़तेहपुर सीकरी (1986) का हिस्सा बुलंद दरवाज़ा जामा मस्जिद का दक्षिणी प्रवेश द्वार है।",
    hi_quick: [
      "लगभग 54 मीटर ऊँचा भव्य द्वार",
      "अकबर की गुजरात विजय का स्मारक",
    ],
    hi_etiquette: [
      "टिकट केवल आधिकारिक काउंटर से लें",
    ],
    source_label: "UNESCO World Heritage Centre — Fatehpur Sikri (#255)",
    source_publisher: "UNESCO / ASI",
    source_url: "https://whc.unesco.org/en/list/255/",
  }),
  buildLandmark({
    id: "lm_agr_09",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "panch-mahal-fatehpur-sikri",
    name: "Panch Mahal & Royal Complex",
    name_hi: "पंच महल एवं शाही परिसर",
    lat: 27.0977,
    lng: 77.6694,
    radius_m: 85,
    category: "palace",
    tags: ["architecture", "history"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Ticketed ASI royal enclosure; 1 km shuttle from parking",
    en_script:
      "Step into Akbar's short-lived capital of Fatehpur Sikri, built between 1571 and 1585. The breezy five-tiered Panch Mahal rises like a stacked stone pavilion — 84 carved columns on the ground floor tapering to just four at the top — designed to catch cool evening breezes across the sandstone ridge.",
    en_facts:
      "Panch Mahal is a five-story open-pillared sandstone pavilion in the royal complex of Fatehpur Sikri (capital of the Mughal Empire 1571–1585). Ground floor has 84 columns, followed by 56, 20, 12, and 4 columns on the top domed kiosk. Nearby lie Diwan-i-Khas and the courtyard board of Pachisi.",
    en_quick: [
      "Five-story breezy pavilion (84 → 56 → 20 → 12 → 4 columns)",
      "Akbar's imperial capital from 1571 to 1585",
      "Water scarcity contributed to the court moving back after 14 years",
    ],
    en_etiquette: [
      "Carry water and sun protection — sandstone courtyards stay hot past mid-morning",
    ],
    hi_script:
      "अकबर की कुछ वर्षों तक रही राजधानी फ़तेहपुर सीकरी में पाँच मंज़िला पंच महल हवा के लिए अनूठे ढंग से बनाया गया था। नीचे 84 खंभे हैं जो ऊपर घटते-घटते शीर्ष पर केवल चार रह जाते हैं।",
    hi_facts:
      "1571 से 1585 तक फ़तेहपुर सीकरी मुग़ल राजधानी रही। पंच महल में क्रमशः 84, 56, 20, 12 और 4 स्तंभ हैं।",
    hi_quick: [
      "पाँच मंज़िला खुली स्तंभ वास्तुकला",
      "1571–1585 तक मुग़ल राजधानी",
    ],
    hi_etiquette: [
      "धूप से बचने के लिए टोपी और पानी साथ रखें",
    ],
    source_label: "UNESCO — Fatehpur Sikri Royal Complex",
    source_publisher: "UNESCO / ASI",
  }),
  buildLandmark({
    id: "lm_agr_10",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "salim-chishti-tomb",
    name: "Tomb of Sheikh Salim Chishti",
    name_hi: "शेख़ सलीम चिश्ती की दरगाह",
    lat: 27.0958,
    lng: 77.6626,
    radius_m: 60,
    category: "monument",
    tags: ["spirituality", "architecture"],
    visiting_hours: "Daily approx. 6:00 AM – 6:30 PM",
    entry_note: "Free entry; head covering customary inside shrine",
    en_script:
      "Glowing pure white against Fatehpur Sikri's red courtyard stands the delicate marble tomb of Sufi saint Sheikh Salim Chishti. Akbar built this city to honor the saint after he predicted the birth of Akbar's heir, Jahangir. Look closely at the carved marble lattice screens — they look almost like woven lace.",
    en_facts:
      "Built in 1580–1581 by Emperor Akbar in honor of the Sufi saint Sheikh Salim Chishti (1478–1572), later clad in pure Makrana marble under Jahangir. Famous for intricate carved jali lattice screens and mother-of-pearl inlay inside the sanctum.",
    en_quick: [
      "White marble Sufi shrine in the Jama Masjid courtyard",
      "Built 1580–1581 to honor Sheikh Salim Chishti",
      "Renowned for lace-like carved marble jali screens",
    ],
    en_etiquette: [
      "Remove shoes and cover head respectfully before entering the shrine",
    ],
    hi_script:
      "लाल पत्थर के आँगन में चमकती शेख़ सलीम चिश्ती की यह सफ़ेद संगमरमर की दरगाह अपनी जालीदार नक्काशी के लिए मशहूर है। सूफ़ी संत के सम्मान में अकबर ने यहीं फ़तेहपुर सीकरी बसाया था।",
    hi_facts:
      "1580–1581 में निर्मित इस सूफ़ी दरगाह को बाद में जहाँगीर के समय संगमरमर से सजाया गया।",
    hi_quick: [
      "फ़तेहपुर सीकरी के बीच सफ़ेद संगमरमर की दरगाह",
      "बेहद बारीक जालीदार शिल्प",
    ],
    hi_etiquette: [
      "जूते उतारें और प्रवेश से पहले सिर ढँकें",
    ],
    source_label: "ASI Fatehpur Sikri Documentation",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_11",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "jama-masjid-agra",
    name: "Jama Masjid (Agra)",
    name_hi: "जामा मस्जिद (आगरा)",
    lat: 27.1821,
    lng: 78.0156,
    radius_m: 75,
    category: "monument",
    tags: ["architecture", "history", "spirituality"],
    visiting_hours: "Daily approx. sunrise to sunset (avoid congregational prayer times)",
    entry_note: "Free; modest attire required",
    en_script:
      "Across from Agra Fort rises Jama Masjid, instantly recognizable by its striking zigzag stripes of red sandstone and white marble on three bulbous domes. Built in 1648 by Emperor Shah Jahan, it was dedicated to his eldest daughter, Princess Jahanara Begum — one of the most influential patrons in Mughal history.",
    en_facts:
      "Agra's Jama Masjid was built in 1648 under Shah Jahan and dedicated to his daughter Jahanara Begum, who funded its construction. Located opposite the Delhi Gate of Agra Fort, it is celebrated for its red-and-white chevron-striped sandstone domes and bustling surrounding bazaar.",
    en_quick: [
      "Completed in 1648 and commissioned/dedicated to Princess Jahanara Begum",
      "Iconic zigzag red-and-white sandstone domes",
      "Directly faces the Delhi Gate of Agra Fort",
    ],
    en_etiquette: [
      "Cover shoulders and legs; avoid entering the prayer hall during namaz",
    ],
    hi_script:
      "आगरा क़िले के सामने स्थित जामा मस्जिद के तीनों गुंबदों पर लाल बलुआ पत्थर और सफ़ेद संगमरमर की लहरदार धारियाँ इसे दूर से अलग पहचान देती हैं। 1648 में यह शाहजहाँ की बड़ी पुत्री शहज़ादी जहाँआरा बेगम के नाम पर बनी थी।",
    hi_facts:
      "1648 में निर्मित आगरा जामा मस्जिद शहज़ादी जहाँआरा बेगम से जुड़ी है और अपनी विशिष्ट ज़िग-ज़ैग गुंबद शैली के लिए जानी जाती है।",
    hi_quick: [
      "1648 में निर्मित; जहाँआरा बेगम को समर्पित",
      "लाल-सफ़ेद लहरदार गुंबद",
    ],
    hi_etiquette: [
      "नमाज़ के समय मुख्य कक्ष में न जाएँ; शालीन वस्त्र पहनें",
    ],
    source_label: "ASI Agra Heritage Monuments",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_12",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "chini-ka-rauza",
    name: "Chini ka Rauza",
    name_hi: "चीनी का रौज़ा",
    lat: 27.1997,
    lng: 78.0342,
    radius_m: 65,
    category: "monument",
    tags: ["architecture", "history"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Free quiet riverside monument",
    en_script:
      "Tucked on the eastern riverbank north of Baby Taj lies Chini ka Rauza — the 'China Tomb,' named not for China but for its shimmering glazed Persian tilework. Built in 1635 for Afzal Khan Shirazi, Shah Jahan's scholar-minister, its surviving cobalt, turquoise, and yellow mosaics glow warmly in afternoon sun.",
    en_facts:
      "Completed around 1635–1639 as the tomb of Allama Afzal Khan Shirazi, a Persian scholar and Prime Minister (Wazir) under Emperor Shah Jahan. Famous as the finest surviving example in India of kashi-kari glazed tile mosaic facade decoration.",
    en_quick: [
      "Built c. 1635 for Shah Jahan's minister Afzal Khan Shirazi",
      "Named 'Chini' for vibrant glazed ceramic tile mosaics",
      "Quiet off-the-beaten-path Yamuna riverfront gem",
    ],
    en_etiquette: [
      "Do not touch fragile remaining glazed tiles",
    ],
    hi_script:
      "चीनी का रौज़ा यमुना के पूर्वी किनारे पर एक शांत छिपा हुआ रत्न है। 1635 में शाहजहाँ के विद्वान वज़ीर अफ़ज़ल ख़ान के लिए बने इस मक़बरे का नाम इसकी चमकदार रंगीन चीनी-मिट्टी की टाइलों (काशीकारी) के कारण पड़ा।",
    hi_facts:
      "अफ़ज़ल ख़ान शीराज़ी का यह मक़बरा भारत में चमकदार फ़ारसी टाइल कला के प्रमुख उदाहरणों में से एक है।",
    hi_quick: [
      "1635 में निर्मित रंगीन टाइलों वाला मक़बरा",
      "कम भीड़ वाला शांत स्थल",
    ],
    hi_etiquette: [
      "नाज़ुक टाइलों को हाथ न लगाएँ",
    ],
    source_label: "ASI Agra Circle Listing",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_13",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "ram-bagh-agra",
    name: "Aram Bagh (Ram Bagh)",
    name_hi: "आराम बाग़ (राम बाग़)",
    lat: 27.2044,
    lng: 78.0377,
    radius_m: 80,
    category: "garden",
    tags: ["culture", "history", "architecture"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Nominal ASI ticket",
    en_script:
      "Walk through India's oldest surviving Mughal garden: Aram Bagh, the 'Garden of Rest,' laid out in 1528 by Emperor Babur, founder of the Mughal dynasty. Its raised terraces and flowing water channels brought Persian charbagh geometry to the banks of the Yamuna a full century before the Taj Mahal.",
    en_facts:
      "Originally named Aram Bagh ('Garden of Rest'), laid out in 1528 by Emperor Babur on the Yamuna's east bank. Babur was reportedly buried here temporarily before his remains were moved to Kabul. Features stepped terraces, water cascades, and cool underground pavilions (tehkhana).",
    en_quick: [
      "Oldest surviving Mughal garden in India (1528)",
      "Created by Emperor Babur as a Persian charbagh",
      "Later remodeled by Empress Nur Jahan",
    ],
    en_etiquette: [
      "Respect planted lawns and irrigation channels",
    ],
    hi_script:
      "आराम बाग़ भारत का सबसे पुराना जीवित मुग़ल उद्यान है, जिसे मुग़ल वंश के संस्थापक बाबर ने 1528 में बनवाया था। ताजमहल से एक सदी पहले यहीं चारबाग़ की नहरों और सीढ़ीदार चबूतरों की नींव पड़ी।",
    hi_facts:
      "1528 में बाबर द्वारा यमुना के पूर्वी किनारे पर निर्मित आराम बाग़ (वर्तमान राम बाग़) भारत का प्राचीनतम मुग़ल बाग़ है।",
    hi_quick: [
      "1528 में बाबर द्वारा निर्मित",
      "भारत का सबसे पुराना मुग़ल चारबाग़",
    ],
    hi_etiquette: [
      "क्यारियों और जल नहरों का सम्मान करें",
    ],
    source_label: "ASI Agra Circle — Ram Bagh",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_14",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "mariam-tomb-sikandra",
    name: "Tomb of Mariam-uz-Zamani",
    name_hi: "मरियम-उज़-ज़मानी का मक़बरा",
    lat: 27.2165,
    lng: 77.9437,
    radius_m: 75,
    category: "monument",
    tags: ["history", "architecture"],
    visiting_hours: "Daily sunrise to sunset",
    entry_note: "Nominal ASI ticket near Sikandra",
    en_script:
      "Just west of Akbar's Tomb rests Mariam-uz-Zamani — the Rajput princess of Amber who married Akbar and became Emperor Jahangir's mother. Jahangir converted an earlier Lodi-era baradari pavilion into this graceful red sandstone tomb with four octagonal corner chhatris.",
    en_facts:
      "Tomb of Mariam-uz-Zamani (mother of Emperor Jahangir and wife of Akbar), completed by Jahangir between 1623 and 1627 by adapting a 15th-century Lodi-era garden pavilion (baradari) near Sikandra.",
    en_quick: [
      "Tomb of Emperor Jahangir's mother (completed c. 1623–1627)",
      "Reuses a Lodi-era sandstone pavilion with Mughal chhatris",
      "Quiet heritage stop 1 km from Sikandra",
    ],
    en_etiquette: [
      "Best combined with morning visit to Akbar's Tomb",
    ],
    hi_script:
      "सिकंदरा के पास यह मक़बरा जहाँगीर की माता और आमेर की राजकुमारी मरियम-उज़-ज़मानी का है। 1623–1627 के बीच जहाँगीर ने एक पुरानी लोदी-कालीन बारादरी को इस सुंदर लाल बलुआ पत्थर के मक़बरे में बदला।",
    hi_facts:
      "अकबर की पत्नी और जहाँगीर की माता का यह मक़बरा लोदी व मुग़ल वास्तुकला का शांत संगम है।",
    hi_quick: [
      "1623–1627 में जहाँगीर द्वारा निर्मित",
      "सिकंदरा के पास शांत स्थल",
    ],
    hi_etiquette: [
      "अकबर के मक़बरे के साथ सुबह घूमें",
    ],
    source_label: "ASI Agra Circle",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_15",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "kinari-bazaar-agra",
    name: "Kinari Bazaar & Sadar Food Walk",
    name_hi: "किनारी बाज़ार",
    lat: 27.1811,
    lng: 78.0176,
    radius_m: 80,
    category: "market",
    tags: ["food", "culture"],
    visiting_hours: "Mon–Sat approx. 11:00 AM – 8:30 PM (many shops closed Sunday)",
    entry_note: "Free bustling heritage alley behind Jama Masjid",
    en_script:
      "Step behind Jama Masjid into Kinari Bazaar — Agra's glittering old market for wedding zardozi embroidery, marble inlay crafts, brass lamps, and traditional petha sweets. Keep your head up to spot carved timber balconies and stop for crisp bedai and tangy aloo sabzi at breakfast.",
    en_facts:
      "Kinari Bazaar is a historic wholesale and retail market quarter just behind Agra's Jama Masjid. Known for zardozi embroidery, bridal trimmings, marble inlay souvenirs, and Agra's signature translucent ash-gourd sweet, Petha (and crisp breakfast bedai-jalebi).",
    en_quick: [
      "Historic market lane behind Jama Masjid",
      "Famous for zardozi work, marble inlay, and Agra Petha",
      "Best experienced on foot in late morning or late afternoon",
    ],
    en_etiquette: [
      "Keep phones secured in busy narrow stretches",
      "Ask for genuine Pietra Dura semi-precious inlay vs painted soapstone",
    ],
    hi_script:
      "जामा मस्जिद के पीछे स्थित किनारी बाज़ार आगरा की पारंपरिक कारीगरी का केंद्र है। यहाँ ज़री-ज़रदोज़ी, संगमरमर की पच्चीकारी, और सुबह की गरम बेड़ई-जलेबी व मशहूर आगरा पेठा मिलता है।",
    hi_facts:
      "किनारी बाज़ार अपनी हस्तकला, विवाह परिधानों, संगमरमर स्मृति चिह्नों और पारंपरिक मिठाई पेठे के लिए प्रसिद्ध है।",
    hi_quick: [
      "जामा मस्जिद के पीछे पुराना बाज़ार",
      "आगरा पेठा और बेड़ई-जलेबी का केंद्र",
    ],
    hi_etiquette: [
      "भीड़ में सामान का ध्यान रखें और पच्चीकारी की पहचान परखें",
    ],
    source_label: "UP Tourism Agra Crafts & Cuisine Guide",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_agr_16",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "shilpgram-agra",
    name: "Shilpgram Crafts Village",
    name_hi: "शिल्पग्राम हस्तशिल्प ग्राम",
    lat: 27.1674,
    lng: 78.0504,
    radius_m: 80,
    category: "market",
    tags: ["culture", "food"],
    visiting_hours: "Daily approx. 10:00 AM – 8:00 PM; annual Taj Mahotsav in February",
    entry_note: "Main shuttle hub for Taj Mahal East Gate",
    en_script:
      "Shilpgram is a village-style crafts complex just 500 meters from the Taj Mahal's East Gate, bringing together artisans from across Uttar Pradesh and India. Even when you're just catching the electric shuttle, it's a calm stop for hand-carved soapstone, leather juttis, and folk performances during the February Taj Mahotsav.",
    en_facts:
      "Shilpgram is an arts and crafts complex roughly 500 m from Taj Mahal East Gate. It serves as the official parking and eco-shuttle hub and hosts the famous 10-day Taj Mahotsav cultural festival every February.",
    en_quick: [
      "Official East Gate parking & electric shuttle hub",
      "Hosts the annual Taj Mahotsav cultural festival in February",
      "Showcases regional crafts from across India",
    ],
    en_etiquette: [
      "Bargain politely and confirm packaging for fragile stone souvenirs",
    ],
    hi_script:
      "ताजमहल के पूर्वी द्वार से लगभग 500 मीटर दूर स्थित शिल्पग्राम उत्तर प्रदेश और भारत भर के कारीगरों का केंद्र है। हर साल फ़रवरी में यहीं प्रसिद्ध ताज महोत्सव आयोजित होता है।",
    hi_facts:
      "शिल्पग्राम पूर्वी द्वार का आधिकारिक पार्किंग व बैटरी शटल केंद्र है और ताज महोत्सव की मेज़बानी करता है।",
    hi_quick: [
      "पूर्वी द्वार का शटल केंद्र",
      "फ़रवरी में ताज महोत्सव का आयोजन स्थल",
    ],
    hi_etiquette: [
      "नाज़ुक पत्थर के सामान की पैकिंग जाँच लें",
    ],
    source_label: "UP Tourism — Taj Mahotsav & Shilpgram",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_agr_17",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "taj-museum-agra",
    name: "Taj Museum (Inside Complex)",
    name_hi: "ताज संग्रहालय",
    lat: 27.1731,
    lng: 78.0405,
    radius_m: 60,
    category: "museum",
    tags: ["history", "architecture"],
    visiting_hours: "Sat–Thu 10:00 AM – 5:00 PM (closed Fridays)",
    entry_note: "Free entry with Taj Mahal ticket",
    en_script:
      "Many visitors hurry straight past this quiet arched hall on the western garden wall. Step inside the Taj Museum to see original seventeenth-century architectural plans, royal gold coins, celadon dishes believed to detect poison, and ivory portraits of Shah Jahan and Mumtaz Mahal.",
    en_facts:
      "Established in 1982 inside the Jal Mahal pavilion on the western side of the Taj Mahal garden quadrangle. Displays Mughal-era farmans (royal decrees), architectural drawings, precious stones used in pietra dura, calligraphy samples, and portrait miniatures of Shah Jahan and Mumtaz Mahal.",
    en_quick: [
      "Free with your main Taj Mahal ticket (established 1982)",
      "Displays original Mughal decrees, tools, and inlay stone samples",
      "Cool shaded break along the western garden wall",
    ],
    en_etiquette: [
      "No flash photography inside the galleries",
    ],
    hi_script:
      "ज़्यादातर पर्यटक इस शांत हॉल के पास से सीधे गुज़र जाते हैं। ताज संग्रहालय के भीतर 17वीं सदी के शाही फ़रमान, स्थापत्य नक़्शे, पच्चीकारी के पत्थर और शाहजहाँ व मुमताज़ के दुर्लभ चित्र रखे हैं।",
    hi_facts:
      "1982 में स्थापित ताज संग्रहालय मुख्य परिसर की पश्चिमी दीवार के पास स्थित है और ताज के टिकट पर निःशुल्क देखा जा सकता है।",
    hi_quick: [
      "ताजमहल टिकट में शामिल",
      "मूल शाही फ़रमान और पच्चीकारी पत्थर",
    ],
    hi_etiquette: [
      "फ़्लैश फ़ोटोग्राफ़ी न करें",
    ],
    source_label: "ASI Taj Museum Catalogue",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_agr_18",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "mankameshwar-temple-agra",
    name: "Mankameshwar Temple",
    name_hi: "मनकामेश्वर मंदिर",
    lat: 27.1852,
    lng: 78.0195,
    radius_m: 65,
    category: "temple",
    tags: ["spirituality", "culture"],
    visiting_hours: "Daily approx. 5:00 AM – 10:00 PM",
    entry_note: "Free entry; traditional dress appreciated",
    en_script:
      "Tucked inside the historic Rawatpara lanes near the Yamuna, Mankameshwar is among the oldest Shiva temples in Agra. Devotees say its silver-clad lingam fulfills sincere wishes — 'man-kamna' — and the surrounding lanes buzz with wholesale spice traders and incense shops.",
    en_facts:
      "One of the four historic Shiva temples guarding the corners of Agra, located in Rawatpara near Agra Fort railway station. Traditionally associated with Shiva visiting the infant Krishna in nearby Braj/Mathura. Known for its active morning and evening aarti.",
    en_quick: [
      "One of Agra's four ancient directional Shiva temples",
      "Located in Rawatpara spice market quarter",
      "Lively traditional morning and evening aarti",
    ],
    en_etiquette: [
      "Modest dress advised; leave shoes outside the shrine steps",
    ],
    hi_script:
      "रावतपाड़ा की पुरानी गलियों में स्थित मनकामेश्वर मंदिर आगरा के प्राचीनतम शिव मंदिरों में से एक है। मान्यता है कि यहाँ सच्चे मन से की गई कामना पूर्ण होती है, और सुबह-शाम की आरती अत्यंत मनमोहक होती है।",
    hi_facts:
      "मनकामेश्वर मंदिर आगरा के चार प्राचीन शिव मंदिरों में से एक है और मसालों के ऐतिहासिक रावतपाड़ा बाज़ार के पास स्थित है।",
    hi_quick: [
      "आगरा के चार प्राचीन शिव मंदिरों में शामिल",
      "रावतपाड़ा बाज़ार के निकट",
    ],
    hi_etiquette: [
      "शालीन वस्त्र पहनें और जूते बाहर उतारें",
    ],
    source_label: "Agra District Cultural Profile",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_agr_19",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "gurudwara-guru-ka-taal",
    name: "Gurudwara Guru Ka Taal",
    name_hi: "गुरुद्वारा गुरु का ताल",
    lat: 27.2116,
    lng: 77.9682,
    radius_m: 85,
    category: "temple",
    tags: ["spirituality", "history"],
    visiting_hours: "Open 24 hours; langar served daily",
    entry_note: "Free entry; head covering required",
    en_script:
      "Near Sikandra rises the red sandstone reservoir and shrine of Gurudwara Guru Ka Taal. Originally a royal Mughal water tank built in 1610, the site honors the ninth Sikh Guru, Guru Tegh Bahadur, who peacefully offered himself here in 1675 to defend religious freedom. Visitors of all faiths are welcomed warmly to share free langar.",
    en_facts:
      "Built around a 17th-century Mughal stone water reservoir (tal) near Sikandra, Gurudwara Guru Ka Taal commemorates Guru Tegh Bahadur Ji, the ninth Sikh Guru, who courted arrest here during Aurangzeb's reign in 1675. Constructed in red sandstone matching regional heritage, offering daily community kitchen (langar).",
    en_quick: [
      "Commemorates ninth Sikh Guru Tegh Bahadur Ji (1675)",
      "Built around a historic 17th-century red sandstone reservoir",
      "Welcoming community langar open to all",
    ],
    en_etiquette: [
      "Cover your head with a scarf (available at entrance), wash hands, and remove shoes",
    ],
    hi_script:
      "सिकंदरा के निकट लाल बलुआ पत्थर के प्राचीन जलाशय पर स्थित गुरुद्वारा गुरु का ताल नौवें सिख गुरु, गुरु तेग बहादुर जी की स्मृति को समर्पित है, जिन्होंने 1675 में यहीं से धार्मिक स्वतंत्रता की रक्षा हेतु गिरफ़्तारी दी थी।",
    hi_facts:
      "17वीं सदी के मुग़ल जलाशय के पास बना यह पवित्र गुरुद्वारा गुरु तेग बहादुर जी से जुड़ा है और यहाँ सभी के लिए निःशुल्क लंगर चलता है।",
    hi_quick: [
      "नौवें सिख गुरु तेग बहादुर जी की स्मृति स्थल",
      "सभी के लिए खुला लंगर",
    ],
    hi_etiquette: [
      "सिर ढँकें, जूते उतारें और हाथ धोकर प्रवेश करें",
    ],
    source_label: "Agra Heritage & Sikh Circuit",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_agr_20",
    city_id: "city_agra",
    city_slug: "agra",
    slug: "taj-nature-walk",
    name: "Taj Nature Walk",
    name_hi: "ताज नेचर वॉक",
    lat: 27.1711,
    lng: 78.0512,
    radius_m: 85,
    category: "garden",
    tags: ["architecture", "culture"],
    visiting_hours: "Daily approx. 6:30 AM – 6:30 PM",
    entry_note: "Nominal forest-trail ticket; peaceful elevated viewing mounds",
    en_script:
      "For a surprisingly quiet green escape just 500 meters east of the Taj Mahal, wander along Taj Nature Walk. The shaded woodland trail passes wild peacocks, nilgai, and elevated watch mounds framing the white dome rising softly above the treetops — a favorite spot for painters and morning walkers.",
    en_facts:
      "Taj Nature Walk is a 9 km loop / roughly 70-hectare eco-reserve managed by the Forest Department, starting about 500 meters from Taj Mahal East Gate. Features multiple watchtowers offering unique framed vistas of the Taj dome over green canopy.",
    en_quick: [
      "~70-hectare woodland sanctuary 500 m from East Gate",
      "Elevated watchpoints frame the Taj dome over treetops",
      "Home to peacocks, kingfishers, and native scrub flora",
    ],
    en_etiquette: [
      "Stay on marked earth trails; avoid plastic litter",
    ],
    hi_script:
      "ताजमहल के पूर्वी द्वार से केवल 500 मीटर दूर ताज नेचर वॉक एक शांत हरा-भरा वन मार्ग है। यहाँ मोर और पक्षियों की चहचहाहट के बीच ऊँचे मचानों से पेड़ों के ऊपर उभरता ताजमहल दिखाई देता है।",
    hi_facts:
      "वन विभाग द्वारा संरक्षित लगभग 70 हेक्टेयर का यह इको-रिज़र्व पूर्वी द्वार के पास स्थित है और शांत फ़ोटोग्राफ़ी के लिए लोकप्रिय है।",
    hi_quick: [
      "पूर्वी द्वार से 500 मीटर दूर हरा-भरा ट्रेल",
      "मचानों से ताज का विशिष्ट दृश्य",
    ],
    hi_etiquette: [
      "निर्धारित पगडंडियों पर ही चलें और प्लास्टिक न फैलाएँ",
    ],
    source_label: "UP Forest Department — Taj Eco Trail",
    source_publisher: "Uttar Pradesh Forest Department",
  }),
];
