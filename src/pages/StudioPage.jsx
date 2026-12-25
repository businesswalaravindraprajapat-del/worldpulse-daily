import React, { useState } from 'react';
import { SlidersHorizontal, Copy, Check, Bot, ShieldCheck, Rocket, PlusCircle, Megaphone } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import { CATEGORIES, COUNTRIES } from '../lib/i18n.js';

export default function StudioPage({ lang, onAddLocalArticle }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const todayIso = new Date().toISOString().slice(0, 10);
  const [studioTab, setStudioTab] = useState('article'); // article | sponsor
  const [copied, setCopied] = useState(false);
  const [publishedNote, setPublishedNote] = useState('');

  const [draft, setDraft] = useState({
    date: todayIso,
    category: 'world',
    countryCode: 'IN',
    locationEn: '',
    locationHi: '',
    titleEn: '',
    summaryEn: '',
    bodyEn: '',
    titleHi: '',
    summaryHi: '',
    bodyHi: '',
    sourceName: '',
    sourceUrl: 'https://',
    image: './images/global_markets_desk.jpg'
  });

  const defaultExpiry = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  })();

  const [sponsor, setSponsor] = useState({
    slot: 'inFeedNative',
    title: '',
    titleHi: '',
    desc: '',
    descHi: '',
    cta: 'Visit →',
    targetUrl: 'https://',
    expiresAt: defaultExpiry
  });

  const slug = (draft.titleEn || 'new-story')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 56);

  const countryObj = COUNTRIES.find((c) => c.code === draft.countryCode) || COUNTRIES[1];

  const builtArticle = {
    id: `${slug}-${draft.date}`,
    slug: `${slug}-${draft.date}`,
    date: draft.date,
    publishedAt: new Date().toISOString(),
    timeIst: '10:00 IST',
    category: draft.category,
    tags: ['trending'],
    countryCode: draft.countryCode,
    countryLabel: { en: countryObj.labelEn, hi: countryObj.labelHi },
    countryFlag: countryObj.flag,
    badge: { en: 'New Report', hi: 'नई रिपोर्ट' },
    featured: false,
    location: { en: draft.locationEn || countryObj.labelEn, hi: draft.locationHi || draft.locationEn || countryObj.labelHi },
    image: draft.image,
    imageCaption: {
      en: draft.titleEn || 'Representative editorial photo',
      hi: draft.titleHi || draft.titleEn || 'प्रतीकात्मक समाचार चित्र'
    },
    sourceName: draft.sourceName || 'WorldPulse Editorial Desk',
    sourceUrl: draft.sourceUrl,
    readTime: '3 min',
    keywords: [draft.category, countryObj.labelEn, draft.date],
    en: {
      title: draft.titleEn || 'Untitled Story',
      summary: draft.summaryEn || 'Add a concise English summary.',
      locationDetail: draft.locationEn || countryObj.labelEn,
      whyItMatters: draft.summaryEn || 'Key global takeaway.',
      keyFacts: [draft.summaryEn || 'Add key fact 1'],
      body: (draft.bodyEn || draft.summaryEn || '').split('\n\n').filter(Boolean)
    },
    hi: {
      title: draft.titleHi || draft.titleEn || 'नई ख़बर',
      summary: draft.summaryHi || draft.summaryEn || 'संक्षिप्त हिन्दी सारांश जोड़ें।',
      locationDetail: draft.locationHi || draft.locationEn || countryObj.labelHi,
      whyItMatters: draft.summaryHi || draft.summaryEn || 'मुख्य वैश्विक महत्व।',
      keyFacts: [draft.summaryHi || draft.summaryEn || 'मुख्य तथ्य जोड़ें'],
      body: (draft.bodyHi || draft.summaryHi || draft.bodyEn || '').split('\n\n').filter(Boolean)
    }
  };

  const builtSponsor = {
    ...sponsor,
    titleHi: sponsor.titleHi || sponsor.title,
    descHi: sponsor.descHi || sponsor.desc,
    enabled: true
  };

  const jsonOutput = studioTab === 'sponsor'
    ? JSON.stringify(builtSponsor, null, 2)
    : JSON.stringify(builtArticle, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handlePreviewAdd = (e) => {
    e.preventDefault();
    onAddLocalArticle(builtArticle);
    setPublishedNote(
      displayLang === 'hi'
        ? '✅ ख़बर अभी ब्राउज़र में लाइव जोड़ दी गई है! परमानेंट पब्लिश के लिए JSON src/data/articles.json में पेस्ट करें।'
        : '✅ Added live to this browser preview! Copy the JSON below into src/data/articles.json to publish permanently.'
    );
  };

  const hasRealEmail = !SITE_CONFIG.contactEmail.includes('.example');
  const checklist = [
    {
      label: displayLang === 'hi' ? 'UPI ID (डायरेक्ट बैंक पेमेंट)' : 'Owner UPI ID (Direct Bank Payments)',
      file: 'src/config/site.js → monetization.upiId',
      ready: Boolean(SITE_CONFIG.monetization.upiId)
    },
    {
      label: displayLang === 'hi' ? 'असली संपर्क ईमेल (Ad Leads के लिए)' : 'Real Contact Email (for Ad Leads)',
      file: 'src/config/site.js → contactEmail',
      ready: hasRealEmail
    },
    {
      label: displayLang === 'hi' ? 'Google AdSense Publisher ID + Slots' : 'Google AdSense Publisher ID & Slots',
      file: 'src/config/site.js → monetization.adSenseClientId',
      ready: Boolean(SITE_CONFIG.monetization.adSenseClientId)
    },
    {
      label: displayLang === 'hi' ? 'Google / Gmail लॉगिन Client ID' : 'Google Sign-In OAuth Client ID',
      file: 'src/config/site.js → auth.googleClientId',
      ready: Boolean(SITE_CONFIG.auth.googleClientId)
    },
    {
      label: displayLang === 'hi' ? 'Static OG/SEO HTML + News Sitemap' : 'Static OG/SEO HTML + News Sitemap',
      file: 'scripts/generate-seo.mjs (auto-runs on build)',
      ready: true
    },
    {
      label: displayLang === 'hi' ? '84.5% इमेज कंप्रेशन (4G तेज़ लोड)' : 'Image Compression (1.6 MB total)',
      file: 'public/images/*.jpg (progressive 1200px)',
      ready: true
    }
  ];

  return (
    <main className="container" style={{ marginBottom: 56 }}>
      <section className="page-hero">
        <div className="meta-row" style={{ color: 'var(--accent)' }}>
          <SlidersHorizontal size={15} />
          <span>{displayLang === 'hi' ? 'ओनर और CEO कंट्रोल डेस्क' : 'Owner & CEO Control Desk'}</span>
        </div>
        <h1>{displayLang === 'hi' ? 'WorldPulse CEO स्टूडियो' : 'WorldPulse CEO Studio'}</h1>
        <p>
          {displayLang === 'hi'
            ? 'नई द्वैभाषी ख़बरें पब्लिश करें, पेड UPI विज्ञापन अप्रूव करें, और कमाई सेटअप जांचें।'
            : 'Publish bilingual news reports, approve paid UPI sponsors for sponsors.json, and track your revenue readiness checklist.'}
        </p>

        <div className="date-tabs" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`pill country ${studioTab === 'article' ? 'active' : ''}`}
            onClick={() => setStudioTab('article')}
          >
            <PlusCircle size={14} /> {displayLang === 'hi' ? 'नई ख़बर लिखें' : 'Compose Story'}
          </button>
          <button
            type="button"
            className={`pill country ${studioTab === 'sponsor' ? 'active' : ''}`}
            onClick={() => setStudioTab('sponsor')}
          >
            <Megaphone size={14} /> {displayLang === 'hi' ? 'पेड विज्ञापन अप्रूव करें' : 'Approve Paid Sponsor'}
          </button>
        </div>
      </section>

      <div className="two-col-grid">
        {studioTab === 'article' ? (
          <div className="panel">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PlusCircle size={20} color="var(--accent)" />
              {displayLang === 'hi' ? 'नई ख़बर तैयार करें' : 'Compose New Bilingual Story'}
            </h2>
            {publishedNote && <div className="notice-box">{publishedNote}</div>}

            <form className="form-grid" onSubmit={handlePreviewAdd}>
              <div className="two-col-grid" style={{ gap: 10, marginBottom: 0 }}>
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                    {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>{c.en}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="two-col-grid" style={{ gap: 10, marginBottom: 0 }}>
                <div className="field">
                  <label>Country</label>
                  <select value={draft.countryCode} onChange={(e) => setDraft({ ...draft, countryCode: e.target.value })}>
                    {COUNTRIES.filter((c) => c.code !== 'ALL').map((c) => (
                      <option key={c.code} value={c.code}>{c.flag} {c.labelEn}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Cover Photo</label>
                  <select value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })}>
                    <option value="./images/christmas_india_2026.jpg">India / Civic / Festival</option>
                    <option value="./images/global_markets_desk.jpg">Global Markets</option>
                    <option value="./images/ces_2027_tech_preview.jpg">AI & Robotics</option>
                    <option value="./images/starship_catch.jpg">Space & Tech</option>
                    <option value="./images/health_who_lab.jpg">Health & Lab</option>
                    <option value="./images/hormuz_maritime_watch.jpg">Energy / Maritime</option>
                    <option value="./images/peru_andes_rescue.jpg">World / Climate</option>
                    <option value="./images/cricket_rajkot_night.jpg">Sports / Cricket</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Headline (English)</label>
                <input required value={draft.titleEn} onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })} placeholder="Clear SEO-friendly headline" />
              </div>
              <div className="field">
                <label>Summary (English)</label>
                <textarea rows={2} required value={draft.summaryEn} onChange={(e) => setDraft({ ...draft, summaryEn: e.target.value })} />
              </div>
              <div className="field">
                <label>हेडलाइन (हिन्दी)</label>
                <input value={draft.titleHi} onChange={(e) => setDraft({ ...draft, titleHi: e.target.value })} placeholder="हिन्दी में मुख्य शीर्षक" />
              </div>
              <div className="field">
                <label>सारांश (हिन्दी)</label>
                <textarea rows={2} value={draft.summaryHi} onChange={(e) => setDraft({ ...draft, summaryHi: e.target.value })} />
              </div>
              <div className="two-col-grid" style={{ gap: 10, marginBottom: 0 }}>
                <div className="field">
                  <label>Source Name</label>
                  <input value={draft.sourceName} onChange={(e) => setDraft({ ...draft, sourceName: e.target.value })} placeholder="Reuters / The Hindu" />
                </div>
                <div className="field">
                  <label>Source URL</label>
                  <input type="url" value={draft.sourceUrl} onChange={(e) => setDraft({ ...draft, sourceUrl: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="primary-btn">
                <Rocket size={15} /> {displayLang === 'hi' ? 'प्रीव्यू में जोड़ें और JSON बनाएं' : 'Add to Live Preview & Export JSON'}
              </button>
            </form>
          </div>
        ) : (
          <div className="panel">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Megaphone size={20} color="var(--accent)" />
              {displayLang === 'hi' ? 'नया पेड विज्ञापन जोड़ें (sponsors.json)' : 'Approve Paid Sponsor (sponsors.json)'}
            </h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 0 }}>
              {displayLang === 'hi'
                ? 'अपने बैंक में UPI पेमेंट वेरिफाई करने के बाद यहाँ विज्ञापन की जानकारी भरें और दाईं ओर का JSON src/data/sponsors.json की activeAds लिस्ट में पेस्ट करें।'
                : 'After verifying the UPI/Razorpay payment in your bank app, fill details below and paste the generated JSON into src/data/sponsors.json → activeAds.'}
            </p>
            <div className="form-grid">
              <div className="two-col-grid" style={{ gap: 10, marginBottom: 0 }}>
                <div className="field">
                  <label>Ad Slot</label>
                  <select value={sponsor.slot} onChange={(e) => setSponsor({ ...sponsor, slot: e.target.value })}>
                    <option value="topLeaderboard">Top Masthead Banner</option>
                    <option value="inFeedNative">In-Feed Native Card</option>
                    <option value="sidebarBox">Sidebar Spotlight Box</option>
                    <option value="articleFooter">Article Footer Banner</option>
                  </select>
                </div>
                <div className="field">
                  <label>Auto-Expires On</label>
                  <input type="date" value={sponsor.expiresAt} onChange={(e) => setSponsor({ ...sponsor, expiresAt: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Headline (English)</label>
                <input value={sponsor.title} onChange={(e) => setSponsor({ ...sponsor, title: e.target.value })} placeholder="e.g., Flat 40% Off JEE Crash Course" />
              </div>
              <div className="field">
                <label>हेडलाइन (हिन्दी)</label>
                <input value={sponsor.titleHi} onChange={(e) => setSponsor({ ...sponsor, titleHi: e.target.value })} placeholder="उदाहरण: JEE क्रैश कोर्स पर 40% छूट" />
              </div>
              <div className="field">
                <label>Short Description</label>
                <input value={sponsor.desc} onChange={(e) => setSponsor({ ...sponsor, desc: e.target.value })} placeholder="Brand name & key offer" />
              </div>
              <div className="field">
                <label>Destination URL</label>
                <input type="url" value={sponsor.targetUrl} onChange={(e) => setSponsor({ ...sponsor, targetUrl: e.target.value })} />
              </div>
            </div>
          </div>
        )}

        {/* Checklist & JSON Output */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="panel">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bot size={20} color="var(--blue)" />
              {displayLang === 'hi' ? 'ग्रोथ और कमाई चेकलिस्ट' : 'Growth & Revenue Readiness'}
            </h2>
            {checklist.map((item) => (
              <div key={item.label} className="status-item" style={{ alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{item.label}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>{item.file}</div>
                </div>
                <span
                  className="status-pill"
                  style={item.ready ? undefined : { background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {item.ready ? 'Live' : 'Action'}
                </span>
              </div>
            ))}
            <div className="notice-box" style={{ marginTop: 14, marginBottom: 0 }}>
              <ShieldCheck size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {displayLang === 'hi'
                ? 'सुरक्षा नियम: अपनी UPI ID, AdSense ID और Gemini API Key सिर्फ़ अपने GitHub Secrets / config में रखें।'
                : 'Security note: Keep your UPI ID, AdSense ID, and Gemini API key exclusively in your own repo config and GitHub Actions Secrets.'}
            </div>
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>
                {studioTab === 'sponsor' ? 'Export JSON (sponsors.json)' : 'Export JSON (articles.json)'}
              </h3>
              <button type="button" className="share-btn" onClick={handleCopy}>
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied!' : 'Copy JSON'}
              </button>
            </div>
            <pre className="code-out">{jsonOutput}</pre>
          </div>
        </div>
      </div>
    </main>
  );
}
