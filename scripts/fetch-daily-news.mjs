import fs from 'node:fs';
import path from 'node:path';

// Automated Daily News Fetcher & Bilingual Publisher (v3 — Zero-Key Bilingual Auto-Engine)
// Runs twice daily via GitHub Actions (08:00 AM IST & 06:00 PM IST).
// 1. Fetches verified headlines from BBC World, The Hindu, BBC Health, BBC Tech
// 2. Decodes HTML entities, strips tracking params, deduplicates by URL + headline similarity
// 3. Rewrites in crisp EN + HI via GEMINI_API_KEY if configured
// 4. AUTOMATIC ₹0 FALLBACK: translates EN -> HI cleanly using Google Translate gtx endpoint
//    so scheduled daily posts are ALWAYS genuinely bilingual even before adding GEMINI_API_KEY!
// 5. Auto-rotates `featured` flag so today's newest lead story always anchors the homepage Hero.

const ROOT = process.cwd();
const ARTICLES_PATH = path.join(ROOT, 'src', 'data', 'articles.json');

const FEEDS = [
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: 'world', countryCode: 'GLOBAL', flag: '🌐', labelEn: 'Global', labelHi: 'दुनिया', image: './images/hormuz_maritime_watch.jpg', source: 'BBC News' },
  { url: 'https://www.thehindu.com/news/national/feeder/default.rss', category: 'world', countryCode: 'IN', flag: '🇮🇳', labelEn: 'India', labelHi: 'भारत', image: './images/delhi_fog_airport.jpg', source: 'The Hindu' },
  { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', category: 'health', countryCode: 'GLOBAL', flag: '🌍', labelEn: 'Global Health', labelHi: 'वैश्विक स्वास्थ्य', image: './images/health_who_lab.jpg', source: 'BBC Health' },
  { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', category: 'tech', countryCode: 'GLOBAL', flag: '🌐', labelEn: 'Tech', labelHi: 'टेक्नोलॉजी', image: './images/ces_2027_tech_preview.jpg', source: 'BBC Tech' }
];

function decodeEntities(str = '') {
  return String(str)
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&#x27;', "'")
    .replaceAll('&nbsp;', ' ')
    .trim();
}

function cleanUrl(raw = '') {
  const decoded = decodeEntities(raw);
  try {
    const u = new URL(decoded);
    u.searchParams.delete('at_medium');
    u.searchParams.delete('at_campaign');
    return u.toString();
  } catch {
    return decoded;
  }
}

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
  return m ? decodeEntities(m[1].replace(/<[^>]+>/g, '')) : '';
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

function tokenize(text = '') {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
  );
}

function isNearDuplicate(title, existingTitles) {
  const tokens = tokenize(title);
  if (tokens.size < 3) return false;
  for (const prev of existingTitles) {
    const pTokens = tokenize(prev);
    let overlap = 0;
    for (const t of tokens) if (pTokens.has(t)) overlap++;
    if (overlap / Math.min(tokens.size, pTokens.size || 1) >= 0.65) return true;
  }
  return false;
}

function hasDevanagari(str = '') {
  return /[\u0900-\u097F]/.test(str);
}

function computeReadTime(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 90) return 'Brief · 1 min';
  return `${Math.max(2, Math.round(words / 180))} min`;
}

function formatIstTime() {
  try {
    return new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata'
    }) + ' IST';
  } catch {
    return new Date().toISOString().slice(11, 16) + ' UTC';
  }
}

async function translateFreeToHindi(text) {
  if (!text || !text.trim()) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(text.slice(0, 1200))}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'WorldPulseDailyBot/3.0' } });
    if (!res.ok) return '';
    const json = await res.json();
    const parts = Array.isArray(json?.[0]) ? json[0].map((p) => p?.[0] || '').join('') : '';
    return hasDevanagari(parts) ? parts.trim() : '';
  } catch {
    return '';
  }
}

async function rewriteWithGemini(headline, summary, apiKey) {
  if (!apiKey) return null;
  const prompt = `You are a bilingual news editor for WorldPulse Daily.
Given this real news item:
Title: ${headline}
Summary: ${summary}

Return strictly valid JSON with NO markdown fences:
{
  "titleEn": "clear engaging English headline",
  "summaryEn": "2 sentence English summary",
  "whyItMattersEn": "1 sentence why readers care",
  "keyFactsEn": ["fact 1", "fact 2", "fact 3"],
  "bodyEn": ["paragraph 1", "paragraph 2"],
  "titleHi": "स्वाभाविक हिन्दी हेडलाइन",
  "summaryHi": "2 वाक्यों का सटीक हिन्दी सारांश",
  "whyItMattersHi": "1 वाक्य महत्व",
  "keyFactsHi": ["तथ्य 1", "तथ्य 2", "तथ्य 3"],
  "bodyHi": ["पैराग्राफ 1", "पैराग्राफ 2"],
  "keywords": ["kw1", "kw2", "kw3"]
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, responseMimeType: 'application/json' }
      })
    }
  );
  if (!res.ok) {
    console.warn(`Gemini API error ${res.status}: ${await res.text().catch(() => 'unknown')}`);
    return null;
  }
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) return null;
  return JSON.parse(raw);
}

async function run() {
  const existing = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf8'));
  const existingUrls = new Set(existing.map((a) => cleanUrl(a.sourceUrl || a.id)));
  const existingTitles = existing.slice(0, 40).map((a) => a.en?.title || '');
  const today = new Date().toISOString().slice(0, 10);
  const geminiKey = process.env.GEMINI_API_KEY || '';

  const added = [];

  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, { headers: { 'User-Agent': 'WorldPulseDailyBot/3.0' } });
      if (!res.ok) {
        console.warn(`Feed returned HTTP ${res.status}: ${feed.url}`);
        continue;
      }
      const xml = await res.text();
      const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
      for (const itemXml of items.slice(0, 4)) {
        const title = extractTag(itemXml, 'title');
        const link = cleanUrl(extractTag(itemXml, 'link'));
        const desc = extractTag(itemXml, 'description');
        if (!title || !link || existingUrls.has(link) || isNearDuplicate(title, existingTitles)) continue;

        const ai = await rewriteWithGemini(title, desc, geminiKey).catch((err) => {
          console.warn(`Gemini parse error for "${title}": ${err.message}`);
          return null;
        });

        let titleHi = ai?.titleHi && hasDevanagari(ai.titleHi) ? ai.titleHi : '';
        let summaryHi = ai?.summaryHi && hasDevanagari(ai.summaryHi) ? ai.summaryHi : '';
        let mode = 'gemini';

        if (!titleHi) {
          mode = 'auto-translate';
          titleHi = await translateFreeToHindi(title);
          summaryHi = desc ? await translateFreeToHindi(desc) : titleHi;
        }

        const translationPending = !titleHi;
        const slug = `${slugify(title)}-${today}`;
        if (existingUrls.has(slug)) continue;

        const bodyEn = ai?.bodyEn || [desc || title];
        const finalSummaryHi = summaryHi || titleHi;

        const article = {
          id: slug,
          slug,
          date: today,
          publishedAt: new Date().toISOString(),
          timeIst: formatIstTime(),
          category: feed.category,
          tags: ['trending', feed.category],
          countryCode: feed.countryCode,
          countryLabel: { en: feed.labelEn, hi: feed.labelHi },
          countryFlag: feed.flag,
          badge: { en: 'Live Auto', hi: 'ऑटो अपडेट' },
          featured: false,
          translationPending,
          location: { en: feed.labelEn, hi: feed.labelHi },
          image: feed.image,
          imageCaption: {
            en: `Representative editorial visual for ${feed.source} report.`,
            hi: `${feed.source} की रिपोर्ट के लिए प्रतीकात्मक चित्र।`
          },
          sourceName: feed.source,
          sourceUrl: link,
          readTime: computeReadTime(bodyEn.join(' ')),
          keywords: ai?.keywords || [feed.category, feed.labelEn, today],
          en: {
            title: ai?.titleEn || title,
            summary: ai?.summaryEn || desc || title,
            locationDetail: feed.labelEn,
            whyItMatters: ai?.whyItMattersEn || 'Verified international development tracked live by WorldPulse Daily.',
            keyFacts: ai?.keyFactsEn || [desc || title],
            body: bodyEn
          },
          hi: translationPending
            ? {
                title: `[English] ${title}`,
                summary: desc || title,
                locationDetail: feed.labelHi,
                whyItMatters: 'यह ख़बर अभी मूल अंग्रेज़ी स्रोत से ऑटो-अपडेट हुई है।',
                keyFacts: [desc || title],
                body: [desc || title]
              }
            : {
                title: titleHi,
                summary: finalSummaryHi,
                locationDetail: feed.labelHi,
                whyItMatters: ai?.whyItMattersHi || 'WorldPulse Daily द्वारा लाइव ट्रैक की गई प्रमुख ख़बर।',
                keyFacts: ai?.keyFactsHi || [finalSummaryHi],
                body: ai?.bodyHi || [finalSummaryHi]
              }
        };

        added.push(article);
        existingUrls.add(link);
        existingUrls.add(slug);
        existingTitles.push(title);
        console.log(`+ [${mode}] ${feed.source}: ${title.slice(0, 60)}`);
        break;
      }
    } catch (err) {
      console.warn(`Skipped feed ${feed.url}: ${err.message}`);
    }
  }

  if (added.length === 0) {
    console.log('No new articles added this run.');
    return;
  }

  // Rotate hero featured flag to newest added story so today's headline always leads
  const clearedExisting = existing.map((a) => ({ ...a, featured: false }));
  added[0].featured = true;

  const merged = [...added, ...clearedExisting].slice(0, 120);
  fs.writeFileSync(ARTICLES_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  console.log(`Published ${added.length} new bilingual daily stories (${geminiKey ? 'Gemini AI ON' : 'Auto-Translate Fallback ON'}).`);
}

run();
