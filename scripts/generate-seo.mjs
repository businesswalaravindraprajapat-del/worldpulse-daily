import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const articlesPath = path.join(root, 'src', 'data', 'articles.json');
const publicDir = path.join(root, 'public');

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

// 2. news-sitemap.xml (last 48–72 hours for Google News discovery)
const cutoff = new Date(Date.now() - 72 * 3600 * 1000).toISOString().slice(0, 10);
const freshArticles = articles.filter((a) => (a.date || '') >= cutoff).slice(0, 50);
const newsSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${freshArticles
  .map(
    (a) => `  <url>
    <loc>${escapeXml(`${baseUrl}/#/article/${a.slug}`)}</loc>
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
  .map((a) => {
    const absImg = a.image?.startsWith('http') ? a.image : `${baseUrl}/${(a.image || '').replace(/^\.\//, '')}`;
    return `    <item>
      <title>${escapeXml(`${a.en.title} | ${a.hi.title}`)}</title>
      <link>${escapeXml(`${baseUrl}/#/article/${a.slug}`)}</link>
      <guid isPermaLink="false">${escapeXml(a.id)}</guid>
      <pubDate>${new Date(`${a.date}T06:00:00Z`).toUTCString()}</pubDate>
      <category>${escapeXml(a.category)}</category>
      <media:content url="${escapeXml(absImg)}" medium="image" />
      <description>${escapeXml(`${a.en.summary} — ${a.hi.summary}`)}</description>
    </item>`;
  })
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

console.log(`Generated sitemap.xml (${staticRoutes.length + articleUrls.length} URLs), news-sitemap.xml (${freshArticles.length} recent), rss.xml, and robots.txt`);
