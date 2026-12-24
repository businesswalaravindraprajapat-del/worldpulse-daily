// Languages, Country Auto-Detection & UI Copy Dictionary

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr', mode: 'native' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr', mode: 'native' },
  { code: 'es', label: 'Spanish', native: 'Español', dir: 'ltr', mode: 'translate' },
  { code: 'fr', label: 'French', native: 'Français', dir: 'ltr', mode: 'translate' },
  { code: 'ar', label: 'Arabic', native: 'العربية', dir: 'rtl', mode: 'translate' },
  { code: 'de', label: 'German', native: 'Deutsch', dir: 'ltr', mode: 'translate' },
  { code: 'ja', label: 'Japanese', native: '日本語', dir: 'ltr', mode: 'translate' },
  { code: 'pt', label: 'Portuguese', native: 'Português', dir: 'ltr', mode: 'translate' },
  { code: 'ru', label: 'Russian', native: 'Русский', dir: 'ltr', mode: 'translate' },
  { code: 'ko', label: 'Korean', native: '한국어', dir: 'ltr', mode: 'translate' },
  { code: 'zh-CN', label: 'Chinese', native: '中文', dir: 'ltr', mode: 'translate' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', dir: 'ltr', mode: 'translate' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', dir: 'ltr', mode: 'translate' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', dir: 'ltr', mode: 'translate' },
  { code: 'ur', label: 'Urdu', native: 'اردو', dir: 'rtl', mode: 'translate' }
];

export const COUNTRIES = [
  { code: 'ALL', flag: '🌍', labelEn: 'All Countries', labelHi: 'सभी देश', defaultLang: 'en' },
  { code: 'IN', flag: '🇮🇳', labelEn: 'India', labelHi: 'भारत', defaultLang: 'hi' },
  { code: 'US', flag: '🇺🇸', labelEn: 'United States', labelHi: 'अमेरिका', defaultLang: 'en' },
  { code: 'CN', flag: '🇨🇳', labelEn: 'China', labelHi: 'चीन', defaultLang: 'zh-CN' },
  { code: 'KE', flag: '🇰🇪', labelEn: 'Kenya / Africa', labelHi: 'केन्या / अफ्रीका', defaultLang: 'en' },
  { code: 'GLOBAL', flag: '🌐', labelEn: 'Global / Multi', labelHi: 'दुनिया भर में', defaultLang: 'en' }
];

export const CATEGORIES = [
  { id: 'all', en: 'Top Stories', hi: 'प्रमुख ख़बरें' },
  { id: 'viral', en: 'Viral & Trending', hi: 'वायरल और ट्रेंडिंग' },
  { id: 'world', en: 'World', hi: 'दुनिया' },
  { id: 'health', en: 'Health', hi: 'स्वास्थ्य' },
  { id: 'tech', en: 'Tech & Space', hi: 'टेक और स्पेस' },
  { id: 'business', en: 'Markets', hi: 'बाज़ार' },
  { id: 'sports', en: 'Sports', hi: 'खेल' },
  { id: 'entertainment', en: 'Culture & Film', hi: 'मनोरंजन' },
  { id: 'education', en: 'Education', hi: 'शिक्षा' }
];

// Best-effort offline auto-detection of country & language using browser timezone/locale
export function detectRegionAndLanguage() {
  try {
    const navLang = (navigator.language || 'en').toLowerCase();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';

    let country = 'GLOBAL';
    let lang = 'en';

    if (tz.includes('Kolkata') || tz.includes('Calcutta') || navLang.startsWith('hi') || navLang.endsWith('-in')) {
      country = 'IN';
      lang = navLang.startsWith('hi') ? 'hi' : 'en';
    } else if (tz.includes('America/')) {
      country = 'US';
      lang = navLang.startsWith('es') ? 'es' : navLang.startsWith('pt') ? 'pt' : 'en';
    } else if (tz.includes('Tokyo') || navLang.startsWith('ja')) {
      country = 'GLOBAL';
      lang = 'ja';
    } else if (tz.includes('Shanghai') || tz.includes('Beijing') || navLang.startsWith('zh')) {
      country = 'CN';
      lang = 'zh-CN';
    } else if (tz.includes('Nairobi')) {
      country = 'KE';
      lang = 'en';
    } else if (tz.includes('Paris') || navLang.startsWith('fr')) {
      lang = 'fr';
    } else if (tz.includes('Berlin') || navLang.startsWith('de')) {
      lang = 'de';
    } else if (tz.includes('Dubai') || tz.includes('Riyadh') || navLang.startsWith('ar')) {
      lang = 'ar';
    } else if (tz.includes('Seoul') || navLang.startsWith('ko')) {
      lang = 'ko';
    } else if (tz.includes('Moscow') || navLang.startsWith('ru')) {
      lang = 'ru';
    }

    return { country, lang };
  } catch {
    return { country: 'GLOBAL', lang: 'en' };
  }
}

export const UI_TEXT = {
  en: {
    navHome: 'Headlines',
    navExams: 'Exams & Results',
    navRecap: 'Kal Kya Bita',
    navAdvertise: 'Advertise',
    navStudio: 'CEO Studio',
    editionLabel: 'Daily Global Edition',
    searchPlaceholder: 'Search headlines, countries, topics…',
    readFull: 'Read Full Report',
    whyItMatters: 'Why It Matters',
    whereWhen: 'Location & Date',
    keyFacts: 'Key Facts',
    trendingSearches: 'What People Are Searching',
    dailyShortlistTitle: 'Daily Shortlist — What Happened',
    dailyShortlistSub: 'Date-wise digest of major headlines, viral moments & health/tech breakthroughs from around the world.',
    dualMode: 'Dual',
    shareTitle: 'Share This Story',
    copyLink: 'Copy Link',
    copied: 'Copied!',
    sourceLabel: 'Verified Source',
    adBadge: 'Sponsored / Ad Slot',
    adPlaceholderTitle: 'Promote Your Brand Here',
    adPlaceholderCta: 'Book This Slot via UPI →',
    signInBtn: 'Sign in with Google',
    signedInAs: 'Signed in',
    prefTitle: 'Country & Language',
    noResults: 'No matching stories found. Try another country, category, or search term.',
    footerTagline: 'Independent automated global news & viral digest platform. Every article is published in English & Hindi with instant translation for 14+ world languages.',
    backHome: '← Back to Headlines',
    relatedStories: 'More Global Stories',
    autoTranslateBanner: 'Showing automatic translation via Google Translate. Switch back to native English or Hindi anytime.'
  },
  hi: {
    navHome: 'ताज़ा ख़बरें',
    navExams: 'परीक्षा & रिज़ल्ट',
    navRecap: 'कल क्या बीता',
    navAdvertise: 'विज्ञापन दें',
    navStudio: 'CEO स्टूडियो',
    editionLabel: 'दैनिक वैश्विक संस्करण',
    searchPlaceholder: 'ख़बर, देश या विषय खोजें…',
    readFull: 'पूरी ख़बर पढ़ें',
    whyItMatters: 'यह क्यों ज़रूरी है',
    whereWhen: 'स्थान और तारीख',
    keyFacts: 'मुख्य तथ्य',
    trendingSearches: 'लोग सबसे ज़्यादा क्या खोज रहे हैं',
    dailyShortlistTitle: 'तारीख-वार शॉर्टलिस्ट — कल क्या बीता',
    dailyShortlistSub: 'हर तारीख की बड़ी सुर्खियाँ, वायरल ख़बरें और स्वास्थ्य/टेक अपडेट एक नज़र में।',
    dualMode: 'दोनों',
    shareTitle: 'इस ख़बर को शेयर करें',
    copyLink: 'लिंक कॉपी करें',
    copied: 'कॉपी हो गया!',
    sourceLabel: 'प्रमाणित स्रोत',
    adBadge: 'विज्ञापन स्थान',
    adPlaceholderTitle: 'यहाँ अपना विज्ञापन लगाएं',
    adPlaceholderCta: 'UPI से यह स्लॉट बुक करें →',
    signInBtn: 'Google से लॉगिन करें',
    signedInAs: 'लॉगिन है',
    prefTitle: 'देश और भाषा',
    noResults: 'कोई ख़बर नहीं मिली। कोई दूसरा देश, कैटेगरी या शब्द चुनें।',
    footerTagline: 'दैनिक वैश्विक न्यूज़ और वायरल डाइजेस्ट प्लेटफ़ॉर्म। हर ख़बर हिन्दी और अंग्रेज़ी में उपलब्ध है और 14+ विश्व भाषाओं में तुरंत बदलती है।',
    backHome: '← सभी ख़बरों पर वापस जाएं',
    relatedStories: 'और भी बड़ी ख़बरें',
    autoTranslateBanner: 'Google Translate से स्वचालित अनुवाद चालू है। कभी भी मूल हिन्दी या English पर लौट सकते हैं।'
  }
};

export function getUi(lang) {
  return lang === 'hi' ? UI_TEXT.hi : UI_TEXT.en;
}

export function formatReadableDate(isoDate, lang = 'en') {
  try {
    const dt = new Date(`${isoDate}T00:00:00Z`);
    return dt.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    });
  } catch {
    return isoDate;
  }
}

// Helper to inject Google Translate script only when user selects a non-native language
export function applyGoogleTranslate(langCode) {
  if (typeof window === 'undefined') return;
  if (langCode === 'en' || langCode === 'hi') {
    // Clear googtrans cookie and restore original
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = '';
      select.dispatchEvent(new Event('change'));
    }
    return;
  }

  document.cookie = `googtrans=/en/${langCode}; path=/;`;
  window.googleTranslateElementInit = () => {
    if (!window.google?.translate?.TranslateElement) return;
    new window.google.translate.TranslateElement(
      {
        pageLanguage: 'en',
        includedLanguages: 'hi,es,fr,ar,de,ja,pt,ru,ko,zh-CN,bn,ta,mr,ur',
        autoDisplay: false
      },
      'google_translate_hidden'
    );
    setTimeout(() => {
      const select = document.querySelector('.goog-te-combo');
      if (select) {
        select.value = langCode;
        select.dispatchEvent(new Event('change'));
      }
    }, 500);
  };

  if (!document.getElementById('google-translate-script')) {
    const s = document.createElement('script');
    s.id = 'google-translate-script';
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async = true;
    document.body.appendChild(s);
  } else {
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = langCode;
      select.dispatchEvent(new Event('change'));
    }
  }
}
