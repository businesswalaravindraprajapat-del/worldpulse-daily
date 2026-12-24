import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const articlesPath = path.join(root, 'src', 'data', 'articles.json');
const publicDir = path.join(root, 'public');

const articles = JSON.parse(fs.readFileSync(articlesPath, 'utf8'));
const baseUrl = process.env.SITE_URL || 'https://businesswalaravindraprajapat-del.github.io/worldpulse-daily';
const today = new Date().toISOString().slice(0, 10);

function escapeXml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

// 1. sitemap.xml
const staticRoutes = [
  { loc: `${baseUrl}/`, lastmod: today, priority: '1.0' },
  { loc: `${baseUrl}/#/exams`, lastmod: today, priority: '0.95' },
  { loc: `${baseUrl}/#/recap`, lastmod: today, priority: '0.9' },
  { loc: `${baseUrl}/#/advertise`, lastmod: today, priority: '0.6' }
];
const articleUrls = articles.map((a) => ({
  loc: `${baseUrl}/#/article/${a.slug}`,
  lastmod: a.date || today,
  priority: '0.8'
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

// 2. rss.xml
const rssItems = articles
  .slice(0, 20)
  .map(
    (a) => `    <item>
      <title>${escapeXml(`${a.en.title} | ${a.hi.title}`)}</title>
      <link>${escapeXml(`${baseUrl}/#/article/${a.slug}`)}</link>
      <guid isPermaLink="false">${escapeXml(a.id)}</guid>
      <pubDate>${new Date(`${a.date}T06:00:00Z`).toUTCString()}</pubDate>
      <category>${escapeXml(a.category)}</category>
      <description>${escapeXml(`${a.en.summary} — ${a.hi.summary}`)}</description>
    </item>`
  )
  .join('\n');

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>WorldPulse Daily — Global Viral &amp; Trending News (EN + HI)</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Daily global headlines, viral stories, health watch &amp; date-wise news digests in English and Hindi.</description>
    <language>en-in</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(publicDir, 'rss.xml'), rss, 'utf8');

// 3. robots.txt
const robots = `User-agent: *
Allow: /
Sitemap: ${baseUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8');

console.log(`Generated sitemap.xml (${staticRoutes.length + articleUrls.length} URLs), rss.xml, and robots.txt`);
