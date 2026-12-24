// WorldPulse Daily — Central Site, Monetization, Auth & Automation Config
// Replace placeholder values below with your own live accounts/IDs before going live.
// NOTE: This app NEVER processes or holds payments itself — every UPI/Razorpay/AdSense
//       payment goes directly to the owner's configured account.

export const SITE_CONFIG = {
  brandName: 'WorldPulse Daily',
  tagline: {
    en: 'Global Viral & Trending News in Your Language',
    hi: 'दुनिया की हर बड़ी और वायरल ख़बर — रोज़ आपकी भाषा में'
  },
  siteUrl: 'https://businesswalaravindraprajapat-del.github.io/worldpulse-daily',
  contactEmail: 'ads@worldpulsedaily.example',
  whatsappNumber: '', // e.g. '919876543210' (without +) for direct ad inquiries
  social: {
    x: '',
    youtube: '',
    telegram: '',
    instagram: ''
  },

  // Direct Monetization & Payments (goes STRAIGHT to owner's bank/UPI account)
  monetization: {
    upiId: '', // e.g. 'yourname@okaxis' — leave blank until you enter your real UPI ID
    upiPayeeName: 'WorldPulse Daily',
    razorpayLink: '', // e.g. 'https://rzp.io/l/your-ad-link'
    stripeLink: '', // e.g. 'https://buy.stripe.com/...'
    adSenseClientId: '', // e.g. 'ca-pub-XXXXXXXXXXXXXXXX'
    adSlots: {
      topLeaderboard: '', // AdSense slot ID
      inFeedNative: '',
      sidebarBox: '',
      articleFooter: ''
    },
    packages: [
      {
        id: 'starter-feed',
        slot: 'In-Feed Native Card',
        slotHi: 'न्यूज़ फ़ीड कार्ड विज्ञापन',
        priceInr: 499,
        priceUsd: 6,
        durationDays: 7,
        descEn: 'Appears between trending global stories on home & category feeds.',
        descHi: 'होमपेज और कैटेगरी फ़ीड में ट्रेंडिंग खबरों के बीच दिखाई देगा।'
      },
      {
        id: 'sidebar-spotlight',
        slot: 'Sidebar Spotlight Box',
        slotHi: 'साइडबार स्पॉटलाइट बॉक्स',
        priceInr: 999,
        priceUsd: 12,
        durationDays: 15,
        descEn: 'High-visibility sticky card on desktop feeds and article pages.',
        descHi: 'डेस्कटॉप फ़ीड और हर खबर के साइडबार में लगातार दिखाई देगा।'
      },
      {
        id: 'hero-leaderboard',
        slot: 'Top Masthead Banner',
        slotHi: 'टॉप हेडर बैनर विज्ञापन',
        priceInr: 1999,
        priceUsd: 24,
        durationDays: 30,
        descEn: 'Full-width editorial banner displayed at the top of every page.',
        descHi: 'वेबसाइट के हर पेज के सबसे ऊपर पूरा चौड़ा बैनर दिखेगा।'
      }
    ]
  },

  // Optional Real Google / Gmail Sign-In (Google Identity Services OAuth Client ID)
  // Get one free at https://console.cloud.google.com/apis/credentials
  auth: {
    googleClientId: '', // e.g. '1234567890-abcdef.apps.googleusercontent.com'
    enabled: true
  },

  // Optional GitHub repo info for direct one-click commits from Creator Studio
  github: {
    owner: 'businesswalaravindraprajapat-del',
    repo: 'worldpulse-daily',
    branch: 'main'
  },

  // Automation schedule metadata
  automation: {
    dailyScheduleIst: '08:00 AM IST & 06:00 PM IST',
    workflowFile: '.github/workflows/daily-news.yml',
    rssSourcesCount: 10
  }
};
