import React, { useState, useMemo } from 'react';
import { MapPin, TrendingUp, Flame, Clock, CalendarDays, GraduationCap, ExternalLink, Bookmark, Sparkles } from 'lucide-react';
import { COUNTRIES, CATEGORIES, getUi, formatReadableDate } from '../lib/i18n.js';
import trendingData from '../data/trending.json';
import examsData from '../data/exams.json';
import upcomingEvents from '../data/upcoming_events.json';
import AdSlot from '../components/AdSlot.jsx';

export default function HomePage({
  articles,
  lang,
  dualMode,
  country,
  onCountryChange,
  category,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onNavigate,
  bookmarks = [],
  onToggleBookmark
}) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const ui = getUi(displayLang);
  const [visibleCount, setVisibleCount] = useState(10);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const filtered = articles.filter((a) => {
    if (showSavedOnly && !bookmarks.includes(a.id)) return false;
    if (country !== 'ALL' && a.countryCode !== country) return false;
    if (category === 'viral' && !(a.tags || []).includes('viral') && a.category !== 'viral') return false;
    if (category !== 'all' && category !== 'viral' && a.category !== category) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = [
        a.en.title, a.en.summary, a.hi.title, a.hi.summary,
        a.location.en, a.location.hi, a.countryLabel.en, a.countryLabel.hi,
        ...(a.keywords || [])
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Sort exams consistently with ExamsPage (trending -> updatedDate -> trendRank)
  const topExams = useMemo(() => {
    return [...examsData]
      .filter((e) => e.trending)
      .sort((a, b) => b.updatedDate.localeCompare(a.updatedDate) || a.trendRank - b.trendRank)
      .slice(0, 3);
  }, []);

  const leadStory = filtered.find((a) => a.featured) || filtered[0];
  const digestStories = filtered.filter((a) => a.id !== leadStory?.id).slice(0, 4);
  const allFeedStories = filtered.filter((a) => a.id !== leadStory?.id);
  const feedStories = allFeedStories.slice(0, visibleCount);
  const hasMore = allFeedStories.length > visibleCount;

  return (
    <main className="container">
      {/* Country, Category & Saved Filters */}
      <section className="filter-strip" aria-label="Filter news">
        <div className="pill-row">
          {COUNTRIES.map((c) => (
            <button
              key={c.code}
              type="button"
              className={`pill country ${country === c.code && !showSavedOnly ? 'active' : ''}`}
              onClick={() => { setShowSavedOnly(false); onCountryChange(c.code); }}
            >
              <span>{c.flag}</span>
              <span>{displayLang === 'hi' ? c.labelHi : c.labelEn}</span>
            </button>
          ))}
          <button
            type="button"
            className={`pill ${showSavedOnly ? 'active' : ''}`}
            onClick={() => setShowSavedOnly((s) => !s)}
          >
            <Bookmark size={12} fill={showSavedOnly ? 'currentColor' : 'none'} />
            <span>{displayLang === 'hi' ? 'सेव की गई' : 'Saved'} ({bookmarks.length})</span>
          </button>
        </div>

        <div className="pill-row">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill ${category === cat.id ? 'active' : ''}`}
              onClick={() => { setShowSavedOnly(false); onCategoryChange(cat.id); }}
            >
              {cat[displayLang]}
            </button>
          ))}
        </div>
      </section>

      <AdSlot slotKey="topLeaderboard" lang={displayLang} onNavigate={onNavigate} />

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>{showSavedOnly ? (displayLang === 'hi' ? 'अभी कोई ख़बर सेव नहीं की गई है।' : 'No saved stories yet — tap the bookmark icon on any story!') : ui.noResults}</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => { setShowSavedOnly(false); onCountryChange('ALL'); onCategoryChange('all'); onSearchChange(''); }}
          >
            {displayLang === 'hi' ? 'सभी ख़बरें दिखाएं' : 'Show All Stories'}
          </button>
        </div>
      ) : (
        <>
          {leadStory && (
            <section className="hero-grid">
              <article className="hero-card" onClick={() => onNavigate(`/article/${leadStory.slug}`)}>
                <div className="hero-media">
                  <img src={leadStory.image} alt={leadStory[displayLang].title} loading="eager" fetchPriority="high" />
                  <span className="media-badge crimson">
                    <Flame size={12} /> {leadStory.badge[displayLang]}
                  </span>
                </div>
                <div className="hero-body">
                  <div className="meta-row">
                    <span className="cat-tag">{leadStory.category}</span>
                    <span>•</span>
                    <span>{leadStory.countryFlag} {leadStory.location[displayLang]}</span>
                    <span>•</span>
                    <span>{formatReadableDate(leadStory.date, displayLang)}</span>
                  </div>
                  <h1 className="hero-title">{leadStory[displayLang].title}</h1>
                  {dualMode ? (
                    <div className="dual-stack">
                      <div className="dual-col">
                        <h4>English</h4>
                        <p>{leadStory.en.summary}</p>
                      </div>
                      <div className="dual-col">
                        <h4>हिन्दी</h4>
                        <p>{leadStory.hi.summary}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="hero-summary">{leadStory[displayLang].summary}</p>
                  )}
                  <div className="meta-row" style={{ marginTop: 'auto', paddingTop: 6 }}>
                    <Clock size={13} /> {leadStory.readTime}
                    <span>•</span>
                    <span>{leadStory.sourceName}</span>
                    <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontWeight: 700 }}>
                      {ui.readFull} →
                    </span>
                  </div>
                </div>
              </article>

              <aside className="side-digest">
                <div className="side-digest-head">
                  <h3>{displayLang === 'hi' ? 'ताज़ा शॉर्टलिस्ट' : 'Latest Digest'}</h3>
                  <button
                    type="button"
                    className="nav-link"
                    style={{ fontSize: 12, padding: '4px 8px', color: 'var(--accent)' }}
                    onClick={() => onNavigate('/recap')}
                  >
                    <CalendarDays size={13} /> {displayLang === 'hi' ? 'तारीख-वार' : 'By Date'}
                  </button>
                </div>

                {digestStories.map((story) => (
                  <div
                    key={story.id}
                    className="digest-item"
                    onClick={() => onNavigate(`/article/${story.slug}`)}
                  >
                    <img src={story.image} alt={story[displayLang].title} loading="eager" />
                    <div>
                      <div className="meta-row" style={{ fontSize: 11 }}>
                        <span>{story.countryFlag} {story.countryLabel[displayLang]}</span>
                        <span>•</span>
                        <span>{formatReadableDate(story.date, displayLang)}</span>
                      </div>
                      <h4>{story[displayLang].title}</h4>
                    </div>
                  </div>
                ))}
              </aside>
            </section>
          )}

          {/* Trending Exam Alerts Spotlight (Result / Admit Card / City Slip) */}
          {(country === 'ALL' || country === 'IN' || country === 'GLOBAL') && (
            <section className="exam-spotlight" aria-label="Trending Exam Alerts">
              <div className="exam-spotlight-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <GraduationCap size={20} color="var(--accent)" />
                  <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 20 }}>
                    {displayLang === 'hi' ? 'ट्रेंडिंग परीक्षा अपडेट — रिज़ल्ट, एडमिट कार्ड & सिटी स्लिप' : 'Trending Exam Alerts — Results, Admit Cards & City Slips'}
                  </strong>
                </div>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ padding: '6px 12px', fontSize: 12.5 }}
                  onClick={() => onNavigate('/exams')}
                >
                  {displayLang === 'hi' ? 'सभी परीक्षाएं, PDF और मॉक टेस्ट →' : 'All Exams, PYQ PDFs & Mock Tests →'}
                </button>
              </div>
              <div className="exam-spotlight-row">
                {topExams.map((exam) => (
                  <div key={exam.id} className="exam-mini">
                    <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                      <span className={`exam-status ${exam.status}`}>
                        <Flame size={10} /> {exam.badge[displayLang]}
                      </span>
                      <span className="exam-level-tag">{exam.level}</span>
                    </div>
                    <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 16 }}>{exam.shortName}</strong>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{exam.authority[displayLang]} · {exam.category}</span>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4, flexWrap: 'wrap' }}>
                      <a
                        href={exam.status === 'result_out' ? exam.links.resultUrl : exam.status === 'city_slip' ? (exam.links.citySlipUrl || exam.links.officialUrl) : exam.links.admitCardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="exam-link-btn primary"
                      >
                        {exam.status === 'result_out'
                          ? (displayLang === 'hi' ? 'रिज़ल्ट देखें' : 'Check Result')
                          : exam.status === 'city_slip'
                            ? (displayLang === 'hi' ? 'सिटी स्लिप' : 'City Slip')
                            : (displayLang === 'hi' ? 'एडमिट कार्ड' : 'Admit Card')} <ExternalLink size={11} />
                      </a>
                      <button type="button" className="exam-link-btn" onClick={() => onNavigate('/exams')}>
                        {displayLang === 'hi' ? 'पूरी जानकारी' : 'Details'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Main Grid + Sticky Sidebar */}
          <section className="content-layout">
            <div>
              <div className="section-head">
                <h2>{showSavedOnly ? (displayLang === 'hi' ? 'आपकी सेव की गई ख़बरें' : 'Your Saved Reading List') : (displayLang === 'hi' ? 'देश-विदेश की प्रमुख ख़बरें' : 'Global Stories & Photo Reports')}</h2>
                <span>{filtered.length} {displayLang === 'hi' ? 'रिपोर्ट' : 'stories'}</span>
              </div>

              <div className="news-grid">
                {feedStories.map((story, idx) => {
                  const isSaved = bookmarks.includes(story.id);
                  return (
                    <React.Fragment key={story.id}>
                      <article
                        className={`news-card ${feedStories.length % 2 === 1 && idx === feedStories.length - 1 ? 'span-wide' : ''}`}
                        onClick={() => onNavigate(`/article/${story.slug}`)}
                      >
                        <div className="card-img-wrap">
                          <img src={story.image} alt={story[displayLang].title} loading="eager" />
                          <span className="media-badge">
                            {story.countryFlag} {story.badge[displayLang]}
                          </span>
                          <button
                            type="button"
                            aria-label="Save story"
                            className="bookmark-fab"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleBookmark && onToggleBookmark(story.id);
                            }}
                          >
                            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                        <div className="card-body">
                          <div className="meta-row">
                            <span className="cat-tag">{story.category}</span>
                            <span>•</span>
                            <span>{formatReadableDate(story.date, displayLang)}</span>
                          </div>
                          <h3 className="card-title">{story[displayLang].title}</h3>
                          {dualMode ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <p className="card-summary" style={{ WebkitLineClamp: 2 }}><strong>EN:</strong> {story.en.summary}</p>
                              <p className="card-summary" style={{ WebkitLineClamp: 2 }}><strong>हि:</strong> {story.hi.summary}</p>
                            </div>
                          ) : (
                            <p className="card-summary">{story[displayLang].summary}</p>
                          )}
                          <div className="card-footer">
                            <span className="card-loc">
                              <MapPin size={12} /> {story.location[displayLang]}
                            </span>
                            <span>{story.readTime}</span>
                          </div>
                        </div>
                      </article>

                      {idx === 3 && (
                        <div style={{ gridColumn: '1 / -1' }}>
                          <AdSlot slotKey="inFeedNative" lang={displayLang} onNavigate={onNavigate} />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {hasMore && (
                <div style={{ textAlign: 'center', marginTop: 22 }}>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setVisibleCount((n) => n + 10)}
                  >
                    {displayLang === 'hi' ? `और ख़बरें देखें (${allFeedStories.length - visibleCount} बाकी)` : `Load More Stories (${allFeedStories.length - visibleCount} more)`}
                  </button>
                </div>
              )}
            </div>

            <aside className="sidebar">
              {/* Trending Search Topics */}
              <div className="widget">
                <h3><TrendingUp size={18} color="var(--accent)" /> {ui.trendingSearches}</h3>
                <div className="trend-list">
                  {trendingData.map((t) => (
                    <button
                      key={t.query}
                      type="button"
                      className="trend-chip"
                      onClick={() => {
                        setShowSavedOnly(false);
                        onSearchChange(t.query);
                      }}
                    >
                      #{displayLang === 'hi' ? t.hi : t.query}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reader-focused "What's Next / Aage Kya Hone Wala Hai" widget */}
              <div className="widget">
                <h3><Sparkles size={18} color="var(--blue)" /> {displayLang === 'hi' ? 'आगे क्या होने वाला है' : 'What’s Next · Upcoming'}</h3>
                {upcomingEvents.slice(0, 5).map((ev) => (
                  <div key={ev.date + ev.title.en} className="status-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <span className="cat-tag" style={{ fontSize: 10 }}>{ev.tag[displayLang]}</span>
                      <span style={{ fontSize: 11, color: 'var(--ink-soft)', fontWeight: 700 }}>{formatReadableDate(ev.date, displayLang).replace(/,?\s*\d{4}$/, '')}</span>
                    </div>
                    <a
                      href={ev.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.3 }}
                    >
                      {ev.title[displayLang]}
                    </a>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>{ev.detail[displayLang]}</span>
                  </div>
                ))}
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ width: '100%', marginTop: 12 }}
                  onClick={() => onNavigate('/exams')}
                >
                  {displayLang === 'hi' ? 'सभी परीक्षा तिथियां देखें' : 'View Full Exam Calendar'}
                </button>
              </div>

              {/* Sidebar Ad Slot */}
              <AdSlot slotKey="sidebarBox" lang={displayLang} variant="sidebar" onNavigate={onNavigate} />
            </aside>
          </section>
        </>
      )}
    </main>
  );
}
