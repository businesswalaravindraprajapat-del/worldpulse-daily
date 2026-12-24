# WorldPulse Daily 🌍📰

Global viral, trending, health, tech, markets, sports & entertainment news blog — published in **English + हिन्दी + Dual Side-by-Side Mode**, with **auto-translation for 15 world languages**, **date-wise "Kal Kya Bita" shortlists**, **photo reports**, **SEO automation**, and **direct UPI / AdSense monetization hooks**.

## Features Included on Day 1
- **10 Verified Global News Stories (Dec 22–24, 2026)** with bespoke high-resolution local editorial photos (`public/images/`) — zero broken links.
- **3 Native Reading Modes:** `English` | `हिन्दी` | `Dual (Side-by-Side)` + **15-Language Global Selector** (auto-detects region/language and supports RTL for Arabic/Urdu).
- **Date-Wise "Kal Kya Bita" Shortlist (`#/recap`)** covering Dec 24 (Today), Dec 23 (Kal), and Dec 22 with full location details, key facts, and "Why It Matters".
- **Country & Category Filters** (All Countries, India, USA, China, Kenya/Africa, Global).
- **SEO & Growth Engine** (`scripts/generate-seo.mjs`): auto-generates `sitemap.xml`, `rss.xml`, and `robots.txt` on every build, plus dynamic JSON-LD `NewsArticle` schema per story and Trending Searches widget.
- **Direct Monetization (`#/advertise`)**: honest self-serve ad booking flow with real UPI QR code generation (active once you enter your own `upiId`), Razorpay/Stripe checkout links, and Google AdSense slot placeholders. **No fake checkout or fake sponsors.**
- **CEO Studio (`#/studio`)**: live bilingual article composer, JSON exporter, and launch checklist.
- **Automated Daily Publishing** (`.github/workflows/daily-news.yml`): runs twice daily (08:00 AM IST & 06:00 PM IST), pulls verified global RSS headlines, optionally rewrites them in crisp English + Hindi using `GEMINI_API_KEY`, updates `sitemap.xml` & `rss.xml`, and redeploys automatically.

## Setup Your Own Accounts (Required for Live Payments, Login & AI Rewrites)
Open [`src/config/site.js`](src/config/site.js):
1. **Direct UPI Payments:** set `monetization.upiId` to your real UPI ID (e.g. `yourname@okaxis`), or set `razorpayLink` / `stripeLink`. All payments go **directly** to your bank account.
2. **Google AdSense:** set `monetization.adSenseClientId` and `adSlots`.
3. **Live Gmail / Google Sign-In:** add your OAuth Client ID to `auth.googleClientId` (free from Google Cloud Console).
4. **AI Bilingual Daily Auto-Posts:** in GitHub Repo → **Settings → Secrets and variables → Actions**, add a repository secret named `GEMINI_API_KEY`.

## Local Development
```bash
npm install
npm run dev
npm run build
```
