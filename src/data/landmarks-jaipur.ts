import type { Landmark } from "@/types/domain";
import { buildLandmark } from "./landmark-helper.ts";

export const JAIPUR_LANDMARKS: Landmark[] = [
  buildLandmark({
    id: "lm_jpr_01",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "hawa-mahal",
    name: "Hawa Mahal (Palace of Winds)",
    name_hi: "हवा महल",
    lat: 26.9239,
    lng: 75.8267,
    radius_m: 75,
    category: "palace",
    tags: ["architecture", "history"],
    visiting_hours: "Daily approx. 9:00 AM – 5:00 PM (entry via rear courtyard)",
    entry_note: "Ticketed Rajasthan Archaeology monument; morning light best on facade",
    en_script:
      "Look closely at the iconic pink honeycomb facade of Hawa Mahal, built in 1799 by Maharaja Sawai Pratap Singh. Its 953 tiny carved windows — jharokhas — acted like a natural air-conditioning system, funneling breezes through cool wet curtains while allowing royal women to watch street processions unseen from inside.",
    en_facts:
      "Hawa Mahal was built in 1799 by Maharaja Sawai Pratap Singh and designed by architect Lal Chand Ustad in the shape of Krishna's crown. Crafted in red and pink sandstone, its five-story facade contains 953 miniature lattice windows (jharokhas) creating Venturi cooling airflow. Part of the UNESCO World Heritage Walled City of Jaipur (2019). The public entrance is around the back courtyard, not the main street facade.",
    en_quick: [
      "Built in 1799 by Maharaja Sawai Pratap Singh; architect Lal Chand Ustad",
      "Five stories featuring 953 carved jharokha windows for natural cooling",
      "Entrance is located at the rear courtyard off Badi Chaupar",
    ],
    en_etiquette: [
      "For straight-on photos, use designated pedestrian zones or rooftop cafés — never stand in traffic",
    ],
    hi_script:
      "जयपुर की सबसे प्रसिद्ध पहचान हवा महल को 1799 में महाराजा सवाई प्रताप सिंह ने बनवाया था। इसकी पाँच मंज़िला गुलाबी दीवार में बनी 953 छोटी खिड़कियाँ (झरोखे) प्राकृतिक हवा के प्रवाह से महल को ठंडा रखती थीं और राजपरिवार की महिलाओं को बिना दिखे बाज़ार देखने का अवसर देती थीं।",
    hi_facts:
      "वास्तुकार लाल चंद उस्ताद द्वारा कृष्ण के मुकुट के आकार में निर्मित हवा महल लाल-गुलाबी बलुआ पत्थर से बना है और 2019 से यूनेस्को विश्व धरोहर जयपुर नगर का भाग है। प्रवेश पीछे के आँगन से है।",
    hi_quick: [
      "1799 में निर्मित, वास्तुकार लाल चंद उस्ताद",
      "953 जालीदार झरोखे प्राकृतिक शीतलता के लिए",
      "प्रवेश पीछे के दरवाज़े से",
    ],
    hi_etiquette: [
      "मुख्य सड़क पर यातायात के बीच खड़े होकर फ़ोटो न लें",
    ],
    source_label: "UNESCO World Heritage Centre — Jaipur City (#1605)",
    source_publisher: "UNESCO / Rajasthan Tourism",
    source_url: "https://whc.unesco.org/en/list/1605/",
  }),
  buildLandmark({
    id: "lm_jpr_02",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "jantar-mantar-jaipur",
    name: "Jantar Mantar Observatory",
    name_hi: "जंतर मंतर वेधशाला",
    lat: 26.9247,
    lng: 75.8245,
    radius_m: 80,
    category: "observatory",
    tags: ["history", "architecture"],
    visiting_hours: "Daily approx. 9:00 AM – 5:00 PM",
    entry_note: "Ticketed UNESCO World Heritage Site; local guides available",
    en_script:
      "Before telescopes ruled astronomy, Maharaja Sawai Jai Singh II built this stone science lab between 1727 and 1734. Look at the towering Vrihat Samrat Yantra — the world's largest stone sundial. Its triangular gnomon casts a shadow along the curved marble scale that tells local solar time down to about two seconds.",
    en_facts:
      "Jantar Mantar in Jaipur was completed in 1734 by Maharaja Sawai Jai Singh II and inscribed as a UNESCO World Heritage Site in 2010. It holds 19 monumental masonry astronomical instruments, led by the 27-meter-tall Vrihat Samrat Yantra (world's largest stone sundial), measuring solar time accurately to roughly 2 seconds.",
    en_quick: [
      "UNESCO World Heritage Site (2010); 19 masonry instruments",
      "Completed 1734 by Maharaja Sawai Jai Singh II",
      "Samrat Yantra sundial measures local solar time to ~2 seconds",
    ],
    en_etiquette: [
      "Stay behind cordons; never climb the marble curved scales",
    ],
    hi_script:
      "दूरबीनों से पहले के युग में महाराजा सवाई जय सिंह द्वितीय ने 1727–1734 के बीच पत्थरों की यह विशाल वेधशाला बनवाई। यहाँ खड़ा बृहत् सम्राट यंत्र दुनिया की सबसे बड़ी पत्थर की धूपघड़ी है, जिसकी छाया लगभग दो सेकंड की सटीकता तक स्थानीय सौर समय बताती है।",
    hi_facts:
      "2010 में यूनेस्को विश्व धरोहर घोषित जंतर मंतर में 19 खगोलीय यंत्र हैं, जिनमें 27 मीटर ऊँचा सम्राट यंत्र प्रमुख है।",
    hi_quick: [
      "2010 में यूनेस्को विश्व धरोहर स्थल",
      "19 खगोलीय पत्थर के यंत्र",
    ],
    hi_etiquette: [
      "संगमरमर के माप पैमानों पर न चढ़ें",
    ],
    source_label: "UNESCO World Heritage Centre — Jantar Mantar (#1338)",
    source_publisher: "UNESCO / Rajasthan Tourism",
    source_url: "https://whc.unesco.org/en/list/1338/",
  }),
  buildLandmark({
    id: "lm_jpr_03",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "city-palace-jaipur",
    name: "City Palace & Mubarak Mahal",
    name_hi: "सिटी पैलेस एवं मुबारक महल",
    lat: 26.9258,
    lng: 75.8237,
    radius_m: 85,
    category: "palace",
    tags: ["architecture", "history", "culture"],
    visiting_hours: "Daily approx. 9:30 AM – 5:00 PM",
    entry_note: "Ticketed royal museum; separate ticket for upper Chandra Mahal rooms",
    en_script:
      "You're standing at the heart of Jaipur's Vastu-planned walled city. Founded alongside the city in 1727, City Palace blends Rajput, Mughal, and later European styles. Don't miss the twin giant sterling-silver urns inside Diwan-i-Khas — each weighs over 340 kilograms and carried Ganga water to London for Maharaja Madho Singh II in 1902.",
    en_facts:
      "City Palace was established by Maharaja Sawai Jai Singh II beginning in 1727–1732. Courtyards include Mubarak Mahal (textile gallery), Diwan-i-Khas (housing two massive 340+ kg silver Gangajalis listed by Guinness World Records as the largest sterling silver vessels), and Pritam Niwas Chowk with its four seasonal painted gates.",
    en_quick: [
      "Established 1727–1732 by Sawai Jai Singh II",
      "Diwan-i-Khas holds two giant ~345 kg sterling-silver urns (1902)",
      "Famous Peacock Gate sits inside Pritam Niwas Chowk",
    ],
    en_etiquette: [
      "Part of Chandra Mahal remains a royal residence; respect restricted velvet ropes",
    ],
    hi_script:
      "सिटी पैलेस जयपुर के नियोजित शहर के केंद्र में 1727 में बसाया गया था। यहाँ दीवान-ए-ख़ास में रखे चाँदी के दो विशाल कलश देखिए — 340 किलो से अधिक वज़नी इन कलशों में महाराजा माधो सिंह द्वितीय 1902 में लंदन के लिए गंगाजल लेकर गए थे।",
    hi_facts:
      "सिटी पैलेस में मुबारक महल, दीवान-ए-ख़ास (विशाल चाँदी के गंगाजली कलश) और चार ऋतुओं को दर्शाने वाला प्रीतम निवास चौक प्रमुख हैं।",
    hi_quick: [
      "1727 से स्थापित राजपूत-मुग़ल महल परिसर",
      "प्रीतम निवास चौक का प्रसिद्ध मयूर द्वार",
    ],
    hi_etiquette: [
      "निजी शाही आवासीय हिस्सों में प्रवेश न करें",
    ],
    source_label: "Maharaja Sawai Man Singh II Museum & Rajasthan Tourism",
    source_publisher: "Rajasthan Tourism",
    source_url: "https://www.tourism.rajasthan.gov.in",
  }),
  buildLandmark({
    id: "lm_jpr_04",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "amber-fort",
    name: "Amber Fort (Amer Palace)",
    name_hi: "आमेर क़िला (आमेर महल)",
    lat: 26.9855,
    lng: 75.8513,
    radius_m: 110,
    category: "fort",
    tags: ["architecture", "history"],
    visiting_hours: "Daily approx. 8:00 AM – 5:30 PM; evening light show",
    entry_note: "Ticketed UNESCO Hill Fort; walk or jeep up recommended over elephant rides",
    en_script:
      "Crowning a rocky hill above Maota Lake, Amber Fort served as the Kachwaha Rajput capital before Jaipur was founded in 1727. Begun in 1592 by Raja Man Singh I, the palace shifts from rugged defensive walls outside to jewel-like courtyards inside — culminating in the Sheesh Mahal, where a single candle lights up thousands of hand-cut convex mirrors.",
    en_facts:
      "Inscribed as part of the Hill Forts of Rajasthan UNESCO World Heritage Site (2013). Construction of the current palace began in 1592 under Raja Man Singh I and was expanded by Mirza Raja Jai Singh I. Famous for Ganesh Pol, Diwan-i-Aam, and Sheesh Mahal (Mirror Palace) crafted with imported convex glass mosaics. Perched above Maota Lake, 11 km north of Jaipur.",
    en_quick: [
      "UNESCO Hill Forts of Rajasthan (2013); begun 1592 by Raja Man Singh I",
      "Sheesh Mahal glitters with thousands of angled mirror fragments",
      "Overlooks Maota Lake and fortified hills",
    ],
    en_etiquette: [
      "Consider walking the stone path or taking a licensed shuttle jeep instead of elephant rides",
    ],
    hi_script:
      "मावठा झील के ऊपर पहाड़ी पर बसा आमेर क़िला जयपुर बसने से पहले कछवाहा राजपूतों की राजधानी था। 1592 में राजा मान सिंह प्रथम द्वारा आरंभ इस दुर्ग का सबसे अद्भुत हिस्सा शीश महल है, जहाँ एक मोमबत्ती की रोशनी हज़ारों दर्पणों में चमक उठती है।",
    hi_facts:
      "2013 में यूनेस्को राजस्थान के पहाड़ी क़िलों में शामिल आमेर महल अपने गणेश पोल, दीवान-ए-आम और शीश महल के लिए विश्व प्रसिद्ध है।",
    hi_quick: [
      "2013 में यूनेस्को विश्व धरोहर पहाड़ी क़िला",
      "1592 में राजा मान सिंह प्रथम द्वारा प्रारंभ",
    ],
    hi_etiquette: [
      "पहाड़ी पर जाने के लिए पैदल मार्ग या पंजीकृत जीप चुनें",
    ],
    source_label: "UNESCO — Hill Forts of Rajasthan (#247)",
    source_publisher: "UNESCO / Rajasthan Tourism",
    source_url: "https://whc.unesco.org/en/list/247/",
  }),
  buildLandmark({
    id: "lm_jpr_05",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "panna-meena-ka-kund",
    name: "Panna Meena ka Kund (Stepwell)",
    name_hi: "पन्ना मीना का कुंड",
    lat: 26.9885,
    lng: 75.8511,
    radius_m: 65,
    category: "stepwell",
    tags: ["architecture", "history"],
    visiting_hours: "Daily approx. 7:00 AM – 6:00 PM",
    entry_note: "Free historic stepwell just behind Amber Fort",
    en_script:
      "Just minutes behind Amber Fort lies Panna Meena ka Kund — a symmetrical sixteenth-century rainwater stepwell. Its crisscrossing zigzag staircases descend eight levels into cool green water, once serving as both a community water bank and a shady gathering place during Rajasthan's blazing summers.",
    en_facts:
      "Sixteenth-century stepwell (baori) in Amer featuring striking symmetrical crisscross stairs and octagonal corner pavilions (chhatris) built to harvest monsoon rainwater. Visitors can admire and photograph it from the upper rim, though descending to the inner stairs is generally restricted by guards for safety.",
    en_quick: [
      "16th-century symmetrical rainwater harvesting stepwell (baori)",
      "Crisscross geometric staircases frame the cool basin below",
      "Easy 5-minute walk from Amber Fort's rear lane",
    ],
    en_etiquette: [
      "Stay behind rim rails and follow guard guidance — do not descend restricted steps",
    ],
    hi_script:
      "आमेर क़िले के ठीक पीछे 16वीं सदी का पन्ना मीना का कुंड अपनी सममित आड़ी-तिरछी सीढ़ियों के लिए प्रसिद्ध है। यह बावड़ी मानसून का पानी सहेजने और गर्मियों में ठंडे विश्राम स्थल के रूप में काम आती थी।",
    hi_facts:
      "आमेर में स्थित यह ऐतिहासिक बावड़ी आठ स्तरों में ज्यामितीय सीढ़ियों से सुसज्जित है। सुरक्षा कारणों से नीचे सीढ़ियों पर उतरना प्रायः प्रतिबंधित है।",
    hi_quick: [
      "16वीं सदी की सममित ज्यामितीय बावड़ी",
      "आमेर क़िले से 5 मिनट पैदल",
    ],
    hi_etiquette: [
      "सुरक्षा रेलिंग के पीछे से ही फ़ोटो लें",
    ],
    source_label: "Rajasthan Tourism — Amer Heritage Walk",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_06",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "nahargarh-fort",
    name: "Nahargarh Fort",
    name_hi: "नाहरगढ़ क़िला",
    lat: 26.9373,
    lng: 75.8155,
    radius_m: 90,
    category: "fort",
    tags: ["history", "architecture"],
    visiting_hours: "Daily approx. 10:00 AM – 5:30 PM (sunset deck later)",
    entry_note: "Ticketed monument overlooking the entire Pink City",
    en_script:
      "Perched high on the Aravalli ridge, Nahargarh Fort formed a defensive triad with Amber and Jaigarh above Jaipur. Built in 1734 by Sawai Jai Singh II, it never had to repel a major siege — instead it evolved into a breezy hilltop retreat housing Madhavendra Bhawan's twelve linked royal suites. At dusk the entire Pink City lights up below.",
    en_facts:
      "Built in 1734 by Maharaja Sawai Jai Singh II along the Aravalli ridge (originally called Sudershangarh) and expanded in 1868 by Sawai Ram Singh II with Madhavendra Bhawan — 12 interconnected suites designed so the king could visit each queen privately. Offers sweeping sunset views over Jaipur.",
    en_quick: [
      "Built 1734 on the Aravalli ridge overlooking Jaipur",
      "Madhavendra Bhawan (1868) links 12 royal suites via private corridors",
      "Best sunset panorama of the Pink City",
    ],
    en_etiquette: [
      "Arrange return transport before dusk as ridge roads darken quickly",
    ],
    hi_script:
      "अरावली की पहाड़ी पर स्थित नाहरगढ़ क़िला आमेर और जयगढ़ के साथ जयपुर की सुरक्षा श्रृंखला का हिस्सा था। 1734 में बने इस दुर्ग में माधवेंद्र भवन के बारह जुड़े हुए कक्ष और सूर्यास्त के समय पूरे गुलाबी शहर का अद्भुत दृश्य मिलता है।",
    hi_facts:
      "1734 में सवाई जय सिंह द्वितीय द्वारा निर्मित नाहरगढ़ क़िले का विस्तार 1868 में सवाई राम सिंह द्वितीय ने माधवेंद्र भवन के साथ किया।",
    hi_quick: [
      "1734 में अरावली पर निर्मित दुर्ग",
      "जयपुर के सूर्यास्त दृश्य के लिए सर्वश्रेष्ठ",
    ],
    hi_etiquette: [
      "शाम ढलने से पहले वापसी वाहन की व्यवस्था रखें",
    ],
    source_label: "Rajasthan Department of Archaeology & Museums",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_07",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "jaigarh-fort",
    name: "Jaigarh Fort & Jaivana Cannon",
    name_hi: "जयगढ़ क़िला एवं जयबाण तोप",
    lat: 26.9851,
    lng: 75.8456,
    radius_m: 95,
    category: "fort",
    tags: ["history", "architecture"],
    visiting_hours: "Daily approx. 9:00 AM – 4:30 PM",
    entry_note: "Ticketed fort connected to Amber via fortified ridge tunnels",
    en_script:
      "Standing sentinel high above Amber Palace, Jaigarh is Jaipur's classic military stronghold — built in 1726 with deep rainwater cisterns and cannon foundries. Its headline resident is Jaivana, a massive 50-ton wheeled cannon cast right here in 1720. According to local lore, it was test-fired only once.",
    en_facts:
      "Constructed in 1726 by Maharaja Sawai Jai Singh II to guard Amber Fort below, featuring massive stone ramparts, subterranean water reservoirs, and an ancient cannon foundry. Houses the Jaivana Cannon (cast 1720), famous as one of the world's largest wheeled cannons (~50 tons total).",
    en_quick: [
      "Built 1726 as Amber's fortified military guardian",
      "Home to the ~50-ton Jaivana wheeled cannon (cast 1720)",
      "Impressive rainwater harvesting cisterns & watchtowers",
    ],
    en_etiquette: [
      "Windy ridge — hold onto hats and scarves along outer ramparts",
    ],
    hi_script:
      "आमेर क़िले के ऊपर प्रहरी की तरह खड़ा जयगढ़ एक शुद्ध सैन्य दुर्ग है। 1726 में बने इस क़िले में 1720 में ढली विशाल 50 टन की 'जयबाण' तोप रखी है, जिसे दुनिया की सबसे बड़ी पहियों वाली तोपों में गिना जाता है।",
    hi_facts:
      "1726 में सवाई जय सिंह द्वितीय द्वारा निर्मित जयगढ़ अपनी तोप ढलाई कारखाने, जल संचय टैंकों और जयबाण तोप के लिए प्रसिद्ध है।",
    hi_quick: [
      "1726 में निर्मित आमेर का रक्षक दुर्ग",
      "50 टन की ऐतिहासिक जयबाण तोप",
    ],
    hi_etiquette: [
      "ऊँचे प्राचीर पर तेज़ हवा में टोपी/दुपट्टे का ध्यान रखें",
    ],
    source_label: "Jaigarh Fort Heritage Trust",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_08",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "jal-mahal",
    name: "Jal Mahal (Water Palace)",
    name_hi: "जल महल",
    lat: 26.9535,
    lng: 75.8461,
    radius_m: 95,
    category: "palace",
    tags: ["architecture", "history"],
    visiting_hours: "Promenade open 24 hours (palace interior closed to public)",
    entry_note: "Free lakeside promenade on the road to Amber",
    en_script:
      "Floating calmly in Man Sagar Lake, Jal Mahal looks like a single delicate pavilion — yet four full floors lie hidden beneath the water when the lake is full. Built and later renovated in the eighteenth century as a royal duck-hunting lodge, its sandstone reflection glows gold right after sunrise.",
    en_facts:
      "Jal Mahal stands in the middle of Man Sagar Lake on the Amer road. Five stories tall in red sandstone, with four stories typically submerged below lake level. Remodeled in the 18th century by Maharaja Jai Singh II. The interior is closed to visitors, though the lakeside promenade offers clear views and birdwatching.",
    en_quick: [
      "Five-story sandstone palace with four stories below waterline",
      "Stands inside Man Sagar Lake on the route to Amber Fort",
      "Interior closed; free scenic lakeside promenade",
    ],
    en_etiquette: [
      "Avoid tossing food into Man Sagar Lake to protect water quality",
    ],
    hi_script:
      "मानसागर झील के बीच तैरता सा दिखने वाला जल महल वास्तव में पाँच मंज़िला है — इसकी चार मंज़िलें झील के पानी में डूबी रहती हैं। 18वीं सदी में सवाई जय सिंह द्वितीय द्वारा संवारे गए इस महल का दृश्य सूर्योदय पर अद्भुत लगता है।",
    hi_facts:
      "जल महल मानसागर झील के मध्य स्थित है। इसके भीतर प्रवेश बंद है, परंतु किनारे की पाल से सुंदर दृश्य और पक्षी देखे जा सकते हैं।",
    hi_quick: [
      "5 मंज़िलों में से 4 पानी के भीतर",
      "आमेर मार्ग पर निःशुल्क झील किनारा",
    ],
    hi_etiquette: [
      "झील में खाना या प्लास्टिक न फेंकें",
    ],
    source_label: "Rajasthan Tourism — Jal Mahal",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_09",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "albert-hall-museum",
    name: "Albert Hall Museum (Central Museum)",
    name_hi: "अल्बर्ट हॉल संग्रहालय",
    lat: 26.9116,
    lng: 75.8195,
    radius_m: 85,
    category: "museum",
    tags: ["architecture", "history", "culture"],
    visiting_hours: "Daily approx. 9:00 AM – 5:00 PM & evening lighting (7–10 PM)",
    entry_note: "Ticketed state museum inside Ram Niwas Garden",
    en_script:
      "Framed by Ram Niwas Garden, Albert Hall is Rajasthan's oldest state museum — a glowing Indo-Saracenic landmark opened in 1887. Inside, you can walk past historic Persian carpets, delicate blue pottery, miniature paintings, ivory carvings, and even an Egyptian mummy named Tutu. Return after dark to watch its facade lit in changing colors.",
    en_facts:
      "Designed by Sir Samuel Swinton Jacob in Indo-Saracenic style, foundation laid in 1876 (honoring the visit of Prince Albert Edward) and opened to the public as a museum in 1887. Houses 16+ galleries spanning carpets, miniature paintings, armor, Jaipur blue pottery, metalwork, and an ancient Egyptian mummy.",
    en_quick: [
      "Oldest museum in Rajasthan (opened 1887)",
      "Indo-Saracenic masterpiece by Sir Samuel Swinton Jacob",
      "Spectacular evening illumination after sunset",
    ],
    en_etiquette: [
      "Do not feed pigeons in the traffic zone directly outside the steps",
    ],
    hi_script:
      "राम निवास बाग़ में स्थित अल्बर्ट हॉल राजस्थान का सबसे पुराना संग्रहालय है, जो 1887 में खुला। इंडो-सारसेनिक शैली की इस भव्य इमारत में फ़ारसी कालीन, जयपुर की ब्लू पॉटरी, अस्त्र-शस्त्र और प्राचीन मिस्र की ममी सुरक्षित है।",
    hi_facts:
      "सर सैमुअल स्विंटन जैकब द्वारा डिज़ाइन अल्बर्ट हॉल 1887 में आम जनता के लिए खुला। रात में इसकी रोशनी विशेष आकर्षण होती है।",
    hi_quick: [
      "राजस्थान का सबसे पुराना संग्रहालय (1887)",
      "शाम की रोशनी में बेहद आकर्षक",
    ],
    hi_etiquette: [
      "सड़क के बीच कबूतरों को दाना न डालें",
    ],
    source_label: "Department of Archaeology & Museums, Rajasthan",
    source_publisher: "Government of Rajasthan",
  }),
  buildLandmark({
    id: "lm_jpr_10",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "govind-dev-ji-temple",
    name: "Govind Dev Ji Temple",
    name_hi: "गोविंद देव जी मंदिर",
    lat: 26.9287,
    lng: 75.8242,
    radius_m: 70,
    category: "temple",
    tags: ["spirituality", "culture"],
    visiting_hours: "Seven short daily darshan/jhanki slots from ~4:30 AM – 9:30 PM",
    entry_note: "Free entry; check jhanki timings so doors are open",
    en_script:
      "Directly aligned with the royal windows of City Palace stands Govind Dev Ji Temple — the spiritual heart of Jaipur. Maharaja Sawai Jai Singh II brought the revered Krishna idol from Vrindavan in the eighteenth century so he could see the temple spire straight from his palace bedroom. Seven lively devotional darshans fill the pillared hall with kirtan every day.",
    en_facts:
      "Located in Jai Niwas Garden inside the City Palace precinct, dedicated to Lord Krishna (Govind Dev Ji). The deity was moved from Vrindavan under Sawai Jai Singh II in the early 18th century. Notice the flat European-influenced open hall ceiling, built so crowds enjoy unobstructed views during seven daily jhankis.",
    en_quick: [
      "Spiritual heart of Jaipur, aligned with City Palace's Chandra Mahal",
      "Deity brought from Vrindavan in the 18th century",
      "Seven scheduled darshan ('jhanki') slots daily",
    ],
    en_etiquette: [
      "Dress modestly; avoid flash photos during prayers",
    ],
    hi_script:
      "सिटी पैलेस के ठीक सीध में स्थित गोविंद देव जी मंदिर जयपुर की आस्था का केंद्र है। 18वीं सदी में सवाई जय सिंह द्वितीय ने वृंदावन से इस श्रीकृष्ण विग्रह को यहाँ स्थापित किया। दिन में सात बार होने वाली झाँकियों में भजन-कीर्तन से पूरा प्रांगण गूँज उठता है।",
    hi_facts:
      "जय निवास उद्यान स्थित गोविंद देव जी मंदिर में प्रतिदिन सात निर्धारित झाँकी दर्शन होते हैं।",
    hi_quick: [
      "जयपुर का प्रमुख श्रीकृष्ण मंदिर",
      "प्रतिदिन सात झाँकी दर्शन",
    ],
    hi_etiquette: [
      "दर्शन समय देखकर पहुँचें और शालीन वस्त्र पहनें",
    ],
    source_label: "Rajasthan Tourism Spiritual Trails",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_11",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "johari-bazaar",
    name: "Johari Bazaar",
    name_hi: "जौहरी बाज़ार",
    lat: 26.9191,
    lng: 75.8259,
    radius_m: 85,
    category: "market",
    tags: ["culture", "food"],
    visiting_hours: "Mon–Sat approx. 10:30 AM – 8:30 PM",
    entry_note: "Pink-painted arcaded heritage market",
    en_script:
      "Step beneath the uniform terracotta-pink arcades of Johari Bazaar — literally the 'Jewelers' Market.' Jaipur earned global fame for Kundan and Meenakari gemstone craft, and the city's historic grid was painted terracotta pink in 1876 to welcome the Prince of Wales, giving Jaipur its enduring nickname. Follow the scent of hot pyaaz kachori and jalebi at tea time.",
    en_facts:
      "One of Jaipur's oldest original planned bazaars laid out south of Badi Chaupar. Famous for Kundan-Meenakari jewelry, precious/semi-precious gemstones, bandhani textiles, and classic street snacks like pyaaz kachori and lassi. Part of the 2019 UNESCO Walled City heritage area.",
    en_quick: [
      "Historic market for Kundan, Meenakari jewelry, and bandhani silk",
      "Terracotta-pink facade tradition popularized in 1876",
      "Famous stops for pyaaz kachori and mawa kachori",
    ],
    en_etiquette: [
      "Request gemological certificates before buying high-value gemstones",
    ],
    hi_script:
      "जौहरी बाज़ार जयपुर के सबसे पुराने नियोजित बाज़ारों में से एक है, जो कुंदन-मीनाकारी आभूषणों और रंगीन बंधेज वस्त्रों के लिए प्रसिद्ध है। 1876 में प्रिंस ऑफ़ वेल्स के स्वागत में बाज़ारों को गुलाबी-गेरुआ रंग में रँगा गया — तभी से यह 'गुलाबी नगर' कहलाया।",
    hi_facts:
      "बड़ी चौपड़ से दक्षिण में स्थित जौहरी बाज़ार यूनेस्को विश्व धरोहर परकोटा क्षेत्र का हिस्सा है और रत्न-आभूषण व प्याज़ कचौड़ी के लिए जाना जाता है।",
    hi_quick: [
      "कुंदन-मीनाकारी और रत्न आभूषण केंद्र",
      "1876 से गुलाबी नगर की पहचान",
    ],
    hi_etiquette: [
      "महँगे रत्न ख़रीदते समय प्रमाणपत्र अवश्य लें",
    ],
    source_label: "UNESCO Jaipur Walled City Dossier",
    source_publisher: "UNESCO / Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_12",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "bapu-bazaar",
    name: "Bapu Bazaar",
    name_hi: "बापू बाज़ार",
    lat: 26.9158,
    lng: 75.8211,
    radius_m: 85,
    category: "market",
    tags: ["culture", "food"],
    visiting_hours: "Daily approx. 10:30 AM – 8:30 PM",
    entry_note: "Lively walkable textile & jutti shopping lane",
    en_script:
      "Right next to Sanganeri Gate stretches Bapu Bazaar — Jaipur's go-to arcade for breezy block-printed cottons, lightweight Jaipuri quilts, leather mojari shoes, and lac bangles. It's relaxed and colorful, ideal for an unhurried afternoon walk capped off with kulhad lassi.",
    en_facts:
      "Bapu Bazaar is a central pink-walled market street running between Sanganeri Gate and New Gate. Celebrated for Rajasthani block-print (Sanganeri/Bagru) fabrics, lightweight razai quilts, leather mojaris (juttis), and handcrafted lac bangles.",
    en_quick: [
      "Hub for Sanganeri block prints, Jaipuri razai quilts & mojaris",
      "Uniform terracotta-pink colonnaded facades",
      "Easy stroll from Albert Hall or Hawa Mahal",
    ],
    en_etiquette: [
      "Check cotton weave density and natural indigo dye transfer before purchasing",
    ],
    hi_script:
      "सांगानेरी गेट से लगा बापू बाज़ार ब्लॉक-प्रिंट सूती कपड़ों, हल्की जयपुरी रज़ाइयों, चमड़े की मोजरियों और लाख की चूड़ियों के लिए सबसे लोकप्रिय बाज़ार है।",
    hi_facts:
      "बापू बाज़ार सांगानेरी/बगरू ब्लॉक प्रिंट, पारंपरिक जूतों और हस्तनिर्मित वस्तुओं का प्रमुख केंद्र है।",
    hi_quick: [
      "ब्लॉक प्रिंट, रज़ाई और मोजरी का केंद्र",
      "अल्बर्ट हॉल और हवा महल के नज़दीक",
    ],
    hi_etiquette: [
      "ख़रीदारी में विनम्रता से भाव-तोल करें",
    ],
    source_label: "Rajasthan Tourism Shopping Guide",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_13",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "patrika-gate",
    name: "Patrika Gate (Jawahar Circle)",
    name_hi: "पत्रिका गेट (जवाहर सर्कल)",
    lat: 26.8421,
    lng: 75.8027,
    radius_m: 85,
    category: "monument",
    tags: ["architecture", "culture"],
    visiting_hours: "Open 24 hours (soft morning & evening light)",
    entry_note: "Free monumental painted gateway near Jaipur Airport",
    en_script:
      "Rising at Jawahar Circle, Patrika Gate is the modern ninth gate of Jaipur — designed to showcase the heritage of all regions of Rajasthan under one vibrant arcade. Every pillar and ceiling arch is hand-painted with miniature-style panels celebrating Jaipur, Shekhawati, Marwar, and Mewar.",
    en_facts:
      "Inaugurated in the late 2010s at Jawahar Circle in southern Jaipur, Patrika Gate symbolically honors Jaipur's traditional eight historic walled gates as its 'ninth gate.' Hand-painted murals depict Rajasthani architecture, wildlife, and regional festivals.",
    en_quick: [
      "Symbolic ninth gate of Jaipur at Jawahar Circle",
      "Hand-painted ceilings showcase regional Rajasthani styles",
      "Located conveniently along the route to Jaipur Airport",
    ],
    en_etiquette: [
      "Arrive early morning to enjoy peaceful acoustics beneath the arches",
    ],
    hi_script:
      "जवाहर सर्कल पर बना पत्रिका गेट जयपुर का आधुनिक 'नौवाँ द्वार' माना जाता है। इसकी हर मेहराब और छत पर राजस्थान के सभी क्षेत्रों — मेवाड़, मारवाड़, शेखावाटी और जयपुर — की कलाकृतियाँ हाथ से चित्रित की गई हैं।",
    hi_facts:
      "दक्षिणी जयपुर के जवाहर सर्कल पर स्थित पत्रिका गेट निःशुल्क सार्वजनिक स्मारक है और जयपुर हवाई अड्डे के निकट है।",
    hi_quick: [
      "जयपुर का प्रतीकात्मक नौवाँ द्वार",
      "हाथ से चित्रित रंगीन मेहराबें",
    ],
    hi_etiquette: [
      "शांत अनुभव के लिए प्रातःकाल आएँ",
    ],
    source_label: "Jaipur Civic Heritage Guide",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_14",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "birla-mandir-jaipur",
    name: "Birla Mandir (Laxmi Narayan Temple)",
    name_hi: "बिड़ला मंदिर (लक्ष्मी नारायण मंदिर)",
    lat: 26.8921,
    lng: 75.8154,
    radius_m: 80,
    category: "temple",
    tags: ["spirituality", "architecture"],
    visiting_hours: "Daily approx. 6:30 AM – 12:00 PM & 3:00 PM – 9:00 PM",
    entry_note: "Free entry; white Makrana marble beneath Moti Dungri hill",
    en_script:
      "Glowing bright white beneath Moti Dungri hill, Jaipur's Birla Mandir was completed in 1988 entirely from Makrana marble. Notice how its three domes symbolize three major paths of faith, while outer carvings depict philosophers and saints from around the world — from Socrates and Confucius to Buddha and Guru Nanak.",
    en_facts:
      "Built by the B.M. Birla Foundation and consecrated in 1988 below Moti Dungri Fort. Dedicated to Lord Vishnu (Narayan) and Goddess Lakshmi. Its three marble domes reflect India's diverse spiritual heritage, and exterior bas-reliefs include global thinkers alongside Hindu epics.",
    en_quick: [
      "Pure white Makrana marble temple consecrated in 1988",
      "Three domes symbolize major religious traditions",
      "Exterior reliefs depict global philosophers & saints",
    ],
    en_etiquette: [
      "Remove footwear at the bottom counter; calm voices inside the marble hall",
    ],
    hi_script:
      "मोती डूंगरी पहाड़ी की तलहटी में स्थित बिड़ला मंदिर 1988 में सफ़ेद मकराना संगमरमर से तैयार हुआ। इसके तीन गुंबद विभिन्न आस्थाओं का प्रतीक हैं और बाहरी दीवारों पर बुद्ध, सुकरात, कन्फ्यूशियस और गुरु नानक जैसे विचारकों की आकृतियाँ उकेरी गई हैं।",
    hi_facts:
      "1988 में निर्मित यह लक्ष्मी-नारायण मंदिर अपनी शांत संगमरमर शिल्पकला और रात्रि प्रकाश व्यवस्था के लिए लोकप्रिय है।",
    hi_quick: [
      "1988 में मकराना संगमरमर से निर्मित",
      "तीन गुंबद सर्वधर्म प्रतीक",
    ],
    hi_etiquette: [
      "जूते बाहर उतारकर शांत भाव से दर्शन करें",
    ],
    source_label: "Rajasthan Tourism — Jaipur Temples",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_15",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "galtaji-temple",
    name: "Galtaji Temple (Monkey Temple)",
    name_hi: "गलताजी मंदिर",
    lat: 26.9171,
    lng: 75.8548,
    radius_m: 90,
    category: "temple",
    tags: ["spirituality", "history", "architecture"],
    visiting_hours: "Daily approx. sunrise to sunset",
    entry_note: "Free entry; nestled in narrow Aravalli hill pass",
    en_script:
      "Set deep inside a dramatic cleft in the Aravalli hills east of Jaipur, Galtaji is a centuries-old Hindu pilgrimage complex centered around natural spring-fed water tanks called kunds. Pink sandstone pavilions cling to the rocky ravine — and lively troops of macaques and langurs give it its playful nickname, the Monkey Temple.",
    en_facts:
      "Galtaji is an ancient pilgrimage site developed largely in the 18th century by Diwan Rao Kriparam. Seven natural spring-fed kunds fill stepped sandstone basins nestled between rocky cliffs, notably Galta Kund and Suraj Kund.",
    en_quick: [
      "18th-century pink sandstone pilgrimage complex in a hill ravine",
      "Fed by natural mountain springs across seven stepped kunds",
      "Offers calm sunrise views from the upper Sun Temple ridge",
    ],
    en_etiquette: [
      "Keep snacks, water bottles, and sunglasses tucked away around monkeys",
    ],
    hi_script:
      "अरावली पहाड़ियों की संकरी घाटी में बसा गलताजी 18वीं सदी का प्राचीन तीर्थ है, जहाँ पहाड़ी झरनों से सात पवित्र कुंड भरते हैं। चट्टानों के बीच बने गुलाबी मंदिरों और यहाँ बड़ी संख्या में रहने वाले बंदरों के कारण यह बेहद चर्चित है।",
    hi_facts:
      "दीवान राव कृपाराम द्वारा 18वीं सदी में विकसित गलताजी में गलता कुंड और सूर्य मंदिर प्रमुख हैं।",
    hi_quick: [
      "प्राकृतिक झरनों से भरे सात कुंड",
      "पूर्वी अरावली की सुंदर पहाड़ी घाटी",
    ],
    hi_etiquette: [
      "बंदरों से चश्मा व खाने की चीज़ें बैग में सुरक्षित रखें",
    ],
    source_label: "Rajasthan Tourism — Galtaji",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_16",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "gaitore-ki-chhatriyan",
    name: "Gaitore ki Chhatriyan (Royal Cenotaphs)",
    name_hi: "गैटोर की छतरियाँ",
    lat: 26.9416,
    lng: 75.8339,
    radius_m: 80,
    category: "monument",
    tags: ["architecture", "history"],
    visiting_hours: "Daily approx. 9:30 AM – 5:00 PM",
    entry_note: "Nominal ticket; peaceful marble pavilions under Nahargarh cliffs",
    en_script:
      "Tucked quietly at the foot of Nahargarh's rugged cliffs, Gaitore holds the carved marble cenotaphs of Jaipur's Kachwaha rulers. Each domed pavilion marks a royal cremation site — notice Maharaja Sawai Jai Singh II's cenotaph, supported by twenty intricately sculpted marble pillars depicting musicians, battles, and peacocks.",
    en_facts:
      "Gaitore (Gaitore ki Chhatriyan) is the royal cremation ground of Jaipur's Kachwaha dynasty starting with Maharaja Sawai Jai Singh II (founder of Jaipur). Its finely carved white marble and sandstone domed chhatris sit peacefully below Nahargarh Fort.",
    en_quick: [
      "Royal marble cenotaphs of Jaipur's Kachwaha Maharajas",
      "Sawai Jai Singh II's pavilion features 20 sculpted pillars",
      "Remarkably serene alternative to busier fort sites",
    ],
    en_etiquette: [
      "Walk gently around historic marble plinths — this is a memorial site",
    ],
    hi_script:
      "नाहरगढ़ की चट्टानों के नीचे शांत घाटी में स्थित गैटोर की छतरियाँ जयपुर के कछवाहा राजाओं के संगमरमर के स्मारक हैं। इनमें सवाई जय सिंह द्वितीय की बीस नक्काशीदार स्तंभों वाली छतरी शिल्पकला का उत्कृष्ट नमूना है।",
    hi_facts:
      "गैटोर जयपुर के राजघराने का ऐतिहासिक स्मारक स्थल है, जहाँ शिल्प-समृद्ध संगमरमर और बलुआ पत्थर की छतरियाँ हैं।",
    hi_quick: [
      "कछवाहा राजवंश की संगमरमर छतरियाँ",
      "बेहद शांत और कम भीड़ वाला स्थल",
    ],
    hi_etiquette: [
      "स्मारक स्थल की शांति और गरिमा बनाए रखें",
    ],
    source_label: "Rajasthan Tourism — Gaitore",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_17",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "sisodia-rani-garden",
    name: "Sisodia Rani ka Bagh",
    name_hi: "सिसोदिया रानी का बाग़",
    lat: 26.9061,
    lng: 75.8628,
    radius_m: 85,
    category: "garden",
    tags: ["culture", "architecture", "history"],
    visiting_hours: "Daily approx. 8:00 AM – 5:00 PM",
    entry_note: "Nominal ticket on Agra Road",
    en_script:
      "Built in 1728 as a cool hillside escape for Queen Sisodia of Udaipur, this tiered Mughal-style pleasure garden rises along stone fountains, painted pavilions, and fragrant flowering beds. Murals inside the arcades illustrate playful stories of Radha and Krishna amidst peacocks and monsoon clouds.",
    en_facts:
      "Constructed in 1728 by Maharaja Sawai Jai Singh II for his second queen, a princess of the Sisodia clan of Mewar (Udaipur). Features multi-level terraced charbagh layouts, fountains, water channels, and painted pavilion murals depicting the Radha-Krishna legends.",
    en_quick: [
      "Built in 1728 for Queen Sisodia of Mewar",
      "Tiered charbagh garden with fountains and murals",
      "Especially green during and right after monsoon",
    ],
    en_etiquette: [
      "Stay off painted wall frescoes inside the upper pavilions",
    ],
    hi_script:
      "1728 में महाराजा सवाई जय सिंह द्वितीय ने मेवाड़ की सिसोदिया रानी के लिए यह सीढ़ीदार उद्यान बनवाया था। यहाँ फ़व्वारों और जल नहरों के साथ राधा-कृष्ण के सुंदर भित्ति चित्रों से सजी छतरियाँ मन मोह लेती हैं।",
    hi_facts:
      "1728 में निर्मित सिसोदिया रानी का बाग़ आगरा रोड पर स्थित एक शांत सीढ़ीदार चारबाग़ उद्यान है।",
    hi_quick: [
      "1728 में निर्मित सीढ़ीदार उद्यान",
      "राधा-कृष्ण भित्ति चित्रों से सजी बारादरी",
    ],
    hi_etiquette: [
      "भित्ति चित्रों को हाथ न लगाएँ",
    ],
    source_label: "Rajasthan Tourism Gardens",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_18",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "isralat-sargasuli",
    name: "Isar Lat (Sargasuli Tower)",
    name_hi: "ईसर लाट (सरगासूली)",
    lat: 26.9219,
    lng: 75.8211,
    radius_m: 65,
    category: "monument",
    tags: ["architecture", "history"],
    visiting_hours: "Daily approx. 9:00 AM – 4:30 PM",
    entry_note: "Nominal ticket near Tripolia Bazaar",
    en_script:
      "Rising seven stories above Tripolia Bazaar, Isar Lat — nicknamed Sargasuli, the 'Heaven-Piercing Minaret' — was built in 1749 by Maharaja Sawai Ishwari Singh to commemorate his victory in the Battle of Bagru. Climb its narrow winding ramp for a bird's-eye look straight down Jaipur's crisp pink grid streets.",
    en_facts:
      "Built in 1749 CE by Maharaja Sawai Ishwari Singh near Tripolia Gate. The seven-story octagonal victory tower combines Rajput and Mughal styling; a spiral inner ramp (no steep steps) leads to the top balcony overlooking the entire walled city grid.",
    en_quick: [
      "Seven-story octagonal victory tower built in 1749",
      "Smooth spiral inner ramp — no narrow stairs",
      "360° rooftop view of Jaipur's Vastu grid layout",
    ],
    en_etiquette: [
      "The inner ramp gets narrow; use caution if claustrophobic",
    ],
    hi_script:
      "त्रिपोलिया बाज़ार के पास सात मंज़िला ईसर लाट को 1749 में महाराजा ईश्वरी सिंह ने विजय स्तंभ के रूप में बनवाया था। इसकी घुमावदार चढ़ाई से ऊपर पहुँचकर जयपुर की चौड़ी गुलाबी सड़कों का शानदार विहंगम दृश्य दिखता है।",
    hi_facts:
      "1749 में निर्मित सरगासूली (ईसर लाट) सात मंज़िल की अष्टकोणीय मीनार है।",
    hi_quick: [
      "1749 में निर्मित 7 मंज़िला विजय स्तंभ",
      "परकोटे का 360° दृश्य",
    ],
    hi_etiquette: [
      "अंदर का मार्ग संकरा है — संभलकर चढ़ें",
    ],
    source_label: "Rajasthan Archaeology — Tripolia Monuments",
    source_publisher: "Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_19",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "badi-chaupar",
    name: "Badi Chaupar Historic Square",
    name_hi: "बड़ी चौपड़",
    lat: 26.9235,
    lng: 75.8266,
    radius_m: 75,
    category: "market",
    tags: ["history", "architecture", "food"],
    visiting_hours: "Open 24 hours; Jaipur Metro underground station below",
    entry_note: "Pedestrian crossroads linking Hawa Mahal, Johari & Tripolia",
    en_script:
      "You're standing at one of India's great eighteenth-century urban design nodes: Badi Chaupar. Jaipur's architect Vidyadhar Bhattacharya laid out three grand public squares — chaupars — to serve both as civic markets and giant rainwater cisterns. Today it links Hawa Mahal, Johari Bazaar, and Jaipur's modern underground metro.",
    en_facts:
      "Badi Chaupar is the central eastern square of Jaipur's 1727 grid plan designed by Vidyadhar Bhattacharya under Sawai Jai Singh II. Historically housed stepped central water kunds fed by underground masonry channels from Nahargarh hills, restored recently alongside the Jaipur Metro station.",
    en_quick: [
      "Part of Vidyadhar Bhattacharya's 1727 Vastu grid plan",
      "Historically combined public market square with water-harvesting kund",
      "Walkable link between Hawa Mahal, Johari Bazaar & City Palace",
    ],
    en_etiquette: [
      "Use marked zebra crossings and pedestrian plazas around the central fountain",
    ],
    hi_script:
      "आप 18वीं सदी के अद्भुत नगर नियोजन के केंद्र बड़ी चौपड़ पर खड़े हैं। वास्तुकार विद्याधर भट्टाचार्य ने 1727 में ऐसी चौपड़ें बनाईं जो बाज़ार और प्राचीन जल संचय कुंड — दोनों का काम करती थीं। आज यहाँ से हवा महल और जौहरी बाज़ार पैदल कुछ ही मिनट दूर हैं।",
    hi_facts:
      "सवाई जय सिंह द्वितीय और विद्याधर भट्टाचार्य की नगर योजना के प्रमुख चौकों में से एक बड़ी चौपड़ अब जयपुर मेट्रो से भी जुड़ा है।",
    hi_quick: [
      "1727 की वास्तु नगर योजना का प्रमुख चौक",
      "प्राचीन जल कुंड और आधुनिक मेट्रो का संगम",
    ],
    hi_etiquette: [
      "केवल पैदल पथ व ज़ेबरा क्रॉसिंग से सड़क पार करें",
    ],
    source_label: "UNESCO Jaipur Urban Plan Record",
    source_publisher: "UNESCO / Rajasthan Tourism",
  }),
  buildLandmark({
    id: "lm_jpr_20",
    city_id: "city_jaipur",
    city_slug: "jaipur",
    slug: "jawahar-kala-kendra",
    name: "Jawahar Kala Kendra (Charles Correa)",
    name_hi: "जवाहर कला केंद्र",
    lat: 26.8768,
    lng: 75.8091,
    radius_m: 85,
    category: "museum",
    tags: ["architecture", "culture", "food"],
    visiting_hours: "Daily approx. 9:30 AM – 9:00 PM (galleries close earlier)",
    entry_note: "Free entry to courtyards, cafés & rotating art exhibits",
    en_script:
      "For a brilliant modern conversation with Jaipur's past, step inside Jawahar Kala Kendra. Designed by celebrated Indian architect Charles Correa and completed in 1991, its nine red sandstone squares mirror the exact Navagraha — nine-planet Vastu plan — that inspired Maharaja Jai Singh's original city grid. Browse rotating craft shows or relax with filter coffee under the courtyard shade.",
    en_facts:
      "Jawahar Kala Kendra (JKK) is a multi-arts center designed by architect Charles Correa (1986–1991). Its plan translates the ancient Navagraha Vastu Purusha Mandala — nine cosmic squares matching the original plan of Jaipur — into red Dholpur sandstone walls inlaid with marble planetary symbols. Hosts theater, folk music, craft bazaars, and art exhibitions.",
    en_quick: [
      "Modernist arts center designed by Charles Correa (completed 1991)",
      "Plan echoes Jaipur's original nine-square Navagraha Vastu grid",
      "Free public courtyards, library, theater, and craft fairs",
    ],
    en_etiquette: [
      "Ask staff before sketching or photographing inside contemporary gallery shows",
    ],
    hi_script:
      "जवाहर कला केंद्र जयपुर की परंपरा और आधुनिक स्थापत्य का शानदार संवाद है। प्रसिद्ध वास्तुकार चार्ल्स कोरिया द्वारा 1991 में डिज़ाइन किए गए इस केंद्र के नौ लाल बलुआ पत्थर के खंड उसी नवग्रह वास्तु मंडल पर आधारित हैं जिस पर 1727 में जयपुर बसाया गया था।",
    hi_facts:
      "चार्ल्स कोरिया की कृति जवाहर कला केंद्र (1991) रंगमंच, कला प्रदर्शनियों, लोक संगीत और शिल्प मेलों का जीवंत केंद्र है।",
    hi_quick: [
      "चार्ल्स कोरिया द्वारा 1991 में डिज़ाइन",
      "नवग्रह वास्तु मंडल पर आधारित 9 खंड",
    ],
    hi_etiquette: [
      "प्रदर्शनियों के अंदर फ़ोटो लेने से पहले अनुमति जाँचें",
    ],
    source_label: "Jawahar Kala Kendra Official Archive",
    source_publisher: "Government of Rajasthan",
    source_url: "https://jkk.artandculture.rajasthan.gov.in",
  }),
];
