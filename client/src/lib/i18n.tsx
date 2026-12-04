import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Lang = "en" | "hi" | "te" | "ta";

export const LANGS: { id: Lang; label: string; native: string }[] = [
  { id: "en", label: "English", native: "English" },
  { id: "hi", label: "Hindi", native: "हिन्दी" },
  { id: "te", label: "Telugu", native: "తెలుగు" },
  { id: "ta", label: "Tamil", native: "தமிழ்" },
];

const en = {
  "nav.watchlist": "Watchlist",
  "nav.how": "How it works",
  "nav.fees": "Fee anatomy",
  "nav.savings": "Savings",
  "nav.freshness": "Data",
  "nav.kitchen": "Kitchen",
  "nav.restaurants": "Restaurants",
  "common.newSearch": "New search",
  "common.cheapest": "Cheapest",
  "common.saving": "Saving",
  "common.viewBill": "View bill",
  "common.compareAnother": "Compare another dish…",
  "common.loading": "Loading the ledger…",
  "compare.lineByLine": "Line by line",
  "compare.theLedger": "The ledger",
  "compare.ledgerHint": "Every fee, side by side. Tap a column for the full bill.",
  "compare.filtersSort": "Filters & sort",
  "compare.howTotal": "How the total is built",
  "compare.simulatedQuotes": "Simulated quotes",
  "compare.nothingSurvives": "Nothing survives those filters.",
  "compare.resetFilters": "Reset filters",
  "compare.watchPrice": "Watch price",
  "compare.orderHere": "I ordered here",
  "compare.timing": "Timing",
  "compare.dealStack": "Deal stack",
  "compare.split": "Split bill",
  "compare.reports": "Crowd prices",
  "home.title": "The menu price is a rumour.",
  "home.subtitle": "PlateIQ prices one dish on every delivery app — fees, surge, GST and the best coupon included — and prints the cheapest bill.",
  "home.searchPlaceholder": "Search a dish — biryani, dosa, pizza…",
  "home.trending": "Trending in",
  "home.tools": "More than a price check",
  "savings.title": "Your monthly receipt",
  "savings.empty": "No orders logged yet.",
  "freshness.title": "How fresh is the ledger?",
  "kitchen.title": "Kitchen pricing desk",
  "reports.add": "Report a price",
  "reports.sample": "Sample",
  "alerts.enable": "Enable price alerts",
  "alerts.enabled": "Alerts on",
} as const;

export type MessageKey = keyof typeof en;
type Dict = Record<MessageKey, string>;

const hi: Dict = {
  "nav.watchlist": "वॉचलिस्ट",
  "nav.how": "यह कैसे काम करता है",
  "nav.fees": "फीस का हिसाब",
  "nav.savings": "बचत",
  "nav.freshness": "डेटा",
  "nav.kitchen": "किचन",
  "nav.restaurants": "रेस्टोरेंट",
  "common.newSearch": "नई खोज",
  "common.cheapest": "सबसे सस्ता",
  "common.saving": "बचत",
  "common.viewBill": "बिल देखें",
  "common.compareAnother": "दूसरा व्यंजन तुलना करें…",
  "common.loading": "बिल तैयार हो रहा है…",
  "compare.lineByLine": "लाइन दर लाइन",
  "compare.theLedger": "बही-खाता",
  "compare.ledgerHint": "हर फीस, अगल-बगल। पूरा बिल देखने के लिए कॉलम दबाएँ।",
  "compare.filtersSort": "फ़िल्टर और क्रम",
  "compare.howTotal": "कुल कैसे बनता है",
  "compare.simulatedQuotes": "अनुमानित दाम",
  "compare.nothingSurvives": "इन फ़िल्टर से कुछ नहीं बचा।",
  "compare.resetFilters": "फ़िल्टर हटाएँ",
  "compare.watchPrice": "दाम पर नज़र",
  "compare.orderHere": "मैंने यहाँ ऑर्डर किया",
  "compare.timing": "समय",
  "compare.dealStack": "ऑफ़र ढेर",
  "compare.split": "बिल बाँटें",
  "compare.reports": "लोगों के दाम",
  "home.title": "मेन्यू का दाम सिर्फ़ अफ़वाह है।",
  "home.subtitle": "PlateIQ हर ऐप पर एक व्यंजन का असली दाम — फीस, सर्ज, GST और सबसे अच्छा कूपन — जोड़कर सबसे सस्ता बिल दिखाता है।",
  "home.searchPlaceholder": "व्यंजन खोजें — बिरयानी, डोसा, पिज़्ज़ा…",
  "home.trending": "लोकप्रिय",
  "home.tools": "सिर्फ़ दाम की तुलना से आगे",
  "savings.title": "आपकी मासिक रसीद",
  "savings.empty": "अभी कोई ऑर्डर दर्ज नहीं।",
  "freshness.title": "बही-खाता कितना ताज़ा है?",
  "kitchen.title": "किचन प्राइसिंग डेस्क",
  "reports.add": "दाम बताएँ",
  "reports.sample": "नमूना",
  "alerts.enable": "दाम अलर्ट चालू करें",
  "alerts.enabled": "अलर्ट चालू",
};

const te: Dict = {
  "nav.watchlist": "వాచ్‌లిస్ట్",
  "nav.how": "ఇది ఎలా పనిచేస్తుంది",
  "nav.fees": "ఫీజుల వివరాలు",
  "nav.savings": "పొదుపు",
  "nav.freshness": "డేటా",
  "nav.kitchen": "కిచెన్",
  "nav.restaurants": "రెస్టారెంట్లు",
  "common.newSearch": "కొత్త వెతుకుడు",
  "common.cheapest": "అతి చవకైనది",
  "common.saving": "పొదుపు",
  "common.viewBill": "బిల్లు చూడండి",
  "common.compareAnother": "మరో వంటకం పోల్చండి…",
  "common.loading": "బిల్లు సిద్ధమవుతోంది…",
  "compare.lineByLine": "లైన్ వారీగా",
  "compare.theLedger": "లెడ్జర్",
  "compare.ledgerHint": "ప్రతి ఫీజు పక్కపక్కనే. పూర్తి బిల్లుకు కాలమ్ నొక్కండి.",
  "compare.filtersSort": "ఫిల్టర్లు & క్రమం",
  "compare.howTotal": "మొత్తం ఎలా లెక్కిస్తారు",
  "compare.simulatedQuotes": "అంచనా ధరలు",
  "compare.nothingSurvives": "ఈ ఫిల్టర్లతో ఏదీ మిగలలేదు.",
  "compare.resetFilters": "ఫిల్టర్లు తీసేయండి",
  "compare.watchPrice": "ధరపై నిఘా",
  "compare.orderHere": "నేను ఇక్కడ ఆర్డర్ చేశాను",
  "compare.timing": "సమయం",
  "compare.dealStack": "ఆఫర్ల కుప్ప",
  "compare.split": "బిల్లు పంపిణీ",
  "compare.reports": "ప్రజల ధరలు",
  "home.title": "మెనూ ధర ఒక పుకారు మాత్రమే.",
  "home.subtitle": "PlateIQ ప్రతి యాప్‌లో ఒక వంటకం అసలు ఖర్చు — ఫీజులు, సర్జ్, GST, ఉత్తమ కూపన్ — లెక్కించి అతి చవకైన బిల్లు చూపిస్తుంది.",
  "home.searchPlaceholder": "వంటకం వెతకండి — బిర్యానీ, దోస, పిజ్జా…",
  "home.trending": "ప్రసిద్ధమైనవి",
  "home.tools": "కేవలం ధర పోలికకు మించి",
  "savings.title": "మీ నెలవారీ రసీదు",
  "savings.empty": "ఇంకా ఆర్డర్లు నమోదు కాలేదు.",
  "freshness.title": "లెడ్జర్ ఎంత తాజాగా ఉంది?",
  "kitchen.title": "కిచెన్ ప్రైసింగ్ డెస్క్",
  "reports.add": "ధరను నివేదించండి",
  "reports.sample": "నమూనా",
  "alerts.enable": "ధర హెచ్చరికలు ఆన్ చేయండి",
  "alerts.enabled": "హెచ్చరికలు ఆన్",
};

const ta: Dict = {
  "nav.watchlist": "கண்காணிப்பு",
  "nav.how": "இது எப்படி வேலை செய்கிறது",
  "nav.fees": "கட்டண விவரம்",
  "nav.savings": "சேமிப்பு",
  "nav.freshness": "தரவு",
  "nav.kitchen": "சமையலறை",
  "nav.restaurants": "உணவகங்கள்",
  "common.newSearch": "புதிய தேடல்",
  "common.cheapest": "மிக மலிவானது",
  "common.saving": "சேமிப்பு",
  "common.viewBill": "பில் பார்க்க",
  "common.compareAnother": "வேறு உணவை ஒப்பிடு…",
  "common.loading": "பில் தயாராகிறது…",
  "compare.lineByLine": "வரி வரியாக",
  "compare.theLedger": "பேரேடு",
  "compare.ledgerHint": "ஒவ்வொரு கட்டணமும் பக்கத்து பக்கத்தில். முழு பில்லுக்கு நெடுவரிசையைத் தட்டவும்.",
  "compare.filtersSort": "வடிகட்டிகள் & வரிசை",
  "compare.howTotal": "மொத்தம் எப்படி கணக்கிடப்படுகிறது",
  "compare.simulatedQuotes": "மதிப்பிடப்பட்ட விலைகள்",
  "compare.nothingSurvives": "இந்த வடிகட்டிகளில் எதுவும் தேறவில்லை.",
  "compare.resetFilters": "வடிகட்டிகளை நீக்கு",
  "compare.watchPrice": "விலையைக் கண்காணி",
  "compare.orderHere": "நான் இங்கே ஆர்டர் செய்தேன்",
  "compare.timing": "நேரம்",
  "compare.dealStack": "ஆஃபர் அடுக்கு",
  "compare.split": "பில் பங்கீடு",
  "compare.reports": "மக்கள் விலைகள்",
  "home.title": "மெனு விலை ஒரு வதந்தி.",
  "home.subtitle": "PlateIQ ஒவ்வொரு ஆப்பிலும் ஒரு உணவின் உண்மையான செலவை — கட்டணங்கள், சர்ஜ், GST, சிறந்த கூப்பன் — கணக்கிட்டு மலிவான பில்லைக் காட்டுகிறது.",
  "home.searchPlaceholder": "உணவைத் தேடு — பிரியாணி, தோசை, பீட்சா…",
  "home.trending": "பிரபலமானவை",
  "home.tools": "விலை ஒப்பீட்டைத் தாண்டி",
  "savings.title": "உங்கள் மாதாந்திர ரசீது",
  "savings.empty": "இன்னும் ஆர்டர்கள் பதிவாகவில்லை.",
  "freshness.title": "பேரேடு எவ்வளவு புதியது?",
  "kitchen.title": "சமையலறை விலை மேசை",
  "reports.add": "விலையைப் பகிர்",
  "reports.sample": "மாதிரி",
  "alerts.enable": "விலை எச்சரிக்கைகளை இயக்கு",
  "alerts.enabled": "எச்சரிக்கைகள் இயக்கம்",
};

const DICTS: Record<Lang, Dict> = { en, hi, te, ta };
const STORAGE_KEY = "plateiq.lang.v1";

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey) => string;
}

const I18nContext = createContext<I18nValue>({
  lang: "en",
  setLang: () => undefined,
  t: (key) => en[key],
});

function initialLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
    return stored && stored in DICTS ? stored : "en";
  } catch {
    return "en";
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures.
    }
    document.documentElement.lang = next;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t: (key) => DICTS[lang][key] ?? en[key] }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
