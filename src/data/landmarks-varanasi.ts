import type { Landmark } from "@/types/domain";
import { buildLandmark } from "./landmark-helper.ts";

export const VARANASI_LANDMARKS: Landmark[] = [
  buildLandmark({
    id: "lm_vns_01",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "dashashwamedh-ghat",
    name: "Dashashwamedh Ghat",
    name_hi: "दशाश्वमेध घाट",
    lat: 25.3068,
    lng: 83.0103,
    radius_m: 85,
    category: "ghat",
    tags: ["spirituality", "history", "culture"],
    visiting_hours: "Open 24 hours; Ganga Aarti typically around dusk (6:00–7:00 PM)",
    entry_note: "Free entry to the ghat steps; boats negotiated separately",
    en_script:
      "You're standing at Dashashwamedh Ghat, the liveliest riverfront landing in Varanasi. According to Hindu tradition, Brahma performed ten horse sacrifices here to welcome Shiva back — which is what 'dash-ashwa-medh' means. Every evening at dusk, priests stand on tiered platforms and swing multi-tiered brass oil lamps in synchronized rhythm during the Ganga Aarti, accompanied by conch shells and chanting. For a calmer view, step slightly up the stone stairs or watch from a moored boat.",
    en_facts:
      "Dashashwamedh Ghat is the main historic ghat of Varanasi on the Ganga. Its name derives from Sanskrit 'dasa' (ten), 'ashva' (horse), and 'medha' (sacrifice), traditionally associated with Lord Brahma and also historically linked to the 2nd-century Bhara Shiva Naga rulers. The present stone structure was rebuilt in 1748 by Peshwa Balaji Baji Rao and later renovated in 1774 by Ahilyabai Holkar of Indore. The evening Ganga Aarti is a daily devotional ritual featuring brass multi-tiered lamps, incense, conch shells, and chants. It lies close to Kashi Vishwanath Corridor and Godowlia market.",
    en_quick: [
      "Name means 'Ten Horse Sacrifices' in Sanskrit tradition",
      "Present ghat rebuilt in 1748 by Peshwa Balaji Baji Rao; renovated 1774 by Ahilyabai Holkar",
      "Hosts the synchronized evening Ganga Aarti daily around dusk",
    ],
    en_etiquette: [
      "Keep valuables secured in dense evening crowds",
      "Sit respectfully on steps; avoid stepping across priests' prayer setups",
    ],
    hi_script:
      "आप दशाश्वमेध घाट पर खड़े हैं — वाराणसी का सबसे जीवंत घाट। परंपरा के अनुसार यहाँ भगवान ब्रह्मा ने दस अश्वमेध यज्ञ किए थे, इसी कारण इसका नाम दशाश्वमेध पड़ा। हर शाम गोधूलि बेला में पुजारी शंखनाद और मंत्रों के बीच पीतल के दीपों से भव्य गंगा आरती करते हैं। यदि आप शांत दृश्य चाहते हैं, तो थोड़ा ऊपर सीढ़ियों से या नाव से देखें।",
    hi_facts:
      "दशाश्वमेध घाट वाराणसी का प्रमुख ऐतिहासिक घाट है। संस्कृत में इसका अर्थ 'दस अश्वों का यज्ञ' है। वर्तमान पक्का घाट 1748 में पेशवा बालाजी बाजीराव द्वारा पुनर्निर्मित हुआ और 1774 में अहिल्याबाई होल्कर ने इसका जीर्णोद्धार कराया। यहाँ प्रतिदिन संध्या गंगा आरती होती है।",
    hi_quick: [
      "परंपरा में दस अश्वमेध यज्ञों से जुड़ा नाम",
      "1748 में पेशवा बालाजी बाजीराव और 1774 में अहिल्याबाई होल्कर द्वारा पुनर्निर्माण",
      "प्रतिदिन संध्या को प्रसिद्ध गंगा आरती",
    ],
    hi_etiquette: [
      "भीड़ में अपने सामान और फ़ोन का ध्यान रखें",
      "आरती क्षेत्र की मर्यादा बनाए रखें",
    ],
    source_label: "UP Tourism & Varanasi District Heritage Archive",
    source_publisher: "Uttar Pradesh Tourism",
    source_url: "https://uptourism.gov.in",
  }),
  buildLandmark({
    id: "lm_vns_02",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "kashi-vishwanath-temple",
    name: "Kashi Vishwanath Temple & Corridor",
    name_hi: "काशी विश्वनाथ मंदिर एवं कॉरिडोर",
    lat: 25.3109,
    lng: 83.0107,
    radius_m: 90,
    category: "temple",
    tags: ["spirituality", "history", "architecture"],
    visiting_hours: "Daily approx. 3:00 AM – 11:00 PM (aarti slots vary)",
    entry_note: "Free general darshan; phones, leather & large bags prohibited inside security zone",
    en_script:
      "Just steps away sits Kashi Vishwanath Temple, one of the twelve revered Jyotirlingas dedicated to Shiva. The current temple complex was built in 1780 by Maharani Ahilyabai Holkar of Indore, and Maharaja Ranjit Singh donated gold to plate its soaring spire in the nineteenth century. In 2021, the Shri Kashi Vishwanath Dham corridor opened a direct stone promenade linking the sanctum to Lalita Ghat on the Ganga.",
    en_facts:
      "Kashi Vishwanath Temple is dedicated to Lord Shiva as Vishwanath ('Ruler of the Universe') and is counted among the twelve Jyotirlingas in Hindu tradition. The present temple structure was built in 1780 by Ahilyabai Holkar of Indore. Gold plating on the domes/spire was donated by Maharaja Ranjit Singh of Punjab in the 19th century (1835). The Shri Kashi Vishwanath Dham corridor connecting the temple to Lalita Ghat was inaugurated in December 2021. Strict security applies: electronic items, phones, smartwatches, cameras, and bags are normally not permitted inside.",
    en_quick: [
      "One of the twelve traditional Jyotirlingas dedicated to Shiva",
      "Present structure built in 1780 by Ahilyabai Holkar; gold plating donated by Maharaja Ranjit Singh",
      "Corridor to Lalita Ghat inaugurated in December 2021",
    ],
    en_etiquette: [
      "Deposit phones, cameras, and large bags at official lockers before entering",
      "Dress modestly; footwear must be left outside the sanctum area",
    ],
    hi_script:
      "पास ही स्थित है श्री काशी विश्वनाथ मंदिर, भगवान शिव के बारह ज्योतिर्लिंगों में से एक। वर्तमान मंदिर का निर्माण 1780 में इंदौर की महारानी अहिल्याबाई होल्कर ने करवाया था और 19वीं सदी में महाराजा रणजीत सिंह ने इसके शिखर पर स्वर्ण मढ़वाया। 2021 में काशी विश्वनाथ धाम कॉरिडोर से मंदिर को सीधे गंगा के ललिता घाट से जोड़ा गया।",
    hi_facts:
      "श्री काशी विश्वनाथ मंदिर बारह ज्योतिर्लिंगों में प्रमुख है। 1780 में अहिल्याबाई होल्कर द्वारा वर्तमान निर्माण हुआ, 1835 में महाराजा रणजीत सिंह ने स्वर्ण दान दिया, और दिसंबर 2021 में विश्वनाथ धाम कॉरिडोर का लोकार्पण हुआ। अंदर मोबाइल और बैग ले जाना वर्जित है।",
    hi_quick: [
      "बारह ज्योतिर्लिंगों में से एक",
      "1780 में अहिल्याबाई होल्कर द्वारा निर्मित",
      "दिसंबर 2021 में विश्वनाथ धाम कॉरिडोर खुला",
    ],
    hi_etiquette: [
      "प्रवेश से पहले फ़ोन और बैग आधिकारिक लॉकर में जमा करें",
      "शालीन वस्त्र पहनें और जूते बाहर उतारें",
    ],
    source_label: "Shri Kashi Vishwanath Temple Trust",
    source_publisher: "Official Temple Trust / UP Government",
    source_url: "https://shrikashivishwanath.org",
  }),
  buildLandmark({
    id: "lm_vns_03",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "manikarnika-ghat",
    name: "Manikarnika Ghat",
    name_hi: "मणिकर्णिका घाट",
    lat: 25.3106,
    lng: 83.0137,
    radius_m: 80,
    category: "ghat",
    tags: ["spirituality", "culture", "history"],
    visiting_hours: "Open 24 hours (sacred active cremation site)",
    entry_note: "Free to pass respectfully; NO photography of cremations",
    en_script:
      "Manikarnika Ghat is Varanasi's most sacred cremation ground, where funeral pyres burn continuously as families perform final rites along the Ganga. In Hindu belief, completing the cycle of life here grants moksha — liberation from rebirth. Because real families are grieving right here, please put cameras away, keep your voice low, and avoid blocking the wood-bearers moving through the narrow lane.",
    en_facts:
      "Manikarnika Ghat is the primary Mahashamshan (great cremation ground) of Varanasi. The nearby Manikarnika Kund (tank) is linked in mythology to Vishnu digging a pit with his chakra and Shiva's or Parvati's dropped jeweled earring ('manikarnika'). In Hindu belief, cremation here offers moksha. Photography or filming of funeral pyres and grieving families is strictly disrespectful and strongly prohibited by local custom.",
    en_quick: [
      "Primary sacred cremation ghat of Varanasi",
      "Name refers to a jeweled earring ('manikarnika') in local mythology",
      "Active site of mourning — photography is strictly inappropriate",
    ],
    en_etiquette: [
      "Strictly no photos or videos of pyres or grieving families",
      "Step aside to let pallbearers and wood carriers pass",
    ],
    hi_script:
      "मणिकर्णिका घाट वाराणसी का सबसे पवित्र महाश्मशान है, जहाँ निरंतर अंतिम संस्कार संपन्न होते हैं। मान्यता है कि यहाँ अंतिम क्रिया से मोक्ष की प्राप्ति होती है। यहाँ शोक संतप्त परिवार उपस्थित रहते हैं — कृपया फ़ोटो या वीडियो बिल्कुल न लें, शांत रहें और रास्ता खुला रखें।",
    hi_facts:
      "मणिकर्णिका घाट काशी का मुख्य श्मशान घाट है। पास के मणिकर्णिका कुंड की कथा मणि-कर्णिका (रत्नजड़ित कुंडल) से जुड़ी है। यहाँ फ़ोटोग्राफ़ी करना अनुचित और स्थानीय मर्यादा के विरुद्ध है।",
    hi_quick: [
      "काशी का प्रमुख पवित्र श्मशान घाट",
      "मोक्ष की परंपरा से जुड़ा स्थान",
      "फ़ोटोग्राफ़ी पूर्णतः वर्जित रखें",
    ],
    hi_etiquette: [
      "किसी भी चिता या परिवार की तस्वीर न खींचें",
      "लकड़ी ढोने वालों और शवयात्रा को रास्ता दें",
    ],
    source_label: "Varanasi Riverfront Cultural Survey",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_04",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "assi-ghat",
    name: "Assi Ghat",
    name_hi: "अस्सी घाट",
    lat: 25.2893,
    lng: 83.0067,
    radius_m: 80,
    category: "ghat",
    tags: ["culture", "spirituality", "food"],
    visiting_hours: "Open 24 hours; Subah-e-Banaras begins before sunrise (~5:00 AM)",
    entry_note: "Free public riverfront; great sunrise starting point",
    en_script:
      "At the southern end of the historic ghat arc, Assi Ghat marks where the Assi stream once joined the Ganga. It has a relaxed, student-and-musician feel compared to the denser center. Arrive before dawn for Subah-e-Banaras — a morning ritual combining Vedic chants, classical raga concerts, and riverfront yoga — then grab hot kachori and kulhad chai on the lane behind the steps.",
    en_facts:
      "Assi Ghat is the southernmost major ghat of traditional Varanasi, located near Banaras Hindu University (BHU) and named after the Assi River. Since 2014 it has hosted 'Subah-e-Banaras', a daily dawn program featuring morning Ganga Aarti, classical music, Vedic chanting, and yoga. It is also close to Tulsi Ghat and popular morning cafés.",
    en_quick: [
      "Southernmost major historic ghat, near the Assi stream",
      "Hosts 'Subah-e-Banaras' dawn classical music, chanting, and yoga",
      "Relaxed gateway for walking north along the riverfront",
    ],
    en_etiquette: [
      "Arrive 15–20 minutes before sunrise for good seating during Subah-e-Banaras",
      "Dispose of kulhad clay cups in designated bins",
    ],
    hi_script:
      "अस्सी घाट वाराणसी के ऐतिहासिक घाटों के दक्षिणी छोर पर स्थित है, जहाँ अस्सी धारा गंगा से मिलती थी। सुबह सूर्योदय से पहले यहाँ 'सुबह-ए-बनारस' कार्यक्रम में शास्त्रीय संगीत, वैदिक मंत्रोच्चार और योग होता है। इसके बाद पास की गलियों में कचौड़ी और कुल्हड़ चाय का आनंद लें।",
    hi_facts:
      "अस्सी घाट वाराणसी का दक्षिणी प्रमुख घाट है और काशी हिंदू विश्वविद्यालय के निकट है। यहाँ प्रतिदिन प्रातः 'सुबह-ए-बनारस' के अंतर्गत आरती, राग गायन और योग आयोजित होता है।",
    hi_quick: [
      "दक्षिणी छोर का प्रमुख शांत घाट",
      "सुबह-ए-बनारस प्रातःकालीन कार्यक्रम का केंद्र",
      "BHU और तुलसी घाट के नज़दीक",
    ],
    hi_etiquette: [
      "प्रातः कार्यक्रम के दौरान शांत बैठकर आनंद लें",
      "कुल्हड़ और कचरा कूड़ेदान में ही डालें",
    ],
    source_label: "Subah-e-Banaras & Varanasi Tourism Guide",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_vns_05",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "sarnath-dhamek-stupa",
    name: "Dhamek Stupa (Sarnath)",
    name_hi: "धमेक स्तूप (सारनाथ)",
    lat: 25.3811,
    lng: 83.0245,
    radius_m: 95,
    category: "monument",
    tags: ["history", "architecture", "spirituality"],
    visiting_hours: "Daily approx. 6:00 AM – 6:00 PM",
    entry_note: "Ticketed ASI monument (~₹25 Indian / ₹300 foreign; check gate board)",
    en_script:
      "You're facing Dhamek Stupa in Sarnath, roughly ten kilometers northeast of the ghats. This massive cylinder of brick and stone stands around 43.6 meters tall and marks the deer park site where the Buddha delivered his first sermon after enlightenment, setting the Wheel of Dharma in motion. Look closely at the carved band of geometric motifs and floral scrollwork around the waist — a signature of the Gupta period.",
    en_facts:
      "Dhamek Stupa at Sarnath (ancient Isipatana) is a massive cylindrical stupa built largely around 500 CE during the Gupta period, expanding an earlier Mauryan-era foundation attributed to Emperor Ashoka (c. 249 BCE). It stands approximately 43.6 meters tall and 28 meters in diameter. It marks the traditional site where Gautama Buddha gave his first sermon (Dhammacakkappavattana Sutta) to five disciples. Maintained by the Archaeological Survey of India (ASI).",
    en_quick: [
      "Height approx. 43.6 m, diameter 28 m — Gupta-era rebuild (c. 500 CE)",
      "Marks site of the Buddha's first sermon at the ancient Deer Park (Isipatana)",
      "Carved band displays fine floral and geometric stone reliefs",
    ],
    en_etiquette: [
      "Walk clockwise (parikrama) around the stupa path",
      "Do not sit on or climb ancient excavated brick walls",
    ],
    hi_script:
      "आप सारनाथ के धमेक स्तूप के सामने हैं। लगभग 43.6 मीटर ऊँचा यह विशाल स्तूप उस प्राचीन मृगदाव (इसीपत्तन) स्थल को चिह्नित करता है, जहाँ ज्ञान प्राप्ति के बाद बुद्ध ने अपना पहला उपदेश दिया था। इसके निचले भाग पर गुप्त काल की सुंदर ज्यामितीय और पुष्प नक्काशी आज भी साफ़ दिखती है।",
    hi_facts:
      "धमेक स्तूप सारनाथ में स्थित है और इसका वर्तमान रूप लगभग 500 ईस्वी (गुप्त काल) का माना जाता है, जबकि प्रारंभिक आधार मौर्य काल से जुड़ा है। इसकी ऊँचाई लगभग 43.6 मीटर और व्यास 28 मीटर है।",
    hi_quick: [
      "ऊँचाई लगभग 43.6 मीटर, व्यास 28 मीटर",
      "बुद्ध के प्रथम उपदेश (धर्मचक्र प्रवर्तन) की स्थली",
      "भारतीय पुरातत्व सर्वेक्षण (ASI) द्वारा संरक्षित",
    ],
    hi_etiquette: [
      "स्तूप की दक्षिणावर्त परिक्रमा करें",
      "प्राचीन ईंटों की दीवारों पर न बैठें",
    ],
    source_label: "ASI Sarnath Circle Monument Documentation",
    source_publisher: "Archaeological Survey of India",
    source_url: "https://asi.nic.in",
  }),
  buildLandmark({
    id: "lm_vns_06",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "sarnath-museum",
    name: "Sarnath Archaeological Museum",
    name_hi: "सारनाथ पुरातत्व संग्रहालय",
    lat: 25.3792,
    lng: 83.0218,
    radius_m: 65,
    category: "museum",
    tags: ["history", "architecture"],
    visiting_hours: "Sat–Thu 9:00 AM – 5:00 PM (closed Fridays)",
    entry_note: "Nominal ASI ticket; photography inside galleries restricted",
    en_script:
      "Inside this museum rests one of India's most iconic sculptures: the original polished sandstone Lion Capital of Ashoka from the third century BCE. Four back-to-back lions stand above a frieze of wheel, elephant, bull, horse, and lion — the exact emblem adopted by the Republic of India in 1950.",
    en_facts:
      "Founded in 1910, the Sarnath Archaeological Museum is the oldest site museum of the Archaeological Survey of India. Its centerpiece is the Mauryan Lion Capital of Ashoka (3rd century BCE), crafted in mirror-polished Chunar sandstone, which was adopted as the National Emblem of India. Galleries also house Gupta-era seated Buddha sculptures, including the famous Dharmachakra-mudra Buddha. Closed on Fridays.",
    en_quick: [
      "Oldest site museum of the Archaeological Survey of India (1910)",
      "Houses the original Lion Capital of Ashoka (3rd c. BCE)",
      "Closed on Fridays — plan your Sarnath trip accordingly",
    ],
    en_etiquette: [
      "Maintain quiet voices inside sculpture halls",
      "Check locker guidelines for cameras and phones",
    ],
    hi_script:
      "इस संग्रहालय में भारत का सबसे प्रसिद्ध ऐतिहासिक शिल्प सुरक्षित है — तीसरी शताब्दी ईसा पूर्व का अशोक का मूल सिंह शीर्ष। चुनार बलुआ पत्थर पर चमकीली पॉलिश से बनी इस चार सिंहों वाली प्रतिमा को 1950 में भारत के राष्ट्रीय प्रतीक के रूप में अपनाया गया।",
    hi_facts:
      "1910 में स्थापित सारनाथ संग्रहालय ASI का सबसे पुराना स्थल संग्रहालय है। यहाँ मौर्य कालीन सिंह शीर्ष और गुप्त कालीन धर्मचक्र मुद्रा वाली बुद्ध प्रतिमा संरक्षित हैं। शुक्रवार को बंद रहता है।",
    hi_quick: [
      "ASI का सबसे पुराना स्थल संग्रहालय (1910)",
      "अशोक का मूल सिंह शीर्ष सुरक्षित",
      "शुक्रवार को बंद",
    ],
    hi_etiquette: [
      "गैलरी में शांति बनाए रखें",
      "फ़ोटोग्राफ़ी नियमों का पालन करें",
    ],
    source_label: "Sarnath Archaeological Site Museum",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_vns_07",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "man-mandir-ghat",
    name: "Man Mandir Ghat & Observatory",
    name_hi: "मान मंदिर घाट और वेधशाला",
    lat: 25.3085,
    lng: 83.0117,
    radius_m: 65,
    category: "observatory",
    tags: ["architecture", "history"],
    visiting_hours: "Ghat 24 hours; Observatory terrace approx. 7:00 AM – 5:30 PM",
    entry_note: "Ghat free; small ASI entry ticket for rooftop observatory",
    en_script:
      "Look up from the river at the sandstone balconies jutting over Man Mandir Ghat. Built around 1600 by Raja Man Singh of Amber, its rooftop later received stone astronomical instruments in the 1730s by Maharaja Sawai Jai Singh II — the same astronomer-king who built Jaipur's Jantar Mantar. From upstairs you get one of the quietest panoramic views of the river bend.",
    en_facts:
      "Man Mandir Ghat was built around 1600 CE by Raja Man Singh of Amber (Amer), showcasing ornate Rajput sandstone jharokha balconies. In the 1730s (c. 1737), Maharaja Sawai Jai Singh II of Jaipur added a rooftop masonry astronomical observatory (Man Mandir Observatory) featuring instruments such as the Samrat Yantra, Nadivalaya Yantra, and Bhitti Yantra.",
    en_quick: [
      "Palace built around 1600 by Raja Man Singh of Amber",
      "Rooftop observatory added in the 1730s by Sawai Jai Singh II",
      "Sister observatory to Jaipur's Jantar Mantar",
    ],
    en_etiquette: [
      "Do not touch or lean on calibrated brass markings",
      "Watch footing on steep heritage stone stairs",
    ],
    hi_script:
      "मान मंदिर घाट के ऊपर बलुआ पत्थर के सुंदर झरोखे देखिए। यह महल लगभग 1600 में आमेर के राजा मान सिंह ने बनवाया था, और 1730 के दशक में जयपुर के सवाई जय सिंह द्वितीय ने इसकी छत पर खगोलीय वेधशाला जोड़ी। ऊपर से गंगा का बेहद शांत विहंगम दृश्य मिलता है।",
    hi_facts:
      "राजा मान सिंह द्वारा 1600 के आसपास निर्मित मान मंदिर महल और 1730 के दशक में सवाई जय सिंह द्वितीय द्वारा जोड़ी गई वेधशाला यहाँ स्थित हैं, जिसमें सम्राट यंत्र और नाड़ीवलय यंत्र प्रमुख हैं।",
    hi_quick: [
      "1600 ई. में राजा मान सिंह द्वारा निर्मित",
      "छत पर जयपुर की तर्ज़ की खगोलीय वेधशाला",
      "गंगा के शांत दृश्य के लिए प्रसिद्ध",
    ],
    hi_etiquette: [
      "यंत्रों की नक्काशी को न छुएँ",
      "पुरानी सीढ़ियों पर संभलकर चलें",
    ],
    source_label: "ASI Protected Monuments — Varanasi",
    source_publisher: "Archaeological Survey of India",
  }),
  buildLandmark({
    id: "lm_vns_08",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "chet-singh-ghat",
    name: "Chet Singh Ghat",
    name_hi: "चेत सिंह घाट",
    lat: 25.2971,
    lng: 83.0082,
    radius_m: 65,
    category: "fort",
    tags: ["history", "architecture"],
    visiting_hours: "Ghat open 24 hours",
    entry_note: "Free riverfront access; upper fort rooms closed to general entry",
    en_script:
      "The crenellated sandstone fortress towering over Chet Singh Ghat witnessed a dramatic 1781 clash between Maharaja Chet Singh of Benares and British Governor-General Warren Hastings. Today the fort's bastions frame the riverfront quietly, and its steps are a favorite place to pause between Assi and Dashashwamedh.",
    en_facts:
      "Chet Singh Ghat features a fortified riverside palace associated with Maharaja Chet Singh, ruler of the Kingdom of Benares. In 1781, a famous skirmish occurred here when troops sent by Warren Hastings attempted to arrest Chet Singh; the Raja escaped across the Ganga. It was later restored by the Benares royal family in the 19th century.",
    en_quick: [
      "Fortified riverfront palace from the Kingdom of Benares",
      "Site of the 1781 conflict between Raja Chet Singh and Warren Hastings",
      "Distinctive crenellated sandstone walls overlooking the Ganga",
    ],
    en_etiquette: [
      "Respect private sections of the upper palace",
    ],
    hi_script:
      "चेत सिंह घाट के ऊपर खड़ा क़िलानुमा महल 1781 की उस ऐतिहासिक घटना का गवाह है जब काशी नरेश चेत सिंह और वारेन हेस्टिंग्स की सेना के बीच संघर्ष हुआ था। आज यह घाट अस्सी और दशाश्वमेध के बीच टहलने का शांत और भव्य पड़ाव है।",
    hi_facts:
      "1781 में राजा चेत सिंह और ब्रिटिश गवर्नर-जनरल वारेन हेस्टिंग्स के बीच हुए टकराव के लिए यह घाट इतिहास में जाना जाता है।",
    hi_quick: [
      "काशी नरेश का ऐतिहासिक नदी तटीय दुर्ग",
      "1781 के संघर्ष का स्थल",
    ],
    hi_etiquette: [
      "ऊपरी निजी हिस्सों में प्रवेश न करें",
    ],
    source_label: "Varanasi Heritage Trail",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_09",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "tulsi-ghat",
    name: "Tulsi Ghat",
    name_hi: "तुलसी घाट",
    lat: 25.2918,
    lng: 83.0069,
    radius_m: 70,
    category: "ghat",
    tags: ["culture", "spirituality", "history"],
    visiting_hours: "Open 24 hours",
    entry_note: "Free public ghat",
    en_script:
      "Tulsi Ghat is named after the sixteenth-century poet-saint Goswami Tulsidas, who is traditionally believed to have composed parts of the Ramcharitmanas here. The ghat also preserves a historic wrestling arena — an akhada — where young wrestlers train in morning mud pits, and it hosts the traditional Krishna Lila festival each autumn.",
    en_facts:
      "Originally known as Lolark Ghat, it was renamed after the poet-saint Tulsidas (c. 1511–1623), author of the Ramcharitmanas, who lived near this riverfront. It houses the famous Akhada Goswami Tulsidas (a traditional mud wrestling ground) and hosts the annual Nag Nathaiya (Krishna Lila) festival.",
    en_quick: [
      "Associated with poet-saint Tulsidas, author of Ramcharitmanas",
      "Home to a traditional Banarasi mud wrestling akhada",
      "Venue for the annual autumn Nag Nathaiya festival",
    ],
    en_etiquette: [
      "Ask before photographing wrestlers during morning practice",
    ],
    hi_script:
      "तुलसी घाट का नाम 16वीं सदी के महान कवि-संत गोस्वामी तुलसीदास के नाम पर पड़ा, जो यहीं रहकर रामचरितमानस की रचना से जुड़े थे। यहाँ आज भी पारंपरिक अखाड़ा चलता है और हर शरद ऋतु में नाग नथैया लीला का आयोजन होता है।",
    hi_facts:
      "मूलतः लोलार्क घाट के नाम से जाना जाने वाला यह घाट गोस्वामी तुलसीदास से जुड़ा है। यहाँ प्रसिद्ध अखाड़ा और नाग नथैया उत्सव आयोजित होता है।",
    hi_quick: [
      "संत तुलसीदास की स्मृति से जुड़ा घाट",
      "पारंपरिक अखाड़े के लिए प्रसिद्ध",
    ],
    hi_etiquette: [
      "सुबह अभ्यास कर रहे पहलवानों की फ़ोटो लेने से पहले अनुमति लें",
    ],
    source_label: "Varanasi Cultural Heritage",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_10",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "harishchandra-ghat",
    name: "Harishchandra Ghat",
    name_hi: "हरिश्चंद्र घाट",
    lat: 25.2994,
    lng: 83.0089,
    radius_m: 75,
    category: "ghat",
    tags: ["spirituality", "culture"],
    visiting_hours: "Open 24 hours (active cremation ghat)",
    entry_note: "Free to pass; NO photography of cremations",
    en_script:
      "Harishchandra Ghat is the second traditional cremation ghat in Varanasi, named after the legendary King Harishchandra known for unwavering truthfulness. Unlike Manikarnika, it also houses an electric crematorium introduced to reduce riverfront wood consumption. As always at active cremation grounds, please keep cameras away.",
    en_facts:
      "One of Varanasi's two sacred cremation ghats alongside Manikarnika. Named after King Harishchandra of Hindu lore, who worked at a cremation ground to uphold truth and duty. It was the first ghat in Varanasi to receive a modern electric crematorium (1980s).",
    en_quick: [
      "Second traditional cremation ghat of Varanasi",
      "Named after King Harishchandra, emblem of truthfulness",
      "Includes both traditional pyres and an electric crematorium",
    ],
    en_etiquette: [
      "No photography or filming of cremations",
      "Keep voices respectful and soft",
    ],
    hi_script:
      "हरिश्चंद्र घाट वाराणसी का दूसरा प्राचीन श्मशान घाट है, जिसका नाम सत्यवादी राजा हरिश्चंद्र की कथा से जुड़ा है। यहाँ पारंपरिक चिताओं के साथ विद्युत शवदाह गृह भी स्थित है। कृपया यहाँ फ़ोटोग्राफ़ी न करें।",
    hi_facts:
      "मणिकर्णिका के साथ हरिश्चंद्र घाट काशी के दो पारंपरिक श्मशान घाटों में शामिल है। 1980 के दशक में यहाँ विद्युत शवदाह गृह बनाया गया।",
    hi_quick: [
      "वाराणसी का दूसरा प्राचीन श्मशान घाट",
      "सत्यवादी राजा हरिश्चंद्र से जुड़ा नाम",
    ],
    hi_etiquette: [
      "फ़ोटो या वीडियो न लें और शांति रखें",
    ],
    source_label: "Varanasi Ghat Atlas",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_11",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "darbhanga-ghat",
    name: "Darbhanga Ghat & Brijrama Palace",
    name_hi: "दरभंगा घाट एवं ब्रजरामा पैलेस",
    lat: 25.3055,
    lng: 83.0099,
    radius_m: 65,
    category: "palace",
    tags: ["architecture", "history"],
    visiting_hours: "Ghat open 24 hours",
    entry_note: "Ghat public; palace interior is a heritage hotel for guests",
    en_script:
      "Just south of Dashashwamedh rises one of Varanasi's most photogenic facades: Darbhanga Ghat. Built in the early nineteenth century by the ministers of Nagpur and later expanded by the royal family of Darbhanga in Bihar, its tall Chunar sandstone pillars and classical Greek-revival touches glow deep ochre at sunrise.",
    en_facts:
      "Darbhanga Ghat originated in 1812 under Shridhara Narayana Munshi of Nagpur before being acquired and expanded in 1915 by the Maharaja of Darbhanga. Today the adjacent historic mansion operates as Brijrama Palace, a heritage hotel. Known for monumental sandstone pillars along the steps.",
    en_quick: [
      "Originally built c. 1812; expanded in 1915 by the Maharaja of Darbhanga",
      "Features grand sandstone pillars overlooking the Ganga",
      "One of the most photographed facades at sunrise",
    ],
    en_etiquette: [
      "Stay on public steps unless you hold a hotel reservation",
    ],
    hi_script:
      "दशाश्वमेध के ठीक दक्षिण में दरभंगा घाट का भव्य बलुआ पत्थर का महल दिखाई देता है। 1812 में निर्मित और 1915 में बिहार के दरभंगा राजघराने द्वारा विस्तारित यह इमारत सूर्योदय के समय सुनहरे रंग में दमकती है।",
    hi_facts:
      "दरभंगा घाट 1812 के नागपुर निर्माण और 1915 के दरभंगा महाराज के विस्तार का संगम है। अब इसका महल एक हेरिटेज होटल है।",
    hi_quick: [
      "19वीं-20वीं सदी की भव्य बलुआ पत्थर वास्तुकला",
      "सूर्योदय फ़ोटोग्राफ़ी के लिए प्रसिद्ध",
    ],
    hi_etiquette: [
      "होटल प्रवेश केवल आरक्षित अतिथियों के लिए है",
    ],
    source_label: "INTACH Varanasi Listing",
    source_publisher: "INTACH / UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_12",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "scindia-ghat",
    name: "Scindia Ghat & Leaning Temple",
    name_hi: "सिंधिया घाट एवं झुका मंदिर",
    lat: 25.3119,
    lng: 83.0145,
    radius_m: 65,
    category: "ghat",
    tags: ["architecture", "history", "spirituality"],
    visiting_hours: "Open 24 hours",
    entry_note: "Free riverfront access",
    en_script:
      "Notice the Shiva temple partially tilted into the river right beside Scindia Ghat? Known as Ratneshwar Mahadev, it leans several degrees toward the Ganga because its heavy stone structure sits close to soft shifting silt along the riverbank. Built by the Scindias of Gwalior in the nineteenth century, the ghat is also famous for its winding stone passages uphill.",
    en_facts:
      "Scindia Ghat was reconstructed by Baijabai of Gwalior in 1830. Adjacent to it stands the iconic Ratneshwar Mahadev Temple (also called Matri-rin Mahadev), which leans roughly 9 degrees and remains partially submerged during monsoon floods. The ghat sits just north of Manikarnika.",
    en_quick: [
      "Ghat rebuilt in 1830 by the Scindia royal family of Gwalior",
      "Adjacent Ratneshwar Mahadev temple leans approx. 9 degrees",
      "Partially submerged during annual monsoon high water",
    ],
    en_etiquette: [
      "Avoid climbing the slippery submerged steps around the leaning temple",
    ],
    hi_script:
      "सिंधिया घाट के किनारे गंगा की ओर झुका हुआ रत्नेश्वर महादेव मंदिर आपने ज़रूर देखा होगा। भारी पत्थर की नींव और रेतीली मिट्टी के कारण यह लगभग नौ डिग्री झुका है और मानसून में आंशिक रूप से डूब जाता है। घाट का पुनर्निर्माण 1830 में ग्वालियर के सिंधिया परिवार ने करवाया।",
    hi_facts:
      "1830 में निर्मित सिंधिया घाट के पास रत्नेश्वर महादेव मंदिर स्थित है, जो लगभग 9 डिग्री झुका हुआ है।",
    hi_quick: [
      "1830 में ग्वालियर के सिंधिया परिवार द्वारा पुनर्निर्माण",
      "पास का रत्नेश्वर महादेव मंदिर ~9° झुका है",
    ],
    hi_etiquette: [
      "फिसलन भरी निचली सीढ़ियों पर न जाएँ",
    ],
    source_label: "Varanasi Riverfront Architectural Study",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_13",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "panchganga-ghat",
    name: "Panchganga Ghat",
    name_hi: "पंचगंगा घाट",
    lat: 25.3168,
    lng: 83.0185,
    radius_m: 70,
    category: "ghat",
    tags: ["spirituality", "history"],
    visiting_hours: "Open 24 hours",
    entry_note: "Free public riverfront",
    en_script:
      "Quiet Panchganga Ghat is celebrated in tradition as the meeting point of five sacred rivers — the Ganga, Yamuna, Saraswati, Kirana, and Dhutapapa — only the first of which is visible today. Behind its tall steps rises the Alamgir Mosque, and during the Kartik month hundreds of tiny oil lamps illuminate tall bamboo poles overhead.",
    en_facts:
      "Panchganga Ghat traditionally marks the mythical confluence of five rivers. Above it stands the historic Bindu Madhav shrine area and the 17th-century Alamgir (Beni Madhav) Mosque. It is known for the Akashdeep lamp tradition during the month of Kartik and holds historical ties to the poet-saint Kabir and his guru Ramananda.",
    en_quick: [
      "Mythical confluence of five sacred rivers",
      "Linked in tradition to saint Kabir and Ramananda",
      "Famous for tall Akashdeep bamboo lamps during Kartik",
    ],
    en_etiquette: [
      "Keep respectful quiet near both temple and mosque entrances",
    ],
    hi_script:
      "शांत पंचगंगा घाट को परंपरा में पाँच पवित्र नदियों का संगम माना जाता है। इसके ऊपर बिंदु माधव और आलमगीर मस्जिद स्थित हैं। कार्तिक मास में यहाँ ऊँचे बाँसों पर आकाशदीप जलाने की अनूठी परंपरा है।",
    hi_facts:
      "यह घाट पाँच नदियों के पारंपरिक संगम, संत रामानंद और कबीर से जुड़ी स्मृतियों तथा कार्तिक आकाशदीप के लिए प्रसिद्ध है।",
    hi_quick: [
      "पाँच नदियों के पारंपरिक संगम की मान्यता",
      "कार्तिक में आकाशदीप परंपरा",
    ],
    hi_etiquette: [
      "घाट और ऊपर के दोनों धर्मस्थलों की मर्यादा बनाए रखें",
    ],
    source_label: "UP Tourism Varanasi Guide",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_vns_14",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "ramnagar-fort",
    name: "Ramnagar Fort & Museum",
    name_hi: "रामनगर क़िला एवं संग्रहालय",
    lat: 25.2698,
    lng: 83.0253,
    radius_m: 90,
    category: "fort",
    tags: ["history", "architecture"],
    visiting_hours: "Daily approx. 10:00 AM – 5:00 PM",
    entry_note: "Nominal museum ticket; across the river from Assi/Tulsi",
    en_script:
      "Directly across the Ganga on the eastern bank stands Ramnagar Fort, built in 1750 by Maharaja Balwant Singh of Benares. Unlike the dense western ghats, the fort stretches wide with carved sandstone pavilions, vintage cars, astronomical clocks, and royal manuscripts inside Saraswati Bhawan museum.",
    en_facts:
      "Ramnagar Fort was built in 1750 CE in Mughal-Rajput style from cream Chunar sandstone by Maharaja Balwant Singh, Kashi Naresh. Located on the eastern bank of the Ganga opposite Tulsi Ghat, it houses the Saraswati Bhawan Museum featuring vintage automobiles, royal palanquins, armory, rare manuscripts, and an ornate antique astronomical clock made in 1852.",
    en_quick: [
      "Built in 1750 CE by Maharaja Balwant Singh on the east bank",
      "Museum holds vintage cars, armory, and an 1852 astronomical clock",
      "Famous focal point of the month-long Ramlila festival",
    ],
    en_etiquette: [
      "Confirm boat fares before crossing from the western bank",
    ],
    hi_script:
      "गंगा के पूर्वी तट पर खड़ा रामनगर क़िला 1750 में काशी नरेश महाराजा बलवंत सिंह द्वारा बनवाया गया था। चुनार बलुआ पत्थर से बने इस क़िले के संग्रहालय में पुरानी कारें, शाही पालकियाँ, अस्त्र-शस्त्र और 1852 की दुर्लभ खगोलीय घड़ी देखी जा सकती है।",
    hi_facts:
      "1750 ई. में निर्मित रामनगर क़िला वाराणसी के पूर्वी तट पर है। इसका सरस्वती भवन संग्रहालय दुर्लभ पांडुलिपियों, शाही वाहनों और 1852 की खगोलीय घड़ी के लिए प्रसिद्ध है।",
    hi_quick: [
      "1750 में निर्मित पूर्वी तट का क़िला",
      "1852 की दुर्लभ खगोलीय घड़ी",
    ],
    hi_etiquette: [
      "नाव से आने-जाने का किराया पहले तय कर लें",
    ],
    source_label: "Ramnagar Fort Museum Records",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_15",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "bhu-new-vishwanath",
    name: "New Vishwanath Temple (BHU)",
    name_hi: "नया विश्वनाथ मंदिर (BHU)",
    lat: 25.2657,
    lng: 82.9896,
    radius_m: 85,
    category: "temple",
    tags: ["spirituality", "architecture"],
    visiting_hours: "Daily approx. 4:00 AM – 12:00 PM & 1:00 PM – 9:00 PM",
    entry_note: "Free entry; leafy calm campus setting",
    en_script:
      "Set inside the lush green campus of Banaras Hindu University, the New Vishwanath Temple — built over three decades with support from the Birla family — offers a calm contrast to the old-city alleys. Its soaring marble shikhara rises roughly 76 meters, making it one of the tallest temple spires in India, with verses from the Bhagavad Gita inscribed on its interior walls.",
    en_facts:
      "Located on the BHU campus (founded by Pandit Madan Mohan Malaviya in 1916), this white-marble Shiva temple was conceptualized in the 1930s and completed in 1966 with patronage from the Birla family. Its main spire (shikhara) reaches approximately 250–252 feet (~76 m). Open to visitors of all backgrounds.",
    en_quick: [
      "Completed in 1966 inside Banaras Hindu University campus",
      "Marble spire reaches roughly 76 meters (250+ ft)",
      "Quiet, open atmosphere welcoming visitors of all faiths",
    ],
    en_etiquette: [
      "Remove footwear at the counter before entering",
      "Maintain campus serenity",
    ],
    hi_script:
      "काशी हिंदू विश्वविद्यालय के हरे-भरे परिसर में स्थित नया विश्वनाथ मंदिर पुरानी गलियों की भीड़ से बिल्कुल अलग शांत अनुभव देता है। लगभग 76 मीटर ऊँचे इस संगमरमर के मंदिर का निर्माण 1966 में पूर्ण हुआ और इसकी दीवारों पर भगवद्गीता के श्लोक अंकित हैं।",
    hi_facts:
      "BHU परिसर में स्थित यह मंदिर 1966 में बिड़ला परिवार के सहयोग से पूर्ण हुआ। इसका शिखर लगभग 250 फीट (76 मीटर) ऊँचा है।",
    hi_quick: [
      "1966 में पूर्ण संगमरमर मंदिर",
      "लगभग 76 मीटर ऊँचा शिखर",
    ],
    hi_etiquette: [
      "जूते बाहर निर्धारित स्थान पर रखें",
    ],
    source_label: "Banaras Hindu University Heritage",
    source_publisher: "BHU / UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_16",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "sankat-mochan-temple",
    name: "Sankat Mochan Hanuman Temple",
    name_hi: "संकट मोचन हनुमान मंदिर",
    lat: 25.2819,
    lng: 82.9999,
    radius_m: 70,
    category: "temple",
    tags: ["spirituality", "culture"],
    visiting_hours: "Daily approx. 4:30 AM – 10:30 PM",
    entry_note: "Free; phones & cameras prohibited inside",
    en_script:
      "Founded in the early seventeenth century at a spot traditionally linked to poet-saint Tulsidas, Sankat Mochan literally means 'reliever from troubles.' Devotees gather especially on Tuesdays and Saturdays to offer besan laddoos, and each spring the courtyard hosts one of India's most beloved free classical music festivals.",
    en_facts:
      "Traditionally established by Goswami Tulsidas in the early 1600s and rebuilt in its present form by Pandit Madan Mohan Malaviya in the 1900s. Dedicated to Lord Hanuman. Every April (Chaitra), the temple hosts the renowned Sankat Mochan Sangeet Samaroh classical music and dance festival. Electronic items are restricted inside.",
    en_quick: [
      "Traditionally founded by Tulsidas; present complex rebuilt under Madan Mohan Malaviya",
      "Hosts the annual Sankat Mochan Sangeet Samaroh classical music festival",
      "Famous for besan laddoo prasad",
    ],
    en_etiquette: [
      "Leave phones in designated storage or with a companion",
      "Be mindful of playful monkeys — avoid carrying loose food or glasses in hand",
    ],
    hi_script:
      "संकट मोचन हनुमान मंदिर की स्थापना परंपरा के अनुसार संत तुलसीदास ने की थी और वर्तमान रूप पंडित मदन मोहन मालवीय ने दिया। हर वसंत ऋतु में यहाँ देश का प्रसिद्ध संकट मोचन संगीत समारोह आयोजित होता है।",
    hi_facts:
      "हनुमान जी को समर्पित यह मंदिर वार्षिक शास्त्रीय संगीत समारोह और बेसन के लड्डू के प्रसाद के लिए प्रसिद्ध है। अंदर मोबाइल वर्जित है।",
    hi_quick: [
      "संत तुलसीदास की परंपरा से जुड़ा मंदिर",
      "प्रसिद्ध वार्षिक शास्त्रीय संगीत समारोह",
    ],
    hi_etiquette: [
      "फ़ोन अंदर न ले जाएँ और बंदरों से चश्मे व प्रसाद की सावधानी रखें",
    ],
    source_label: "Varanasi Temple Heritage",
    source_publisher: "UP Tourism",
  }),
  buildLandmark({
    id: "lm_vns_17",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "bharat-kala-bhavan",
    name: "Bharat Kala Bhavan Museum",
    name_hi: "भारत कला भवन संग्रहालय",
    lat: 25.2685,
    lng: 82.9922,
    radius_m: 65,
    category: "museum",
    tags: ["history", "culture", "architecture"],
    visiting_hours: "Mon–Sat 10:30 AM – 4:30 PM (closed Sundays)",
    entry_note: "Nominal entry fee inside BHU campus",
    en_script:
      "If you love textiles and miniature paintings, don't miss Bharat Kala Bhavan inside BHU. Founded in 1920, it safeguards over a hundred thousand artifacts — from rare Banarasi brocades and Mughal miniatures to Mauryan terracotta and literary manuscripts.",
    en_facts:
      "Established in 1920 by Rai Krishnadasa with support from Rabindranath Tagore (its first honorary president), Bharat Kala Bhavan is an acclaimed university museum on the BHU campus holding 100,000+ artifacts including paintings, Banarasi textiles, sculptures, coins, and manuscripts.",
    en_quick: [
      "Founded in 1920; Rabindranath Tagore served as first honorary president",
      "Over 100,000 artifacts including miniatures and Banarasi textiles",
      "Closed on Sundays",
    ],
    en_etiquette: [
      "Flash photography is prohibited to preserve delicate miniature pigments",
    ],
    hi_script:
      "वस्त्र कला और लघु चित्रों के शौकीनों के लिए BHU स्थित भारत कला भवन एक अनमोल खज़ाना है। 1920 में स्थापित इस संग्रहालय में एक लाख से अधिक कलाकृतियाँ, बनारसी ब्रोकेड, मुग़ल चित्र और प्राचीन पांडुलिपियाँ सुरक्षित हैं।",
    hi_facts:
      "राय कृष्णदास द्वारा 1920 में स्थापित भारत कला भवन के प्रथम मानद अध्यक्ष रवींद्रनाथ टैगोर थे। यहाँ 1 लाख से अधिक ऐतिहासिक वस्तुएँ हैं।",
    hi_quick: [
      "1920 में स्थापित विश्वविद्यालय संग्रहालय",
      "बनारसी वस्त्रों व चित्रों का समृद्ध संग्रह",
    ],
    hi_etiquette: [
      "चित्रों की सुरक्षा के लिए फ़्लैश फ़ोटोग्राफ़ी न करें",
    ],
    source_label: "Bharat Kala Bhavan Official Collection",
    source_publisher: "Banaras Hindu University",
  }),
  buildLandmark({
    id: "lm_vns_18",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "godowlia-chowk-bazaar",
    name: "Godowlia Chowk & Vishwanath Gali",
    name_hi: "गोदौलिया चौक एवं विश्वनाथ गली",
    lat: 25.3101,
    lng: 83.0059,
    radius_m: 85,
    category: "market",
    tags: ["food", "culture"],
    visiting_hours: "Market busiest 10:00 AM – 9:30 PM (no motor vehicles)",
    entry_note: "Pedestrian heritage zone; great for street food & Banarasi silk",
    en_script:
      "Godowlia Chowk is the energetic crossroads leading down to Dashashwamedh Ghat and into the silk alleys of Vishwanath Gali. It's the best place to sample local flavors — from tangy tamatar chaat and sweet winter malaiyo to Banarasi paan — while weaving past brassware, glass bangles, and handloom shops.",
    en_facts:
      "Godowlia is the central historic market square of Old Varanasi linking Dashashwamedh Ghat, Chowk, and Vishwanath Gali. Vehicle restrictions keep the core pedestrian-friendly. Famous for Banarasi silk weaving trade, brass lamps, wooden toys, tamatar chaat, lassi, and winter malaiyo.",
    en_quick: [
      "Heart of Old Varanasi's pedestrian market quarter",
      "Gateway to Vishwanath Gali, famous for Banarasi silk and brassware",
      "Iconic spot for tamatar chaat, lassi, and winter malaiyo",
    ],
    en_etiquette: [
      "Walk on the left and step aside for handcarts",
      "Ask prices clearly and look for genuine handloom marks on silk",
    ],
    hi_script:
      "गोदौलिया चौक पुरानी काशी का धड़कता हुआ बाज़ार है, जहाँ से दशाश्वमेध घाट और विश्वनाथ गली का रास्ता निकलता है। यहाँ बनारसी सिल्क, पीतल के दीपों और टमाटर चाट, लस्सी व सर्दियों के मलाइयो का अनूठा संगम मिलता है।",
    hi_facts:
      "गोदौलिया पुराने वाराणसी का प्रमुख पैदल बाज़ार केंद्र है, जो बनारसी वस्त्र, हस्तशिल्प और पारंपरिक चाट के लिए प्रसिद्ध है।",
    hi_quick: [
      "पुराने बनारस का प्रमुख पैदल बाज़ार",
      "बनारसी सिल्क और स्ट्रीट फ़ूड का केंद्र",
    ],
    hi_etiquette: [
      "हथगाड़ियों के लिए रास्ता छोड़ें और सिल्क ख़रीदते समय गुणवत्ता जाँचें",
    ],
    source_label: "Varanasi Old City Market Guide",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_vns_19",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "kabir-chaura-math",
    name: "Kabir Chaura Math",
    name_hi: "कबीर चौरा मठ",
    lat: 25.3237,
    lng: 83.0053,
    radius_m: 70,
    category: "monument",
    tags: ["culture", "history", "spirituality"],
    visiting_hours: "Daily approx. 6:00 AM – 7:00 PM",
    entry_note: "Free serene courtyard; modest dress advised",
    en_script:
      "Tucked inside a quiet neighborhood north of Chowk, Kabir Chaura marks the historic home and teaching courtyard of the fifteenth-century mystic poet Kabir. A weaver by trade, Kabir sang sharply honest verses bridging Hindu and Muslim devotion, still sung by folk musicians across India today.",
    en_facts:
      "Kabir Chaura Math preserves the dwelling and spiritual center associated with the 15th-century poet-saint Kabir (traditionally placed around 1440–1518 CE). The neighborhood is also celebrated for the Banaras Gharana of Hindustani classical music — home to legendary tabla and sitar lineages.",
    en_quick: [
      "Historic residence of 15th-century mystic poet-weaver Kabir",
      "Neighborhood also nurtured the Banaras Gharana of classical music",
      "Quiet courtyard dedicated to Kabir's egalitarian verses (dohas)",
    ],
    en_etiquette: [
      "Keep voices quiet around the meditation hall",
    ],
    hi_script:
      "चौक के उत्तर में एक शांत मोहल्ले में स्थित कबीर चौरा 15वीं सदी के महान संत-कवि कबीर की कर्मस्थली है। पेशे से जुलाहे कबीर ने प्रेम और समरसता के जो दोहे रचे, वे आज भी लोक और शास्त्रीय संगीत में गूँजते हैं।",
    hi_facts:
      "कबीर चौरा मठ संत कबीर के निवास व साधना से जुड़ा स्थल है। यही क्षेत्र हिंदुस्तानी शास्त्रीय संगीत के बनारस घराने के लिए भी जाना जाता है।",
    hi_quick: [
      "संत कवि कबीर की ऐतिहासिक कर्मस्थली",
      "बनारस घराने के संगीत से जुड़ा मोहल्ला",
    ],
    hi_etiquette: [
      "ध्यान कक्ष के पास शांति बनाए रखें",
    ],
    source_label: "UP Tourism Spiritual Circuit",
    source_publisher: "Uttar Pradesh Tourism",
  }),
  buildLandmark({
    id: "lm_vns_20",
    city_id: "city_varanasi",
    city_slug: "varanasi",
    slug: "thai-temple-sarnath",
    name: "Mulagandha Kuti Vihar (Sarnath)",
    name_hi: "मूलगंध कुटी विहार (सारनाथ)",
    lat: 25.3822,
    lng: 83.0259,
    radius_m: 75,
    category: "temple",
    tags: ["spirituality", "architecture", "history"],
    visiting_hours: "Daily approx. 6:30 AM – 6:30 PM",
    entry_note: "Free entry; quiet prayer hall",
    en_script:
      "Just past Dhamek Stupa stands Mulagandha Kuti Vihar, built by the Mahabodhi Society in 1931. Step inside to see luminous frescoes depicting the Buddha's life painted by renowned Japanese artist Kosetsu Nosu — a remarkable artistic bridge between India and Japan — and outside sits a Bodhi tree grown from a sapling traced to Sri Lanka's historic Anuradhapura tree.",
    en_facts:
      "Constructed in 1931 by the Maha Bodhi Society under Anagarika Dharmapala, Mulagandha Kuti Vihar houses sacred relics and vibrant mural frescoes painted by Japanese artist Kosetsu Nosu (completed 1936). The surrounding park contains a Bodhi tree sapling brought from Anuradhapura, Sri Lanka.",
    en_quick: [
      "Completed in 1931 by the Maha Bodhi Society",
      "Interior frescoes painted by Japanese master Kosetsu Nosu (1936)",
      "Bodhi tree traced to Anuradhapura, Sri Lanka",
    ],
    en_etiquette: [
      "Remove footwear outside; maintain silence inside the sanctuary",
    ],
    hi_script:
      "धमेक स्तूप के पास स्थित मूलगंध कुटी विहार का निर्माण 1931 में महाबोधि सोसाइटी ने करवाया था। इसके भीतर प्रसिद्ध जापानी चित्रकार कोसेत्सु नोसु द्वारा बनाए गए बुद्ध के जीवन के भव्य भित्ति चित्र हैं, और बाहर अनुराधापुर से लाया गया बोधिवृक्ष स्थित है।",
    hi_facts:
      "1931 में निर्मित इस विहार के भित्ति चित्र जापानी कलाकार कोसेत्सु नोसु ने 1936 में पूर्ण किए। बाहर स्थित बोधिवृक्ष श्रीलंका के अनुराधापुर की परंपरा से जुड़ा है।",
    hi_quick: [
      "1931 में महाबोधि सोसाइटी द्वारा निर्मित",
      "जापानी कलाकार कोसेत्सु नोसु के भित्ति चित्र",
    ],
    hi_etiquette: [
      "प्रवेश से पहले जूते उतारें और भीतर मौन रखें",
    ],
    source_label: "Maha Bodhi Society Sarnath Heritage",
    source_publisher: "Maha Bodhi Society / UP Tourism",
  }),
];
