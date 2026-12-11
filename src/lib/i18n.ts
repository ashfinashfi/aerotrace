export type LangCode = "EN" | "HI" | "BN" | "TA" | "MR" | "ML";

export const LANGUAGES: { code: LangCode; label: string; nativeName: string }[] = [
  { code: "EN", label: "English (EN)", nativeName: "English" },
  { code: "HI", label: "हिन्दी (HI)", nativeName: "हिन्दी" },
  { code: "BN", label: "বাংলা (BN)", nativeName: "বাংলা" },
  { code: "TA", label: "தமிழ் (TA)", nativeName: "தமிழ்" },
  { code: "MR", label: "मराठी (MR)", nativeName: "मराठी" },
  { code: "ML", label: "മലയാളം (ML)", nativeName: "മലയാളം" },
];

export interface UiStrings {
  overview: string;
  savedCities: string;
  aiHistory: string;
  telemetryTitle: string;
  refresh: string;
  saveCity: string;
  compare: string;
  searchCity: string;
  kpiAqi: string;
  kpiPm25: string;
  kpiWind: string;
  kpiDominant: string;
  trendSubtitle: string;
  pollutantMixTitle: string;
  heatmapTitle: string;
  pollutionRoseTitle: string;
  sourceAttributionTitle: string;
  policyWeatherTitle: string;
  healthGuidanceTitle: string;
  briefTitle: string;
  investigateBtn: string;
  analyzingBtn: string;
  regenerateInLang: string;
  pinnedLocations: string;
  landingStory: string;
  signIn: string;
  signOut: string;
  signInToSave: string;
  shareReport: string;
  exportCsv: string;
  exportJson: string;
  compareStripLabel: string;
  chartView48h: string;
  chartView7d: string;
  chartViewForecast24h: string;
  chartCompareRaw: string;
  chartCompareNormalized: string;
  personaGeneral: string;
  personaSensitive: string;
  personaExercise: string;
  personaSchools: string;
  measuredVsModelledTitle: string;
  stationsTitle: string;
  firmsTitle: string;
  grapTitle: string;
  heatmapLegendLow: string;
  heatmapLegendHigh: string;
  emptySavedCitiesGuest: string;
  emptySavedCitiesAuth: string;
  emptyHistoryGuest: string;
  emptyHistoryAuth: string;
  aiModeAuto: string;
  aiModeFast: string;
  aiModeWeb: string;
  aiModeDeep: string;
  aiPresets: [string, string, string, string];
}

const STRINGS: Record<LangCode, UiStrings> = {
  EN: {
    overview: "Overview",
    savedCities: "Saved Cities",
    aiHistory: "AI History",
    telemetryTitle: "Atmospheric Telemetry",
    refresh: "Refresh",
    saveCity: "Save City",
    compare: "Compare",
    searchCity: "Search city...",
    kpiAqi: "Air Quality Index (US AQI)",
    kpiPm25: "Fine Particles (PM2.5)",
    kpiWind: "Wind Speed & Direction",
    kpiDominant: "Main Pollution Driver",
    trendSubtitle:
      "Bars show particle levels vs. the green WHO safe line (15 µg/m³). Blue line shows wind speed.",
    pollutantMixTitle: "What’s in the Air (Pollutant Mix)",
    heatmapTitle: "Best & Worst Hours (7-Day Hourly US AQI)",
    pollutionRoseTitle: "Where Pollution Blows From (Wind Rose)",
    sourceAttributionTitle: "Probable Source Attribution",
    policyWeatherTitle: "Local Policy & Weather Advisories",
    healthGuidanceTitle: "Actionable Health & Exposure Guidance",
    briefTitle: "AeroTrace AI Assistant",
    investigateBtn: "Send",
    analyzingBtn: "Thinking...",
    regenerateInLang: "Translate Last Reply to English",
    pinnedLocations: "Pinned Locations",
    landingStory: "Landing Story",
    signIn: "Sign in",
    signOut: "Sign out",
    signInToSave: "Sign in to Save",
    shareReport: "Share Report",
    exportCsv: "Export CSV",
    exportJson: "Export JSON",
    compareStripLabel: "City Comparison",
    chartView48h: "48H",
    chartView7d: "7D",
    chartViewForecast24h: "Next 24H",
    chartCompareRaw: "Dual-Axis / Raw",
    chartCompareNormalized: "Normalized (% WHO 15 µg/m³)",
    personaGeneral: "General",
    personaSensitive: "Sensitive / Asthma",
    personaExercise: "Outdoor Exercise",
    personaSchools: "Children / Schools",
    measuredVsModelledTitle: "Measured vs Modelled",
    stationsTitle: "Measured Ground Stations & Low-Cost Sensors",
    firmsTitle: "NASA FIRMS Fire Hotspots & Trajectory",
    grapTitle: "Delhi-NCR Official GRAP Status",
    heatmapLegendLow: "Low (≤50)",
    heatmapLegendHigh: "Severe (>200)",
    emptySavedCitiesGuest:
      "Sign in to save and sync cities across sessions. As a guest, you can still search, compare, forecast, export telemetry, and ask AeroTrace AI.",
    emptySavedCitiesAuth:
      'No cities saved yet. Click "Save City" in the top bar to pin your current location.',
    emptyHistoryGuest:
      "Sign in to persist AI investigations across sessions. Guest conversations stay active during your current city view.",
    emptyHistoryAuth:
      "No investigations saved yet. Ask AeroTrace AI from the Overview tab to create a brief.",
    aiModeAuto: "Auto",
    aiModeFast: "Fast",
    aiModeWeb: "Web",
    aiModeDeep: "Deep",
    aiPresets: [
      "Give me a cited local source & mitigation advisory brief with wind-sector correlations.",
      "Check local policy alerts, inversion trapping, and probable pollution sources.",
      "What actionable health & exposure guidance should sensitive groups follow today?",
      "Which compass direction brings the highest PM2.5 and why?",
    ],
  },
  HI: {
    overview: "ओवरव्यू",
    savedCities: "सहेजे गए शहर",
    aiHistory: "AI इतिहास",
    telemetryTitle: "वायुमंडलीय टेलीमेट्री",
    refresh: "रीफ़्रेश",
    saveCity: "शहर सहेजें",
    compare: "तुलना करें",
    searchCity: "शहर खोजें...",
    kpiAqi: "वायु गुणवत्ता सूचकांक (US AQI)",
    kpiPm25: "सूक्ष्म कण (PM2.5)",
    kpiWind: "हवा की गति और दिशा",
    kpiDominant: "मुख्य प्रदूषक",
    trendSubtitle:
      "बार कणों का स्तर और हरी रेखा WHO सुरक्षित सीमा (15 µg/m³) दिखाती है।",
    pollutantMixTitle: "हवा में क्या है (प्रदूषक मिश्रण)",
    heatmapTitle: "दिन के सबसे अच्छे और खराब घंटे (Hourly US AQI)",
    pollutionRoseTitle: "प्रदूषण किस दिशा से आ रहा है",
    sourceAttributionTitle: "संभावित प्रदूषण स्रोत",
    policyWeatherTitle: "स्थानीय नीति और मौसम सलाह",
    healthGuidanceTitle: "स्वास्थ्य और बचाव मार्गदर्शन",
    briefTitle: "AeroTrace AI सहायक",
    investigateBtn: "भेजें",
    analyzingBtn: "विश्लेषण जारी...",
    regenerateInLang: "हिन्दी में अनुवाद करें",
    pinnedLocations: "पिन किए गए शहर",
    landingStory: "मुख्य पृष्ठ",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    signInToSave: "सहेजने के लिए साइन इन करें",
    shareReport: "रिपोर्ट साझा करें",
    exportCsv: "CSV निर्यात",
    exportJson: "JSON निर्यात",
    compareStripLabel: "शहर तुलना",
    chartView48h: "48 घंटे",
    chartView7d: "7 दिन",
    chartViewForecast24h: "अगले 24 घंटे",
    chartCompareRaw: "दोहरा अक्ष / वास्तविक",
    chartCompareNormalized: "सामान्यीकृत (% WHO 15)",
    personaGeneral: "सामान्य",
    personaSensitive: "संवेदनशील / अस्थमा",
    personaExercise: "बाहरी व्यायाम",
    personaSchools: "बच्चे / स्कूल",
    measuredVsModelledTitle: "मापा गया बनाम मॉडल",
    stationsTitle: "ज़मीनी मॉनिटरिंग स्टेशन और सेंसर",
    firmsTitle: "NASA FIRMS आग के हॉटस्पॉट और दिशा",
    grapTitle: "दिल्ली-NCR आधिकारिक GRAP स्थिति",
    heatmapLegendLow: "कम (≤50)",
    heatmapLegendHigh: "गंभीर (>200)",
    emptySavedCitiesGuest:
      "शहरों को सहेजने के लिए साइन इन करें। अतिथि के रूप में आप खोज, तुलना, पूर्वानुमान और डेटा निर्यात कर सकते हैं।",
    emptySavedCitiesAuth:
      'अभी कोई शहर सहेजा नहीं गया है। वर्तमान शहर पिन करने के लिए "शहर सहेजें" पर क्लिक करें।',
    emptyHistoryGuest:
      "AI जांच इतिहास सहेजने के लिए साइन इन करें। अतिथि सत्र में चैट वर्तमान शहर के लिए सक्रिय रहती है।",
    emptyHistoryAuth:
      "अभी कोई जांच सहेजी नहीं गई है। ओवरव्यू टैब से AeroTrace AI से पूछें।",
    aiModeAuto: "ऑटो",
    aiModeFast: "तेज़",
    aiModeWeb: "वेब",
    aiModeDeep: "गहन",
    aiPresets: [
      "हवा की दिशा और स्थानीय स्रोतों के सहसंबंध के साथ उद्धृत सलाह रिपोर्ट दें।",
      "स्थानीय नीति अलर्ट, इन्वर्जन ट्रैपिंग और संभावित प्रदूषण स्रोतों की जांच करें।",
      "आज संवेदनशील समूहों को कौन-से स्वास्थ्य और सुरक्षा उपाय अपनाने चाहिए?",
      "किस दिशा की हवा सबसे अधिक PM2.5 लाती है और क्यों?",
    ],
  },
  BN: {
    overview: "ওভারভিউ",
    savedCities: "সংরক্ষিত শহর",
    aiHistory: "AI ইতিহাস",
    telemetryTitle: "বায়ুমণ্ডলীয় টেলিমেট্রি",
    refresh: "রিফ্রেশ",
    saveCity: "শহর সংরক্ষণ",
    compare: "তুলনা করুন",
    searchCity: "শহর খুঁজুন...",
    kpiAqi: "বায়ু মান সূচক (US AQI)",
    kpiPm25: "সূক্ষ্ম কণা (PM2.5)",
    kpiWind: "বাতাসের গতি ও দিক",
    kpiDominant: "প্রধান দূষক",
    trendSubtitle:
      "বার কণার মাত্রা এবং সবুজ রেখা WHO নিরাপদ সীমা (15 µg/m³) দেখায়।",
    pollutantMixTitle: "বাতাসে কী আছে (দূষক মিশ্রণ)",
    heatmapTitle: "দিনের ভালো ও খারাপ সময় (Hourly US AQI)",
    pollutionRoseTitle: "কোন দিক থেকে দূষণ আসছে",
    sourceAttributionTitle: "সম্ভাব্য দূষণের উৎস",
    policyWeatherTitle: "স্থানীয় নীতি ও আবহাওয়া সতর্কতা",
    healthGuidanceTitle: "স্বাস্থ্য ও সুরক্ষা নির্দেশিকা",
    briefTitle: "AeroTrace AI সহায়ক",
    investigateBtn: "পাঠান",
    analyzingBtn: "বিশ্লেষণ চলছে...",
    regenerateInLang: "বাংলায় অনুবাদ করুন",
    pinnedLocations: "পিন করা স্থান",
    landingStory: "হোম স্টোরি",
    signIn: "সাইন ইন",
    signOut: "সাইন আউট",
    signInToSave: "সেভ করতে সাইন ইন",
    shareReport: "রিপোর্ট শেয়ার",
    exportCsv: "CSV এক্সপোর্ট",
    exportJson: "JSON এক্সপোর্ট",
    compareStripLabel: "শহর তুলনা",
    chartView48h: "৪৮ ঘণ্টা",
    chartView7d: "৭ দিন",
    chartViewForecast24h: "পরবর্তী ২৪ ঘণ্টা",
    chartCompareRaw: "দ্বৈত অক্ষ / আসল",
    chartCompareNormalized: "নরমালাইজড (% WHO 15)",
    personaGeneral: "সাধারণ",
    personaSensitive: "সংবেদনশীল / হাঁপানি",
    personaExercise: "বাইরের ব্যায়াম",
    personaSchools: "শিশু / স্কুল",
    measuredVsModelledTitle: "পরিমাপ বনাম মডেল",
    stationsTitle: "গ্রাউন্ড স্টেশন ও লো-কস্ট সেন্সর",
    firmsTitle: "NASA FIRMS অগ্নিসংযোগ ও বায়ুপ্রবাহ",
    grapTitle: "দিল্লি-NCR অফিসিয়াল GRAP অবস্থা",
    heatmapLegendLow: "কম (≤50)",
    heatmapLegendHigh: "তীব্র (>200)",
    emptySavedCitiesGuest:
      "শহর সংরক্ষণ করতে সাইন ইন করুন। অতিথি হিসেবেও আপনি অনুসন্ধান, তুলনা, পূর্বাভাস ও ডেটা এক্সপোর্ট করতে পারবেন।",
    emptySavedCitiesAuth:
      'এখনও কোনো শহর সংরক্ষিত হয়নি। বর্তমান শহর পিন করতে "শহর সংরক্ষণ" চাপুন।',
    emptyHistoryGuest:
      "AI বিশ্লেষণ ইতিহাস সংরক্ষণ করতে সাইন ইন করুন। অতিথি মোডে কথোপকথন কেবল বর্তমান শহরের জন্য থাকে।",
    emptyHistoryAuth:
      "এখনও কোনো বিশ্লেষণ সংরক্ষিত হয়নি। ওভারভিউ থেকে AeroTrace AI-কে প্রশ্ন করুন।",
    aiModeAuto: "অটো",
    aiModeFast: "দ্রুত",
    aiModeWeb: "ওয়েব",
    aiModeDeep: "গভীর",
    aiPresets: [
      "বাতাসের দিক ও স্থানীয় উৎসের সম্পর্কসহ তথ্যসূত্রযুক্ত একটি প্রতিবেদন দিন।",
      "স্থানীয় নীতি সতর্কতা, ইনভার্সন ট্র্যাপিং ও সম্ভাব্য দূষণের উৎস যাচাই করুন।",
      "আজ সংবেদনশীল গোষ্ঠীর জন্য কার্যকর স্বাস্থ্য ও সুরক্ষা পরামর্শ কী?",
      "কোন দিক থেকে আসা বাতাসে PM2.5 সবচেয়ে বেশি এবং কেন?",
    ],
  },
  TA: {
    overview: "மேலோட்டம்",
    savedCities: "சேமித்த நகரங்கள்",
    aiHistory: "AI வரலாறு",
    telemetryTitle: "வளிமண்டல அளவீடுகள்",
    refresh: "புதுப்பி",
    saveCity: "நகரத்தை சேமி",
    compare: "ஒப்பிடு",
    searchCity: "நகரத்தை தேடு...",
    kpiAqi: "காற்று தரக் குறியீடு (US AQI)",
    kpiPm25: "நுண் துகள்கள் (PM2.5)",
    kpiWind: "காற்றின் வேகம் & திசை",
    kpiDominant: "முதன்மை மாசுபடுத்தி",
    trendSubtitle:
      "பட்டைகள் துகள் அளவையும், பச்சை கோடு WHO பாதுகாப்பான அளவையும் (15 µg/m³) காட்டுகிறது.",
    pollutantMixTitle: "காற்றில் உள்ள மாசுக்களின் கலவை",
    heatmapTitle: "நாளின் சிறந்த மற்றும் மோசமான நேரங்கள் (Hourly US AQI)",
    pollutionRoseTitle: "மாசு வரும் காற்று திசை",
    sourceAttributionTitle: "சாத்தியமான மாசு மூலங்கள்",
    policyWeatherTitle: "உள்ளூர் கொள்கை & வானிலை எச்சரிக்கை",
    healthGuidanceTitle: "சுகாதாரம் & பாதுகாப்பு வழிகாட்டல்",
    briefTitle: "AeroTrace AI உதவியாளர்",
    investigateBtn: "அனுப்பு",
    analyzingBtn: "பகுப்பாய்வு...",
    regenerateInLang: "தமிழில் மொழிபெயர்",
    pinnedLocations: "பின் செய்த நகரங்கள்",
    landingStory: "முகப்பு",
    signIn: "உள்நுழைக",
    signOut: "வெளியேறு",
    signInToSave: "சேமிக்க உள்நுழைக",
    shareReport: "அறிக்கை பகிர்",
    exportCsv: "CSV ஏற்றுமதி",
    exportJson: "JSON ஏற்றுமதி",
    compareStripLabel: "நகர ஒப்பீடு",
    chartView48h: "48 மணி",
    chartView7d: "7 நாட்கள்",
    chartViewForecast24h: "அடுத்த 24 மணி",
    chartCompareRaw: "இரு அச்சு / நேரடி",
    chartCompareNormalized: "சீரமைப்பு (% WHO 15)",
    personaGeneral: "பொது",
    personaSensitive: "ஆஸ்துமா / உணர்திறன்",
    personaExercise: "வெளிப்புற உடற்பயிற்சி",
    personaSchools: "குழந்தைகள் / பள்ளிகள்",
    measuredVsModelledTitle: "அளவிடப்பட்டது vs மாதிரி",
    stationsTitle: "தரை அளவீட்டு நிலையங்கள் & சென்சார்கள்",
    firmsTitle: "NASA FIRMS தீ மையங்கள் & காற்றுப் பாதை",
    grapTitle: "டெல்லி-NCR அதிகாரப்பூர்வ GRAP நிலை",
    heatmapLegendLow: "குறைவு (≤50)",
    heatmapLegendHigh: "கடுமை (>200)",
    emptySavedCitiesGuest:
      "நகரங்களைச் சேமிக்க உள்நுழையவும். விருந்தினராகவும் தேடல், ஒப்பீடு, முன்னறிவிப்பு மற்றும் ஏற்றுமதியை பயன்படுத்தலாம்.",
    emptySavedCitiesAuth:
      'இன்னும் நகரங்கள் சேமிக்கப்படவில்லை. தற்போதைய நகரத்தை சேமிக்க "நகரத்தை சேமி" என்பதை அழுத்தவும்.',
    emptyHistoryGuest:
      "AI ஆய்வு வரலாற்றைச் சேமிக்க உள்நுழையவும். விருந்தினர் உரையாடல் தற்போதைய நகரத்திற்கு மட்டுமே இருக்கும்.",
    emptyHistoryAuth:
      "இன்னும் ஆய்வுகள் சேமிக்கப்படவில்லை. மேலோட்டம் தாவலில் AeroTrace AI-யிடம் கேளுங்கள்.",
    aiModeAuto: "ஆட்டோ",
    aiModeFast: "வேகம்",
    aiModeWeb: "இணையம்",
    aiModeDeep: "ஆழம்",
    aiPresets: [
      "காற்று திசை தொடர்புகளுடன் ஆதாரபூர்வமான உள்ளூர் மாசு சுருக்கத்தைத் தாருங்கள்.",
      "உள்ளூர் கொள்கை எச்சரிக்கைகள், வெப்பநிலை தலைகீழ் மாற்றம் மற்றும் மாசு மூலங்களைச் சரிபார்க்கவும்.",
      "இன்று உணர்திறன் கொண்டவர்கள் பின்பற்ற வேண்டிய சுகாதார வழிகாட்டல் என்ன?",
      "எந்த திசைக் காற்று அதிக PM2.5 கொண்டு வருகிறது, ஏன்?",
    ],
  },
  MR: {
    overview: "आढावा",
    savedCities: "जतन केलेली शहरे",
    aiHistory: "AI इतिहास",
    telemetryTitle: "वातावरणीय टेलीमेट्री",
    refresh: "रिफ्रेश",
    saveCity: "शहर जतन करा",
    compare: "तुलना करा",
    searchCity: "शहर शोधा...",
    kpiAqi: "हवा गुणवत्ता निर्देशांक (US AQI)",
    kpiPm25: "सूक्ष्म कण (PM2.5)",
    kpiWind: "वाऱ्याचा वेग आणि दिशा",
    kpiDominant: "मुख्य प्रदूषक",
    trendSubtitle:
      "स्तंभ कणांची पातळी आणि हिरवी रेषा WHO सुरक्षित मर्यादा (15 µg/m³) दाखवते.",
    pollutantMixTitle: "हवेतील प्रदूषकांचे प्रमाण",
    heatmapTitle: "दिवसातील चांगले आणि वाईट तास (Hourly US AQI)",
    pollutionRoseTitle: "प्रदूषण कोणत्या दिशेने येत आहे",
    sourceAttributionTitle: "संभाव्य प्रदूषण स्रोत",
    policyWeatherTitle: "स्थानिक धोरण आणि हवामान सूचना",
    healthGuidanceTitle: "आरोग्य आणि सुरक्षा मार्गदर्शन",
    briefTitle: "AeroTrace AI सहाय्यक",
    investigateBtn: "पाठवा",
    analyzingBtn: "विश्लेषण सुरू...",
    regenerateInLang: "मराठीत अनुवाद करा",
    pinnedLocations: "पिन केलेली शहरे",
    landingStory: "मुख्य पृष्ठ",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    signInToSave: "जतन करण्यासाठी साइन इन करा",
    shareReport: "अहवाल शेअर करा",
    exportCsv: "CSV निर्यात",
    exportJson: "JSON निर्यात",
    compareStripLabel: "शहर तुलना",
    chartView48h: "48 तास",
    chartView7d: "7 दिवस",
    chartViewForecast24h: "पुढील 24 तास",
    chartCompareRaw: "दुहेरी अक्ष / मूळ",
    chartCompareNormalized: "सामान्यीकृत (% WHO 15)",
    personaGeneral: "सामान्य",
    personaSensitive: "संवेदनशील / दमा",
    personaExercise: "बाहेरील व्यायाम",
    personaSchools: "मुले / शाळा",
    measuredVsModelledTitle: "प्रत्यक्ष मोजमाप विरुद्ध मॉडेल",
    stationsTitle: "जमिनीवरील मॉनिटरिंग केंद्रे आणि सेन्सर्स",
    firmsTitle: "NASA FIRMS आग केंद्रे आणि वाऱ्याची दिशा",
    grapTitle: "दिल्ली-NCR अधिकृत GRAP स्थिती",
    heatmapLegendLow: "कमी (≤50)",
    heatmapLegendHigh: "तीव्र (>200)",
    emptySavedCitiesGuest:
      "शहरे जतन करण्यासाठी साइन इन करा. पाहुणे म्हणून तुम्ही शोध, तुलना, अंदाज आणि डेटा निर्यात वापरू शकता.",
    emptySavedCitiesAuth:
      'अजून कोणतेही शहर जतन केलेले नाही. पिन करण्यासाठी "शहर जतन करा" वर क्लिक करा.',
    emptyHistoryGuest:
      "AI तपास इतिहास जतन करण्यासाठी साइन इन करा. पाहुण्यांची संभाषणे फक्त सध्याच्या शहरापुरती राहतात.",
    emptyHistoryAuth:
      "अजून कोणताही तपास जतन केलेला नाही. आढावा टॅबमधून AeroTrace AI ला विचारा.",
    aiModeAuto: "ऑटो",
    aiModeFast: "जलद",
    aiModeWeb: "वेब",
    aiModeDeep: "सखोल",
    aiPresets: [
      "वाऱ्याच्या दिशेच्या सहसंबंधासह संदर्भित स्थानिक स्रोत व उपाय अहवाल द्या.",
      "स्थानिक धोरण सूचना, इन्व्हर्जन ट्रॅपिंग आणि संभाव्य प्रदूषण स्रोत तपासा.",
      "आज संवेदनशील गटांनी कोणती आरोग्य आणि सुरक्षा खबरदारी घ्यावी?",
      "कोणत्या दिशेकडून येणारा वारा सर्वाधिक PM2.5 आणतो आणि का?",
    ],
  },
  ML: {
    overview: "അവലോകനം",
    savedCities: "സേവ് ചെയ്ത നഗരങ്ങൾ",
    aiHistory: "AI ചരിത്രം",
    telemetryTitle: "അന്തരീക്ഷ ടെലിമെട്രി",
    refresh: "പുതുക്കുക",
    saveCity: "നഗരം സേവ് ചെയ്യുക",
    compare: "താരതമ്യം ചെയ്യുക",
    searchCity: "നഗരം തിരയുക...",
    kpiAqi: "വായു ഗുണനിലവാര സൂചിക (US AQI)",
    kpiPm25: "സൂക്ഷ്മ കണങ്ങൾ (PM2.5)",
    kpiWind: "കാറ്റിന്റെ വേഗതയും ദിശയും",
    kpiDominant: "പ്രധാന മലിനീകരണ ഘടകം",
    trendSubtitle:
      "ബാർ PM2.5 അളവും പച്ച വര WHO സുരക്ഷിത പരിധിയും (15 µg/m³) കാണിക്കുന്നു.",
    pollutantMixTitle: "വായുവിലെ ഘടകങ്ങൾ (Pollutant Mix)",
    heatmapTitle: "ദിവസത്തിലെ നല്ലതും മോശവുമായ മണിക്കൂറുകൾ (Hourly US AQI)",
    pollutionRoseTitle: "മലിനീകരണം വരുന്ന കാറ്റിന്റെ ദിശ",
    sourceAttributionTitle: "സാധ്യതയുള്ള മലിനീകരണ ഉറവിടങ്ങൾ",
    policyWeatherTitle: "പ്രാദേശിക നയവും കാലാവസ്ഥാ മുന്നറിയിപ്പും",
    healthGuidanceTitle: "ആരോഗ്യവും സുരക്ഷാ നിർദ്ദേശങ്ങളും",
    briefTitle: "AeroTrace AI അസിസ്റ്റന്റ്",
    investigateBtn: "അയയ്ക്കുക",
    analyzingBtn: "വിശകലനം...",
    regenerateInLang: "മലയാളത്തിലേക്ക് വിവർത്തനം ചെയ്യുക",
    pinnedLocations: "പിൻ ചെയ്ത നഗരങ്ങൾ",
    landingStory: "ഹോം പേജ്",
    signIn: "സൈൻ ഇൻ",
    signOut: "സൈൻ ഔട്ട്",
    signInToSave: "സേവ് ചെയ്യാൻ സൈൻ ഇൻ",
    shareReport: "റിപ്പോർട്ട് പങ്കിടുക",
    exportCsv: "CSV എക്സ്പോർട്ട്",
    exportJson: "JSON എക്സ്പോർട്ട്",
    compareStripLabel: "നഗര താരതമ്യം",
    chartView48h: "48 മണിക്കൂർ",
    chartView7d: "7 ദിവസം",
    chartViewForecast24h: "അടുത്ത 24 മണിക്കൂർ",
    chartCompareRaw: "ഇരട്ട അക്ഷം / യഥാർത്ഥ",
    chartCompareNormalized: "നോർമലൈസ്ഡ് (% WHO 15)",
    personaGeneral: "പൊതുവായത്",
    personaSensitive: "ആസ്ത്മ / സെൻസിറ്റീവ്",
    personaExercise: "പുറത്തുള്ള വ്യായാമം",
    personaSchools: "കുട്ടികൾ / സ്കൂളുകൾ",
    measuredVsModelledTitle: "അളന്നതും മോഡലും തമ്മിൽ",
    stationsTitle: "ഗ്രൗണ്ട് സ്റ്റേഷനുകളും സെൻസറുകളും",
    firmsTitle: "NASA FIRMS തീപിടുത്ത കേന്ദ്രങ്ങൾ",
    grapTitle: "ഡൽഹി-NCR ഔദ്യോഗിക GRAP നില",
    heatmapLegendLow: "കുറവ് (≤50)",
    heatmapLegendHigh: "തീവ്രം (>200)",
    emptySavedCitiesGuest:
      "നഗരങ്ങൾ സേവ് ചെയ്യാൻ സൈൻ ഇൻ ചെയ്യുക. അതിഥിയായി തിരയാനും താരതമ്യം ചെയ്യാനും പ്രവചനം കാണാനും ഡാറ്റ എക്സ്പോർട്ട് ചെയ്യാനും കഴിയും.",
    emptySavedCitiesAuth:
      'നഗരങ്ങളൊന്നും സേവ് ചെയ്തിട്ടില്ല. പിൻ ചെയ്യാൻ മുകളിലെ "നഗരം സേവ് ചെയ്യുക" ക്ലിക്ക് ചെയ്യുക.',
    emptyHistoryGuest:
      "AI ചരിത്രം സൂക്ഷിക്കാൻ സൈൻ ഇൻ ചെയ്യുക. അതിഥി മോഡിൽ ചാറ്റ് നിലവിലെ നഗരത്തിന് മാത്രമായിരിക്കും.",
    emptyHistoryAuth:
      "അന്വേഷണങ്ങളൊന്നും സേവ് ചെയ്തിട്ടില്ല. ഓവർവ്യൂവിൽ നിന്ന് AeroTrace AI-യോട് ചോദിക്കുക.",
    aiModeAuto: "ഓട്ടോ",
    aiModeFast: "വേഗം",
    aiModeWeb: "വെബ്",
    aiModeDeep: "ആഴത്തിൽ",
    aiPresets: [
      "കാറ്റിന്റെ ദിശയുമായുള്ള ബന്ധം ഉൾപ്പെടുത്തി പ്രാദേശിക ഉറവിട റിപ്പോർട്ട് നൽകുക.",
      "പ്രാദേശിക നയ മുന്നറിയിപ്പുകളും ഇൻവേർഷൻ ട്രാപ്പിംഗും മലിനീകരണ ഉറവിടങ്ങളും പരിശോധിക്കുക.",
      "ഇന്ന് സെൻസിറ്റീവ് വിഭാഗങ്ങൾ പാലിക്കേണ്ട ആരോഗ്യ നിർദ്ദേശങ്ങൾ എന്തെല്ലാം?",
      "ഏത് ദിശയിൽ നിന്നുള്ള കാറ്റാണ് ഏറ്റവും കൂടുതൽ PM2.5 കൊണ്ടുവരുന്നത്, എന്തുകൊണ്ട്?",
    ],
  },
};

export function getUiStrings(lang: string): UiStrings {
  return STRINGS[(lang as LangCode) in STRINGS ? (lang as LangCode) : "EN"];
}

export interface LocalizedExtras {
  aiAssistantBtn: string;
  askAiBtn: string;
  bestNext24h: string;
  forecastTitle: string;
  forecastSubtitle: string;
  measuredBadge: string;
  modelledBadge: string;
  windStrong: string;
  windMod: string;
  windCalm: string;
  boundaryLayer: string;
  rainWashout: string;
  active: string;
  dry: string;
  pblLowNote: string;
  pblModNote: string;
  pblHighNote: string;
  outdoorActivity: string;
  maskFiltration: string;
  cleanestWindow: string;
  cbpfNote: string;
  cbpfCalm: string;
  cbpfMod: string;
  cbpfStrong: string;
  fires24h: string;
  upwind: string;
  airParcel24h: string;
  pollutantShareSub: string;
  categories: Record<string, string>;
  healthByCategory: Record<
    string,
    { outdoor: string; mask: string; ventilation: string }
  >;
}

const EXTRAS: Record<LangCode, LocalizedExtras> = {
  EN: {
    aiAssistantBtn: "AI Assistant",
    askAiBtn: "Ask AeroTrace AI",
    bestNext24h: "Best next 24h",
    forecastTitle: "Next 24-Hour Action Planner (Forecast)",
    forecastSubtitle:
      "Plan commutes & outdoor exercise around predicted PM2.5 (µg/m³) and wind speed (km/h)",
    measuredBadge: "Measured",
    modelledBadge: "Modelled (CAMS)",
    windStrong: "Strong breeze — clears pollution fast",
    windMod: "Moderate breeze — steady mixing",
    windCalm: "Calm air — smoke & dust trap easily",
    boundaryLayer: "Boundary Layer",
    rainWashout: "Rain Washout",
    active: "Active",
    dry: "Dry",
    pblLowNote: "Low ceiling traps smoke near ground",
    pblModNote: "Moderate mixing depth",
    pblHighNote: "High ceiling — air mixes freely",
    outdoorActivity: "Outdoor Activity",
    maskFiltration: "Mask & Filtration",
    cleanestWindow: "Cleanest next 24h window",
    cbpfNote:
      "High probability at calm speeds points to local trapping; high probability at strong speeds points to upwind transport.",
    cbpfCalm: "Calm <6 km/h",
    cbpfMod: "Mod 6–14",
    cbpfStrong: "Strong >14",
    fires24h: "24h Regional Fires",
    upwind: "Upwind",
    airParcel24h: "24h Air Parcel",
    pollutantShareSub: "Current mass share of measured pollutants",
    categories: {
      Good: "Good",
      Satisfactory: "Satisfactory",
      "Moderately Polluted": "Moderately Polluted",
      Poor: "Poor",
      "Very Poor": "Very Poor",
      Severe: "Severe",
    },
    healthByCategory: {
      Good: {
        outdoor: "Safe for all outdoor activities and exercise.",
        mask: "No mask needed.",
        ventilation: "Open windows for fresh cross-ventilation.",
      },
      Satisfactory: {
        outdoor: "Acceptable for most; asthma patients should keep inhalers handy.",
        mask: "Optional for sensitive commuters.",
        ventilation: "Ventilate normally (note: 60 µg/m³ is 4× WHO 24h limit).",
      },
      "Moderately Polluted": {
        outdoor: "Children, seniors, and heart/lung patients should shorten outdoor exertion.",
        mask: "N95/FFP2 recommended along busy roads.",
        ventilation: "Ventilate briefly midday when mixing height peaks.",
      },
      Poor: {
        outdoor: "Move vigorous workouts indoors; sensitive groups stay indoors.",
        mask: "Wear a well-fitted N95/FFP2 mask outdoors.",
        ventilation: "Keep windows closed during morning/evening inversions; use HEPA.",
      },
      "Very Poor": {
        outdoor: "Avoid outdoor exercise; keep children and elderly indoors.",
        mask: "Mandatory N95/FFP2 mask for essential outdoor travel.",
        ventilation: "Seal exterior drafts and run indoor HEPA filtration.",
      },
      Severe: {
        outdoor: "Stay indoors; avoid all outdoor physical activity.",
        mask: "Fitted N95/FFP2 required if stepping outside.",
        ventilation: "Keep all windows sealed and run clean-air filtration on high.",
      },
    },
  },
  HI: {
    aiAssistantBtn: "AI सहायक",
    askAiBtn: "AeroTrace AI से पूछें",
    bestNext24h: "अगले 24h का सबसे अच्छा समय",
    forecastTitle: "अगले 24 घंटे की कार्य योजना (पूर्वानुमान)",
    forecastSubtitle: "अनुमानित PM2.5 (µg/m³) और हवा की गति (km/h) के अनुसार बाहर जाने की योजना बनाएं",
    measuredBadge: "मापा गया",
    modelledBadge: "मॉडल अनुमान (CAMS)",
    windStrong: "तेज़ हवा — प्रदूषण जल्दी साफ होता है",
    windMod: "मध्यम हवा — सामान्य फैलाव",
    windCalm: "शांत हवा — धुआं और धूल नीचे फंसते हैं",
    boundaryLayer: "बाउंड्री लेयर",
    rainWashout: "बारिश से धुलाई",
    active: "सक्रिय",
    dry: "शुष्क",
    pblLowNote: "कम ऊंचाई धुएं को ज़मीन के पास रोकती है",
    pblModNote: "मध्यम मिश्रण गहराई",
    pblHighNote: "ऊंची परत — हवा आसानी से मिलती है",
    outdoorActivity: "बाहरी गतिविधि",
    maskFiltration: "मास्क और वेंटिलेशन",
    cleanestWindow: "अगले 24 घंटे का सबसे साफ समय",
    cbpfNote: "शांत हवा में अधिक संभावना स्थानीय प्रदूषण दर्शाती है; तेज़ हवा में दूर से आने वाला प्रदूषण।",
    cbpfCalm: "शांत <6 km/h",
    cbpfMod: "मध्यम 6–14",
    cbpfStrong: "तेज़ >14",
    fires24h: "24h क्षेत्रीय आग",
    upwind: "हवा की दिशा में",
    airParcel24h: "24h वायु दूरी",
    pollutantShareSub: "वर्तमान में मापे गए प्रदूषकों का हिस्सा",
    categories: {
      Good: "अच्छा",
      Satisfactory: "संतोषजनक",
      "Moderately Polluted": "मध्यम प्रदूषित",
      Poor: "खराब",
      "Very Poor": "बहुत खराब",
      Severe: "गंभीर",
    },
    healthByCategory: {
      Good: {
        outdoor: "सभी बाहरी गतिविधियों और व्यायाम के लिए सुरक्षित।",
        mask: "मास्क की आवश्यकता नहीं।",
        ventilation: "ताज़ी हवा के लिए खिड़कियां खोलें।",
      },
      Satisfactory: {
        outdoor: "अधिकांश लोगों के लिए ठीक; अस्थमा के मरीज़ सावधानी रखें।",
        mask: "संवेदनशील लोगों के लिए वैकल्पिक।",
        ventilation: "सामान्य वेंटिलेशन रखें।",
      },
      "Moderately Polluted": {
        outdoor: "बच्चे, बुज़ुर्ग और हृदय/फेफड़े के मरीज़ बाहर भारी श्रम कम करें।",
        mask: "व्यस्त सड़कों पर N95 मास्क पहनें।",
        ventilation: "दोपहर में कुछ समय के लिए खिड़कियां खोलें।",
      },
      Poor: {
        outdoor: "कठिन व्यायाम घर के अंदर करें; संवेदनशील समूह बाहर न जाएं।",
        mask: "बाहर निकलते समय N95/FFP2 मास्क पहनें।",
        ventilation: "सुबह/शाम खिड़कियां बंद रखें; HEPA एयर प्यूरीफायर चलाएं।",
      },
      "Very Poor": {
        outdoor: "बाहरी व्यायाम से बचें; बच्चों और बुज़ुर्गों को अंदर रखें।",
        mask: "ज़रूरी यात्रा में N95 मास्क अनिवार्य रूप से पहनें।",
        ventilation: "खिड़कियां बंद रखें और लगातार HEPA फ़िल्ट्रेशन चलाएं।",
      },
      Severe: {
        outdoor: "घर के अंदर रहें; सभी बाहरी शारीरिक गतिविधियों से बचें।",
        mask: "बाहर निकलना अनिवार्य हो तो N95/FFP2 मास्क पहनें।",
        ventilation: "सभी दरवाज़े-खिड़कियां बंद रखें और प्यूरीफायर तेज़ चलाएं।",
      },
    },
  },
  BN: {
    aiAssistantBtn: "AI সহায়ক",
    askAiBtn: "AeroTrace AI-কে জিজ্ঞাসা করুন",
    bestNext24h: "আগামী ২৪ ঘণ্টার সেরা সময়",
    forecastTitle: "আগামী ২৪ ঘণ্টার কর্মপরিকল্পনা (পূর্বাভাস)",
    forecastSubtitle: "পূর্বাভাসিত PM2.5 (µg/m³) ও বাতাসের গতি অনুযায়ী বাইরের কাজের পরিকল্পনা করুন",
    measuredBadge: "পরিমাপকৃত",
    modelledBadge: "মডেল (CAMS)",
    windStrong: "প্রবল বাতাস — দূষণ দ্রুত সরে যায়",
    windMod: "মাঝারি বাতাস — স্বাভাবিক মিশ্রণ",
    windCalm: "শান্ত বাতাস — ধোঁয়া ও ধুলো আটকে থাকে",
    boundaryLayer: "বাউন্ডারি লেয়ার",
    rainWashout: "বৃষ্টি ধোয়া",
    active: "সক্রিয়",
    dry: "শুষ্ক",
    pblLowNote: "নিচু স্তর মাটির কাছে ধোঁয়া আটকে রাখে",
    pblModNote: "মাঝারি মিশ্রণ গভীরতা",
    pblHighNote: "উঁচু স্তর — বাতাস সহজে মিশে যায়",
    outdoorActivity: "বাইরের কাজকর্ম",
    maskFiltration: "মাস্ক ও বায়ুচলাচল",
    cleanestWindow: "আগামী ২৪ ঘণ্টার সবচেয়ে পরিষ্কার সময়",
    cbpfNote: "শান্ত বাতাসে উচ্চ সম্ভাবনা স্থানীয় দূষণ এবং প্রবল বাতাসে দূরবর্তী উৎস নির্দেশ করে।",
    cbpfCalm: "শান্ত <6 km/h",
    cbpfMod: "মাঝারি 6–14",
    cbpfStrong: "প্রবল >14",
    fires24h: "২৪ ঘণ্টার অগ্নিকাণ্ড",
    upwind: "বাতাসের উজানে",
    airParcel24h: "২৪ ঘণ্টার বায়ু পথ",
    pollutantShareSub: "পরিমাপকৃত দূষকগুলোর বর্তমান অংশ",
    categories: {
      Good: "ভালো",
      Satisfactory: "সন্তোষজনক",
      "Moderately Polluted": "মাঝারি দূষিত",
      Poor: "খারাপ",
      "Very Poor": "খুব খারাপ",
      Severe: "গুরুতর",
    },
    healthByCategory: {
      Good: {
        outdoor: "সব ধরনের বাইরের কাজ ও ব্যায়ামের জন্য নিরাপদ।",
        mask: "মাস্কের প্রয়োজন নেই।",
        ventilation: "তাজা বাতাসের জন্য জানালা খুলুন।",
      },
      Satisfactory: {
        outdoor: "বেশিরভাগের জন্য গ্রহণযোগ্য; হাঁপানি রোগীরা সতর্ক থাকুন।",
        mask: "সংবেদনশীল যাত্রীদের জন্য ঐচ্ছিক।",
        ventilation: "স্বাভাবিক বায়ুচলাচল বজায় রাখুন।",
      },
      "Moderately Polluted": {
        outdoor: "শিশু, প্রবীণ ও শ্বাসকষ্টের রোগীরা দীর্ঘক্ষণ বাইরের পরিশ্রম কমান।",
        mask: "ব্যস্ত রাস্তায় N95 মাস্ক ব্যবহার করুন।",
        ventilation: "দুপুরে অল্প সময়ের জন্য জানালা খুলুন।",
      },
      Poor: {
        outdoor: "ভারী ব্যায়াম ঘরের ভেতরে করুন; সংবেদনশীলরা বাইরে যাবেন না।",
        mask: "বাইরে N95/FFP2 মাস্ক পরুন।",
        ventilation: "সকাল-সন্ধ্যা জানালা বন্ধ রাখুন এবং HEPA চালান।",
      },
      "Very Poor": {
        outdoor: "বাইরের ব্যায়াম এড়িয়ে চলুন; শিশু ও বয়স্কদের ঘরে রাখুন।",
        mask: "জরুরি যাতায়াতে N95 মাস্ক পরা বাধ্যতামূলক।",
        ventilation: "জানালা বন্ধ রাখুন এবং HEPA ফিল্টার চালান।",
      },
      Severe: {
        outdoor: "ঘরের ভেতরে থাকুন; সব ধরনের বাইরের পরিশ্রম বন্ধ রাখুন।",
        mask: "বাইরে বের হলে অবশ্যই N95/FFP2 মাস্ক পরুন।",
        ventilation: "সব জানালা বন্ধ রাখুন এবং এয়ার পিউরিফায়ার চালান।",
      },
    },
  },
  TA: {
    aiAssistantBtn: "AI உதவியாளர்",
    askAiBtn: "AeroTrace AI-யிடம் கேளுங்கள்",
    bestNext24h: "அடுத்த 24 மணி நேர சிறந்த நேரம்",
    forecastTitle: "அடுத்த 24 மணி நேர செயல் திட்டம் (முன்னறிவிப்பு)",
    forecastSubtitle: "கணிக்கப்பட்ட PM2.5 (µg/m³) மற்றும் காற்றின் வேகத்திற்கேற்ப வெளிப்புற பயணத்தைத் திட்டமிடுங்கள்",
    measuredBadge: "அளவிடப்பட்டது",
    modelledBadge: "மாதிரி (CAMS)",
    windStrong: "வலுவான காற்று — மாசு விரைவாக நீங்கும்",
    windMod: "மிதமான காற்று — சீரான கலப்பு",
    windCalm: "அமைதியான காற்று — புகை, தூசி தங்கும்",
    boundaryLayer: "எல்லை அடுக்கு",
    rainWashout: "மழை கழுவல்",
    active: "செயலில்",
    dry: "வறண்டது",
    pblLowNote: "குறைந்த உயரம் புகையை நிலத்திற்கு அருகில் தடுக்கும்",
    pblModNote: "மிதமான கலப்பு ஆழம்",
    pblHighNote: "உயர் அடுக்கு — காற்று எளிதில் கலக்கும்",
    outdoorActivity: "வெளிப்புற செயல்பாடு",
    maskFiltration: "முகக்கவசம் & காற்றோட்டம்",
    cleanestWindow: "அடுத்த 24 மணி நேர தூய நேரம்",
    cbpfNote: "அமைதியான காற்றில் அதிக நிகழ்தகவு உள்ளூர் மாசையும், வலுவான காற்றில் தொலைதூர மாசையும் காட்டும்.",
    cbpfCalm: "அமைதி <6 km/h",
    cbpfMod: "மிதமான 6–14",
    cbpfStrong: "வலுவான >14",
    fires24h: "24h பிராந்திய தீ",
    upwind: "காற்று திசையில்",
    airParcel24h: "24h காற்று தூரம்",
    pollutantShareSub: "அளவிடப்பட்ட மாசுக்களின் தற்போதைய பங்கு",
    categories: {
      Good: "நல்லது",
      Satisfactory: "திருப்திகரம்",
      "Moderately Polluted": "மிதமான மாசு",
      Poor: "மோசம்",
      "Very Poor": "மிக மோசம்",
      Severe: "கடுமையானது",
    },
    healthByCategory: {
      Good: {
        outdoor: "அனைத்து வெளிப்புற செயல்பாடுகளுக்கும் உடற்பயிற்சிக்கும் பாதுகாப்பானது.",
        mask: "முகக்கவசம் தேவையில்லை.",
        ventilation: "புதிய காற்றுக்காக ஜன்னல்களைத் திறக்கவும்.",
      },
      Satisfactory: {
        outdoor: "பெரும்பாலானோருக்கு ஏற்றது; ஆஸ்துமா நோயாளிகள் கவனமாக இருக்கவும்.",
        mask: "உணர்திறன் உள்ளவர்களுக்கு விருப்பமானது.",
        ventilation: "சாதாரண காற்றோட்டத்தை வைத்திருக்கவும்.",
      },
      "Moderately Polluted": {
        outdoor: "குழந்தைகள், முதியவர்கள் மற்றும் இதய/நுரையீரல் நோயாளிகள் வெளிப்புற உழைப்பைக் குறைக்கவும்.",
        mask: "நெரிசலான சாலைகளில் N95 முகக்கவசம் அணியவும்.",
        ventilation: "மதிய வேளையில் சிறிது நேரம் ஜன்னல்களைத் திறக்கவும்.",
      },
      Poor: {
        outdoor: "கடின உடற்பயிற்சியை உள்ளே செய்யவும்; உணர்திறன் கொண்டவர்கள் வெளியே செல்ல வேண்டாம்.",
        mask: "வெளியே செல்லும்போது N95/FFP2 முகக்கவசம் அணியவும்.",
        ventilation: "காலை/மாலை ஜன்னல்களை மூடி HEPA பயன்படுத்தவும்.",
      },
      "Very Poor": {
        outdoor: "வெளிப்புற உடற்பயிற்சியைத் தவிர்க்கவும்; குழந்தைகள் மற்றும் முதியவர்களை உள்ளே வைத்திருக்கவும்.",
        mask: "அத்தியாவசியப் பயணத்திற்கு N95 முகக்கவசம் கட்டாயம்.",
        ventilation: "ஜன்னல்களை மூடி தொடர்ந்து HEPA வடிகட்டலை இயக்கவும்.",
      },
      Severe: {
        outdoor: "வீட்டிற்குள் இருங்கள்; அனைத்து வெளிப்புற உடற்பயிற்சிகளையும் தவிர்க்கவும்.",
        mask: "வெளியே செல்ல நேர்ந்தால் N95/FFP2 கட்டாயம் அணியவும்.",
        ventilation: "அனைத்து ஜன்னல்களையும் மூடி காற்று சுத்திகரிப்பானை இயக்கவும்.",
      },
    },
  },
  MR: {
    aiAssistantBtn: "AI सहाय्यक",
    askAiBtn: "AeroTrace AI ला विचारा",
    bestNext24h: "पुढील २४ तासांतील सर्वोत्तम वेळ",
    forecastTitle: "पुढील २४ तासांचे नियोजन (अंदाज)",
    forecastSubtitle: "अंदाजित PM2.5 (µg/m³) आणि वाऱ्याच्या वेगाप्रमाणे बाहेरच्या कामांचे नियोजन करा",
    measuredBadge: "मोजलेले",
    modelledBadge: "मॉडेल (CAMS)",
    windStrong: "वेगवान वारा — प्रदूषण लवकर निवळते",
    windMod: "मध्यम वारा — स्थिर मिश्रण",
    windCalm: "शांत वारा — धूर व धूळ खाली अडकते",
    boundaryLayer: "बाउंड्री लेयर",
    rainWashout: "पावसामुळे स्वच्छता",
    active: "सक्रिय",
    dry: "कोरडे",
    pblLowNote: "कमी उंचीमुळे धूर जमिनीजवळ अडकतो",
    pblModNote: "मध्यम मिश्रण खोली",
    pblHighNote: "उंच थर — हवा सहज मिसळते",
    outdoorActivity: "बाहेरील हालचाली",
    maskFiltration: "मास्क व हवा खेळती ठेवणे",
    cleanestWindow: "पुढील २४ तासांतील सर्वात स्वच्छ वेळ",
    cbpfNote: "शांत वाऱ्यात उच्च शक्यता स्थानिक प्रदूषण दर्शवते; वेगवान वाऱ्यात दूरवरून येणारे प्रदूषण.",
    cbpfCalm: "शांत <6 km/h",
    cbpfMod: "मध्यम 6–14",
    cbpfStrong: "वेगवान >14",
    fires24h: "२४ तासांतील आगी",
    upwind: "वाऱ्याच्या दिशेने",
    airParcel24h: "२४ तास हवा प्रवास",
    pollutantShareSub: "मोजलेल्या प्रदूषकांचा सध्याचा वाटा",
    categories: {
      Good: "चांगले",
      Satisfactory: "समाधानकारक",
      "Moderately Polluted": "मध्यम प्रदूषित",
      Poor: "वाईट",
      "Very Poor": "खूप वाईट",
      Severe: "अतिशय गंभीर",
    },
    healthByCategory: {
      Good: {
        outdoor: "सर्व बाहेरील व्यायाम आणि कामांसाठी सुरक्षित.",
        mask: "मास्कची गरज नाही.",
        ventilation: "ताज्या हवेसाठी खिडक्या उघड्या ठेवा.",
      },
      Satisfactory: {
        outdoor: "बहुतेकांसाठी ठीक; दम्याच्या रुग्णांनी काळजी घ्यावी.",
        mask: "संवेदनशील प्रवाशांसाठी ऐच्छिक.",
        ventilation: "सामान्य हवा खेळती ठेवा.",
      },
      "Moderately Polluted": {
        outdoor: "मुले, ज्येष्ठ नागरिक आणि हृदय/फुफ्फुसाच्या रुग्णांनी बाहेरील श्रम कमी करावेत.",
        mask: "गर्दीच्या रस्त्यांवर N95 मास्क वापरा.",
        ventilation: "दुपारी थोडा वेळ खिडक्या उघडा.",
      },
      Poor: {
        outdoor: "कठीण व्यायाम घरातच करा; संवेदनशील गटांनी बाहेर जाणे टाळावे.",
        mask: "बाहेर जाताना N95/FFP2 मास्क वापरा.",
        ventilation: "सकाळ-संध्याकाळ खिडक्या बंद ठेवा व HEPA वापरा.",
      },
      "Very Poor": {
        outdoor: "बाहेरील व्यायाम टाळा; मुले व ज्येष्ठांना घरात ठेवा.",
        mask: "अत्यावश्यक प्रवासात N95 मास्क अनिवार्य आहे.",
        ventilation: "खिडक्या बंद ठेवून सतत HEPA फिल्टर चालवा.",
      },
      Severe: {
        outdoor: "घरातच राहा; सर्व बाहेरील शारीरिक हालचाली टाळा.",
        mask: "बाहेर पडणे अपरिहार्य असल्यास N95/FFP2 मास्क लावा.",
        ventilation: "सर्व खिडक्या बंद ठेवा आणि एअर प्युरिफायर पूर्ण क्षमतेने चालवा.",
      },
    },
  },
  ML: {
    aiAssistantBtn: "AI അസിസ്റ്റന്റ്",
    askAiBtn: "AeroTrace AI-യോട് ചോദിക്കുക",
    bestNext24h: "അടുത്ത 24 മണിക്കൂറിലെ മികച്ച സമയം",
    forecastTitle: "അടുത്ത 24 മണിക്കൂർ ആക്ഷൻ പ്ലാനർ (പ്രവചനം)",
    forecastSubtitle: "പ്രവചിച്ച PM2.5 (µg/m³), കാറ്റിന്റെ വേഗത എന്നിവ അനുസരിച്ച് പുറത്തെ യാത്രകൾ പ്ലാൻ ചെയ്യുക",
    measuredBadge: "അളന്നത്",
    modelledBadge: "മോഡൽ (CAMS)",
    windStrong: "ശക്തമായ കാറ്റ് — മലിനീകരണം വേഗം മാറും",
    windMod: "മിതമായ കാറ്റ് — സാധാരണ വായുസഞ്ചാരം",
    windCalm: "ശാന്തമായ കാറ്റ് — പുകയും പൊടിയും തങ്ങിനിൽക്കും",
    boundaryLayer: "ബൗണ്ടറി ലെയർ",
    rainWashout: "മഴയിലൂടെ ശുദ്ധീകരണം",
    active: "സജീവം",
    dry: "വരണ്ടത്",
    pblLowNote: "താഴ്ന്ന നിരപ്പ് പുകയെ ഭൂമിക്ക് സമീപം തടയുന്നു",
    pblModNote: "മിതമായ വായു മിശ്രണ ആഴം",
    pblHighNote: "ഉയർന്ന നിരപ്പ് — വായു സ്വതന്ത്രമായി കലരുന്നു",
    outdoorActivity: "പുറത്തെ പ്രവർത്തനങ്ങൾ",
    maskFiltration: "മാസ്കും വായുസഞ്ചാരവും",
    cleanestWindow: "അടുത്ത 24 മണിക്കൂറിലെ ഏറ്റവും ശുദ്ധമായ സമയം",
    cbpfNote: "കുറഞ്ഞ കാറ്റിലെ ഉയർന്ന സാധ്യത പ്രാദേശിക മലിനീകരണവും ശക്തമായ കാറ്റിലേത് ദൂരെ നിന്നുള്ള പുകയുമാണ് കാണിക്കുന്നത്.",
    cbpfCalm: "ശാന്തം <6 km/h",
    cbpfMod: "മിതം 6–14",
    cbpfStrong: "ശക്തം >14",
    fires24h: "24h പ്രാദേശിക തീപിടുത്തം",
    upwind: "കാറ്റിന്റെ ദിശയിൽ",
    airParcel24h: "24h വായു സഞ്ചാരം",
    pollutantShareSub: "നിലവിൽ അളന്ന മലിനീകരണ ഘടകങ്ങളുടെ പങ്ക്",
    categories: {
      Good: "നല്ലത്",
      Satisfactory: "തൃപ്തികരം",
      "Moderately Polluted": "മിതമായ മലിനീകരണം",
      Poor: "മോശം",
      "Very Poor": "വളരെ മോശം",
      Severe: "അതിതീവ്രം",
    },
    healthByCategory: {
      Good: {
        outdoor: "പുറത്തെ എല്ലാ വ്യായാമങ്ങൾക്കും പ്രവർത്തനങ്ങൾക്കും സുരക്ഷിതം.",
        mask: "മാസ്ക് ആവശ്യമില്ല.",
        ventilation: "ശുദ്ധവായുവിനായി ജനാലകൾ തുറന്നിടുക.",
      },
      Satisfactory: {
        outdoor: "ഭൂരിഭാഗം പേർക്കും അനുയോജ്യം; ആസ്ത്മ രോഗികൾ ശ്രദ്ധിക്കുക.",
        mask: "സെൻസിറ്റീവ് ആയവർക്ക് ഓപ്ഷണൽ.",
        ventilation: "സാധാരണ വായുസഞ്ചാരം നിലനിർത്തുക.",
      },
      "Moderately Polluted": {
        outdoor: "കുട്ടികൾ, മുതിർന്നവർ, ശ്വാസകോശ/ഹൃദ്രോഗികൾ പുറത്തെ അധ്വാനം കുറയ്ക്കുക.",
        mask: "തിരക്കേറിയ റോഡുകളിൽ N95 മാസ്ക് ധരിക്കുക.",
        ventilation: "ഉച്ചസമയത്ത് കുറച്ചുനേരം ജനാലകൾ തുറക്കാം.",
      },
      Poor: {
        outdoor: "കഠിനമായ വ്യായാമം വീടിനുള്ളിൽ ചെയ്യുക; സെൻസിറ്റീവ് വിഭാഗങ്ങൾ പുറത്തിറങ്ങരുത്.",
        mask: "പുറത്തിറങ്ങുമ്പോൾ N95/FFP2 മാസ്ക് ധരിക്കുക.",
        ventilation: "രാവിലെയും വൈകുന്നേരവും ജനാലകൾ അടച്ച് HEPA ഉപയോഗിക്കുക.",
      },
      "Very Poor": {
        outdoor: "പുറത്തെ വ്യായാമം ഒഴിവാക്കുക; കുട്ടികളെയും പ്രായമായവരെയും അകത്ത് നിർത്തുക.",
        mask: "അത്യാവശ്യ യാത്രകളിൽ N95 മാസ്ക് നിർബന്ധമാണ്.",
        ventilation: "ജനാലകൾ അടച്ച് തുടർച്ചയായി HEPA ഫിൽട്ടർ പ്രവർത്തിപ്പിക്കുക.",
      },
      Severe: {
        outdoor: "വീടിനുള്ളിൽ തന്നെ തുടരുക; പുറത്തെ എല്ലാ പ്രവർത്തനങ്ങളും ഒഴിവാക്കുക.",
        mask: "പുറത്തിറങ്ങേണ്ടി വന്നാൽ N95/FFP2 നിർബന്ധമായും ധരിക്കുക.",
        ventilation: "എല്ലാ ജനാലകളും അടച്ച് എയർ പ്യൂരിഫയർ പ്രവർത്തിപ്പിക്കുക.",
      },
    },
  },
};

export function getLocalizedExtras(lang: string): LocalizedExtras {
  return EXTRAS[(lang as LangCode) in EXTRAS ? (lang as LangCode) : "EN"];
}
