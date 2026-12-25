import React, { useEffect, useState, useMemo } from 'react';
import { MapPin, Calendar, ExternalLink, Copy, Check, Share2, Clock, Sparkles, Bookmark } from 'lucide-react';
import { getUi, formatReadableDate } from '../lib/i18n.js';
import { SITE_CONFIG } from '../config/site.js';
import AdSlot from '../components/AdSlot.jsx';

export default function ArticlePage({
  article,
  allArticles,
  lang,
  dualMode,
  onToggleDual,
  onNavigate,
  bookmarks = [],
  onToggleBookmark
}) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const ui = getUi(displayLang);
  const [copied, setCopied] = useState(false);

  // Dynamic localized SEO title, meta description & complete NewsArticle JSON-LD schema
  useEffect(() => {
    if (!article) return;
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = `${article[displayLang].title} — WorldPulse Daily`;
    if (metaDesc) metaDesc.setAttribute('content', article[displayLang].summary);

    const baseUrl = SITE_CONFIG.siteUrl.replace(/\/$/, '');
    const absImage = article.image?.startsWith('http')
      ? article.image
      : `${baseUrl}/${(article.image || '').replace(/^\.\//, '')}`;
    const pageUrl = `${baseUrl}/#/article/${article.slug}`;

    const schemaId = 'article-jsonld';
    let script = document.getElementById(schemaId);
    if (!script) {
      script = document.createElement('script');
      script.id = schemaId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article[displayLang].title,
      description: article[displayLang].summary,
      image: [absImage],
      datePublished: article.publishedAt || `${article.date}T06:00:00+05:30`,
      dateModified: article.publishedAt || `${article.date}T06:00:00+05:30`,
      articleSection: article.category,
      keywords: (article.keywords || []).join(', '),
      inLanguage: displayLang === 'hi' ? 'hi-IN' : 'en-IN',
      mainEntityOfPage: pageUrl,
      isBasedOn: article.sourceUrl,
      author: { '@type': 'Organization', name: 'WorldPulse Daily Desk' },
      publisher: {
        '@type': 'Organization',
        name: 'WorldPulse Daily',
        logo: { '@type': 'ImageObject', url: absImage }
      }
    });

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
      if (script) script.remove();
    };
  }, [article, displayLang]);

  // Smart related stories ranked by same category -> same country -> recency
  const related = useMemo(() => {
    if (!article) return [];
    return allArticles
      .filter((a) => a.id !== article.id)
      .map((a) => {
        let score = 0;
        if (a.category === article.category) score += 3;
        if (a.countryCode === article.countryCode) score += 2;
        return { a, score };
      })
      .sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date))
      .slice(0, 3)
      .map((x) => x.a);
  }, [article, allArticles]);

  if (!article) {
    return (
      <main className="container" style={{ padding: '60px 20px' }}>
        <div className="empty-state">
          <p>{displayLang === 'hi' ? 'यह ख़बर नहीं मिली।' : 'Article not found.'}</p>
          <button type="button" className="primary-btn" onClick={() => onNavigate('/')}>
            {ui.backHome}
          </button>
        </div>
      </main>
    );
  }

  const isSaved = bookmarks.includes(article.id);
  const shareUrl = `${SITE_CONFIG.siteUrl.replace(/\/$/, '')}/article/${article.slug}/`;
  const shareText = `${article[displayLang].title} — WorldPulse Daily`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <main className="container article-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="back-btn" style={{ margin: 0 }} onClick={() => onNavigate('/')}>
          {ui.backHome}
        </button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => onToggleBookmark && onToggleBookmark(article.id)}
            aria-pressed={isSaved}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} color={isSaved ? 'var(--accent)' : 'currentColor'} />
            {isSaved ? (displayLang === 'hi' ? 'सेव है' : 'Saved') : (displayLang === 'hi' ? 'सेव करें' : 'Save Story')}
          </button>
          <button type="button" className="secondary-btn" onClick={onToggleDual}>
            <Sparkles size={14} color="var(--accent)" />
            {dualMode
              ? (displayLang === 'hi' ? 'सिंगल भाषा मोड' : 'Single Language View')
              : (displayLang === 'hi' ? 'EN + हिन्दी साथ पढ़ें' : 'Read EN + हिन्दी Side-by-Side')}
          </button>
        </div>
      </div>

      <header className="article-header" style={{ marginTop: 18 }}>
        <div className="meta-row">
          <span className="cat-tag">{article.category}</span>
          <span>•</span>
          <span>{article.countryFlag} {article.countryLabel[displayLang]}</span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={13} /> {formatReadableDate(article.date, displayLang)}
          </span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={13} /> {article.readTime}
          </span>
        </div>
        <h1>{article[displayLang].title}</h1>
        <p className="article-lead">{article[displayLang].summary}</p>
      </header>

      <figure className="article-hero-fig">
        <img src={article.image} alt={article[displayLang].title} fetchPriority="high" />
        <figcaption>
          <strong>{article.location[displayLang]}:</strong> {article.imageCaption[displayLang]}
        </figcaption>
      </figure>

      {/* Where & Why Context Box */}
      <div className="two-col-grid" style={{ marginBottom: 18 }}>
        <div className="panel" style={{ padding: 16 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={14} /> {ui.whereWhen}
          </div>
          <p style={{ margin: '6px 0 0', fontWeight: 600 }}>{article[displayLang].locationDetail}</p>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-soft)' }}>
            {formatReadableDate(article.date, displayLang)} · {article.timeIst}
          </p>
        </div>

        <div className="panel" style={{ padding: 16 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {ui.whyItMatters}
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 14.5, color: 'var(--ink-muted)' }}>
            {article[displayLang].whyItMatters}
          </p>
        </div>
      </div>

      {dualMode ? (
        <div className="dual-article-grid">
          <div className="dual-article-col">
            <h3>English Report</h3>
            <p style={{ fontWeight: 700, fontFamily: 'var(--font-serif)', fontSize: 19 }}>{article.en.title}</p>
            {article.en.body.map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <div className="dual-article-col">
            <h3>हिन्दी रिपोर्ट</h3>
            <p style={{ fontWeight: 700, fontFamily: 'var(--font-serif)', fontSize: 19 }}>{article.hi.title}</p>
            {article.hi.body.map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </div>
      ) : (
        <>
          <div className="fact-box">
            <h3>{ui.keyFacts}</h3>
            <ul>
              {article[displayLang].keyFacts.map((f, idx) => <li key={idx}>{f}</li>)}
            </ul>
          </div>
          <article className="article-prose">
            {article[displayLang].body.map((para, i) => <p key={i}>{para}</p>)}
          </article>
        </>
      )}

      <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 16, marginTop: 20 }}>
        <div>
          <span style={{ fontSize: 12, color: 'var(--ink-soft)', fontWeight: 700 }}>{ui.sourceLabel}: </span>
          <strong>{article.sourceName}</strong>
        </div>
        <a
          href={article.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="secondary-btn"
          style={{ padding: '6px 12px', fontSize: 12.5 }}
        >
          {displayLang === 'hi' ? 'मूल रिपोर्ट देखें' : 'View Original Report'} <ExternalLink size={13} />
        </a>
      </div>

      <div className="share-bar">
        <span style={{ fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Share2 size={15} /> {ui.shareTitle}:
        </span>
        <a
          className="share-btn"
          target="_blank"
          rel="noopener noreferrer"
          href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`}
        >
          WhatsApp
        </a>
        <a
          className="share-btn"
          target="_blank"
          rel="noopener noreferrer"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
        >
          X / Twitter
        </a>
        <a
          className="share-btn"
          target="_blank"
          rel="noopener noreferrer"
          href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`}
        >
          Telegram
        </a>
        <button type="button" className="share-btn" onClick={handleCopy}>
          {copied ? <Check size={13} color="var(--green)" /> : <Copy size={13} />}
          {copied ? ui.copied : ui.copyLink}
        </button>
      </div>

      <AdSlot slotKey="articleFooter" lang={displayLang} onNavigate={onNavigate} />

      <section style={{ marginTop: 32 }}>
        <div className="section-head">
          <h2>{ui.relatedStories}</h2>
        </div>
        <div className="three-col-grid">
          {related.map((r) => (
            <article key={r.id} className="news-card" onClick={() => onNavigate(`/article/${r.slug}`)}>
              <div className="card-img-wrap">
                <img src={r.image} alt={r[displayLang].title} loading="eager" />
              </div>
              <div className="card-body">
                <div className="meta-row">
                  <span>{r.countryFlag} {r.countryLabel[displayLang]}</span>
                </div>
                <h3 className="card-title" style={{ fontSize: 16 }}>{r[displayLang].title}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
