import fs from 'node:fs';
import path from 'node:path';

// Automated Daily News Fetcher & Bilingual Publisher
// Runs safely in GitHub Actions (or locally via `npm run publish:daily`).
// Fetches top verified headlines from public RSS feeds and optionally uses
// GEMINI_API_KEY (from environment secrets) to write rich English + Hindi articles.

const ROOT = process.cwd();
const ARTICLES_PATH = path.join(ROOT, 'src', 'data', 'articles.json');
const TRENDING_PATH = path.join(ROOT, 'src', 'data', 'trending.json');

const FEEDS = [
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: 'world', countryCode: 'GLOBAL', flag: '🌐', labelEn: 'Global', labelHi: 'दुनिया', image: './images/global_markets_desk.jpg', source: 'BBC News' },
  { url: 'https://www.thehindu.com/news/national/feeder/default.rss', category: 'world', countryCode: 'IN', flag: '🇮🇳', labelEn: 'India', labelHi: 'भारत', image: './images/delhi_fog_airport.jpg', source: 'The Hindu' },
  { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', category: 'health', countryCode: 'GLOBAL', flag: '🌍', labelEn: 'Global Health', labelHi: 'वैश्विक स्वास्थ्य', image: './images/health_who_lab.jpg', source: 'BBC Health' },
  { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', category: 'tech', countryCode: 'GLOBAL', flag: '🌐', labelEn: 'Tech', labelHi: 'टेक्नोलॉजी', image: './images/ai_chip_global.jpg', source: 'BBC Tech' }
];

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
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
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) return null;
  return JSON.parse(raw);
}

async function run() {
  const existing = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf8'));
  const existingIds = new Set(existing.map((a) => a.sourceUrl || a.id));
  const today = new Date().toISOString().slice(0, 10);
  const geminiKey = process.env.GEMINI_API_KEY || '';

  const added = [];
  const newTrends = [];

  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, { headers: { 'User-Agent': 'WorldPulseDailyBot/1.0' } });
      if (!res.ok) continue;
      const xml = await res.text();
      const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
      for (const itemXml of items.slice(0, 2)) {
        const title = extractTag(itemXml, 'title');
        const link = extractTag(itemXml, 'link');
        const desc = extractTag(itemXml, 'description');
        if (!title || !link || existingIds.has(link)) continue;

        const ai = await rewriteWithGemini(title, desc, geminiKey).catch(() => null);
        const slug = `${slugify(title)}-${today}`;
        if (existingIds.has(slug)) continue;

        const article = {
          id: slug,
          slug,
          date: today,
          timeIst: new Date().toISOString().slice(11, 16) + ' UTC',
          category: feed.category,
          tags: ['trending', feed.category],
          countryCode: feed.countryCode,
          countryLabel: { en: feed.labelEn, hi: feed.labelHi },
          countryFlag: feed.flag,
          badge: { en: 'Auto Digest', hi: 'दैनिक अपडेट' },
          featured: false,
          location: { en: feed.labelEn, hi: feed.labelHi },
          image: feed.image,
          imageCaption: { en: `${feed.source} report visual.`, hi: `${feed.source} रिपोर्ट का प्रतीकात्मक चित्र।` },
          sourceName: feed.source,
          sourceUrl: link,
          readTime: '3 min',
          keywords: ai?.keywords || [feed.category, feed.labelEn, today],
          en: {
            title: ai?.titleEn || title,
            summary: ai?.summaryEn || desc || title,
            locationDetail: feed.labelEn,
            whyItMatters: ai?.whyItMattersEn || 'Major global development tracked by WorldPulse Daily.',
            keyFacts: ai?.keyFactsEn || [desc || title],
            body: ai?.bodyEn || [desc || title]
          },
          hi: {
            title: ai?.titleHi || title,
            summary: ai?.summaryHi || desc || title,
            locationDetail: feed.labelHi,
            whyItMatters: ai?.whyItMattersHi || 'WorldPulse Daily द्वारा ट्रैक की गई प्रमुख वैश्विक ख़बर।',
            keyFacts: ai?.keyFactsHi || [desc || title],
            body: ai?.bodyHi || [desc || title]
          }
        };

        added.push(article);
        existingIds.add(link);
        existingIds.add(slug);
        newTrends.push({ query: title.split(' ').slice(0, 4).join(' '), hi: (ai?.titleHi || title).split(' ').slice(0, 4).join(' '), category: feed.category });
        break; // 1 fresh story per feed per run
      }
    } catch (err) {
      console.warn(`Skipped feed ${feed.url}: ${err.message}`);
    }
  }

  if (added.length === 0) {
    console.log('No new articles added this run.');
    return;
  }

  const merged = [...added, ...existing].slice(0, 120);
  fs.writeFileSync(ARTICLES_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');

  if (newTrends.length > 0 && fs.existsSync(TRENDING_PATH)) {
    const oldTrends = JSON.parse(fs.readFileSync(TRENDING_PATH, 'utf8'));
    fs.writeFileSync(TRENDING_PATH, JSON.stringify([...newTrends, ...oldTrends].slice(0, 10), null, 2) + '\n', 'utf8');
  }

  console.log(`Published ${added.length} new daily stories (${geminiKey ? 'Gemini bilingual rewrite ON' : 'RSS mode — add GEMINI_API_KEY for full Hindi translation'}).`);
}

run();
