import fs from 'node:fs';
import path from 'node:path';

// SEO & Social Preview Generator (v3 — Real Non-Hash URLs + Static OG Pages)
// 1. Generates public/sitemap.xml, public/news-sitemap.xml, public/rss.xml, public/robots.txt
// 2. When dist/ exists (post `vite build`), emits real static HTML landing pages for:
//    - dist/article/<slug>/index.html (every story!)
//    - dist/exams/index.html
//    - dist/recap/index.html
//    - dist/advertise/index.html
//    so Googlebot, WhatsApp, Telegram & X see crisp per-article photos/headlines/JSON-LD!

const root = process.cwd();
const articlesPath = path.join(root, 'src', 'data', 'articles.json');
const publicDir = path.join(root, 'public');
const distDir = path.join(root, 'dist');

const articles = JSON.parse(fs.readFileSync(articlesPath, 'utf8')).sort((a, b) =>
  (b.date || '').localeCompare(a.date || '')
);
const baseUrl = (process.env.SITE_URL || 'https://businesswalaravindraprajapat-del.github.io/worldpulse-daily').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

function escapeXml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function absImg(img = '') {
  if (!img) return `${baseUrl}/images/christmas_india_2026.jpg`;
  return img.startsWith('http') ? img : `${baseUrl}/${img.replace(/^\.\//, '')}`;
}

// 1. sitemap.xml (clean non-hash URLs)
const staticRoutes = [
  { loc: `${baseUrl}/`, lastmod: today, priority: '1.0' },
  { loc: `${baseUrl}/exams/`, lastmod: today, priority: '0.95' },
  { loc: `${baseUrl}/recap/`, lastmod: today, priority: '0.9' },
  { loc: `${baseUrl}/advertise/`, lastmod: today, priority: '0.6' }
];
const articleUrls = articles.map((a) => ({
  loc: `${baseUrl}/article/${a.slug}/`,
  lastmod: a.date || today,
  priority: '0.85'
}));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticRoutes, ...articleUrls]
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap, 'utf8');

// 2. news-sitemap.xml (last 72h for Google News discovery)
const cutoff = new Date(Date.now() - 72 * 3600 * 1000).toISOString().slice(0, 10);
const freshArticles = articles.filter((a) => (a.date || '') >= cutoff).slice(0, 50);
const newsSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${freshArticles
  .map(
    (a) => `  <url>
    <loc>${escapeXml(`${baseUrl}/article/${a.slug}/`)}</loc>
    <news:news>
      <news:publication>
        <news:name>WorldPulse Daily</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(a.date)}</news:publication_date>
      <news:title>${escapeXml(a.en.title)}</news:title>
    </news:news>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'news-sitemap.xml'), newsSitemap, 'utf8');

// 3. rss.xml (sorted newest-first with atom self-link & media thumbnails)
const rssItems = articles
  .slice(0, 25)
  .map((a) => `    <item>
      <title>${escapeXml(`${a.en.title} | ${a.hi.title}`)}</title>
      <link>${escapeXml(`${baseUrl}/article/${a.slug}/`)}</link>
      <guid isPermaLink="false">${escapeXml(a.id)}</guid>
      <pubDate>${new Date(`${a.date}T06:00:00Z`).toUTCString()}</pubDate>
      <category>${escapeXml(a.category)}</category>
      <media:content url="${escapeXml(absImg(a.image))}" medium="image" />
      <description>${escapeXml(`${a.en.summary} — ${a.hi.summary}`)}</description>
    </item>`)
  .join('\n');

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>WorldPulse Daily — Global Viral &amp; Trending News (EN + HI)</title>
    <link>${escapeXml(baseUrl)}</link>
    <atom:link href="${escapeXml(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
    <description>Daily global headlines, viral stories, Exam Results/Admit Cards &amp; date-wise news digests in English and Hindi.</description>
    <language>en-in</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(publicDir, 'rss.xml'), rss, 'utf8');

// 4. robots.txt
const robots = `User-agent: *
Allow: /
Sitemap: ${baseUrl}/sitemap.xml
Sitemap: ${baseUrl}/news-sitemap.xml
`;
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8');

// 5. Static Pre-rendered OG / SEO HTML landing pages in dist/
function writeStaticPage(relDir, { title, description, canonical, image, hashRoute, jsonLd }) {
  const targetDir = path.join(distDir, relDir);
  fs.mkdirSync(targetDir, { recursive: true });
  const redirectUrl = `${baseUrl}/#${hashRoute}`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta property="og:site_name" content="WorldPulse Daily" />
    <meta property="og:type" content="${jsonLd ? 'article' : 'website'}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
    <script>location.replace(${JSON.stringify(redirectUrl)});</script>
    <noscript><meta http-equiv="refresh" content="0; url=${escapeHtml(redirectUrl)}" /></noscript>
  </head>
  <body style="font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.6;">
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p><a href="${escapeHtml(redirectUrl)}">Open full story on WorldPulse Daily →</a></p>
  </body>
</html>
`;
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

let generatedPages = 0;
if (fs.existsSync(distDir)) {
  // Static section pages
  writeStaticPage('exams', {
    title: 'Exam Alerts — Results, Admit Cards, City Slips, PYQ PDFs & Mock Tests | WorldPulse Daily',
    description: 'Latest PG, UG & Government exam updates (CAT 2026, JEE Main 2027, UGC-NET, GATE 2027, UPSC, SSC) with direct official portal links, PYQ PDF archives & free bilingual MCQ mock tests.',
    canonical: `${baseUrl}/exams/`,
    image: `${baseUrl}/images/india_campus_students.jpg`,
    hashRoute: '/exams'
  });
  writeStaticPage('recap', {
    title: 'Kal Kya Bita — Date-Wise Global Daily News Shortlist | WorldPulse Daily',
    description: 'Catch up on yesterday and date-wise global headlines, viral stories & key developments in English and Hindi.',
    canonical: `${baseUrl}/recap/`,
    image: `${baseUrl}/images/christmas_india_2026.jpg`,
    hashRoute: '/recap'
  });
  writeStaticPage('advertise', {
    title: 'Advertise on WorldPulse Daily — Direct UPI & Sponsorship Slots',
    description: 'Book high-intent sponsored slots across global daily news, bilingual readers & India exam aspirants with direct UPI/Razorpay payments.',
    canonical: `${baseUrl}/advertise/`,
    image: `${baseUrl}/images/global_markets_desk.jpg`,
    hashRoute: '/advertise'
  });
  generatedPages += 3;

  // Individual article OG/SEO pages
  for (const a of articles) {
    const img = absImg(a.image);
    const canonical = `${baseUrl}/article/${a.slug}/`;
    writeStaticPage(path.join('article', a.slug), {
      title: `${a.en.title} — WorldPulse Daily`,
      description: `${a.en.summary} | ${a.hi.title}`,
      canonical,
      image: img,
      hashRoute: `/article/${a.slug}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: a.en.title,
        alternativeHeadline: a.hi.title,
        description: a.en.summary,
        image: [img],
        datePublished: a.publishedAt || `${a.date}T06:00:00+05:30`,
        dateModified: a.publishedAt || `${a.date}T06:00:00+05:30`,
        mainEntityOfPage: canonical,
        isBasedOn: a.sourceUrl,
        articleSection: a.category,
        keywords: (a.keywords || []).join(', '),
        inLanguage: 'en-IN',
        author: { '@type': 'Organization', name: 'WorldPulse Daily Desk' },
        publisher: {
          '@type': 'Organization',
          name: 'WorldPulse Daily',
          logo: { '@type': 'ImageObject', url: `${baseUrl}/images/christmas_india_2026.jpg` }
        }
      }
    });
    generatedPages += 1;
  }
}

console.log(`Generated sitemap.xml (${staticRoutes.length + articleUrls.length} URLs), news-sitemap.xml (${freshArticles.length} recent), rss.xml, robots.txt, and ${generatedPages} static OG HTML pages.`);
