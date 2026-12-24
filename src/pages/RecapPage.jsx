import React, { useState, useMemo } from 'react';
import { CalendarDays, MapPin, ArrowRight } from 'lucide-react';
import { getUi, formatReadableDate } from '../lib/i18n.js';
import AdSlot from '../components/AdSlot.jsx';

export default function RecapPage({ articles, lang, onNavigate }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const ui = getUi(displayLang);

  const uniqueDates = useMemo(() => {
    return Array.from(new Set(articles.map((a) => a.date))).sort().reverse();
  }, [articles]);

  const [selectedDate, setSelectedDate] = useState('ALL');

  const visible = selectedDate === 'ALL'
    ? articles
    : articles.filter((a) => a.date === selectedDate);

  const grouped = useMemo(() => {
    const map = {};
    for (const a of visible) {
      if (!map[a.date]) map[a.date] = [];
      map[a.date].push(a);
    }
    return Object.entries(map).sort(([d1], [d2]) => d2.localeCompare(d1));
  }, [visible]);

  const dayLabel = (d) => {
    if (d === '2026-12-24') return displayLang === 'hi' ? 'आज · 24 दिसंबर' : 'Today · Dec 24';
    if (d === '2026-12-23') return displayLang === 'hi' ? 'कल · 23 दिसंबर' : 'Yesterday · Dec 23';
    if (d === '2026-12-22') return displayLang === 'hi' ? '22 दिसंबर (पूरी शॉर्टलिस्ट)' : 'Dec 22 (Full Shortlist)';
    return formatReadableDate(d, displayLang);
  };

  return (
    <main className="container">
      <section className="page-hero">
        <div className="meta-row" style={{ color: 'var(--accent)' }}>
          <CalendarDays size={15} />
          <span>{displayLang === 'hi' ? 'रोज़ाना टाइमलाइन डाइजेस्ट' : 'Daily Timeline Digest'}</span>
        </div>
        <h1>{ui.dailyShortlistTitle}</h1>
        <p>{ui.dailyShortlistSub}</p>

        <div className="date-tabs">
          <button
            type="button"
            className={`pill ${selectedDate === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedDate('ALL')}
          >
            {displayLang === 'hi' ? 'सभी तारीखें' : 'All Dates'} ({articles.length})
          </button>
          {uniqueDates.map((d) => (
            <button
              key={d}
              type="button"
              className={`pill ${selectedDate === d ? 'active' : ''}`}
              onClick={() => setSelectedDate(d)}
            >
              {dayLabel(d)} ({articles.filter((a) => a.date === d).length})
            </button>
          ))}
        </div>
      </section>

      {grouped.map(([date, list]) => (
        <section key={date} style={{ marginBottom: 34 }}>
          <div className="section-head">
            <h2>{dayLabel(date)}</h2>
            <span>{list.length} {displayLang === 'hi' ? 'प्रमुख घटनाएं' : 'key headlines'}</span>
          </div>

          {list.map((item) => (
            <article
              key={item.id}
              className="timeline-card"
              onClick={() => onNavigate(`/article/${item.slug}`)}
            >
              <img src={item.image} alt={item[displayLang].title} loading="eager" />
              <div className="timeline-content">
                <div className="meta-row">
                  <span className="cat-tag">{item.category}</span>
                  <span>•</span>
                  <span>{item.countryFlag} {item.countryLabel[displayLang]}</span>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} /> {item.location[displayLang]}
                  </span>
                </div>
                <h3>{item[displayLang].title}</h3>
                <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 14.5 }}>{item[displayLang].summary}</p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, fontSize: 12.5 }}>
                  <span style={{ color: 'var(--ink-soft)' }}><strong>{ui.whyItMatters}:</strong> {item[displayLang].whyItMatters.slice(0, 95)}…</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, marginLeft: 10 }}>
                    {displayLang === 'hi' ? 'पढ़ें' : 'Read'} <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </section>
      ))}

      <AdSlot slotKey="inFeedNative" lang={displayLang} onNavigate={onNavigate} />
    </main>
  );
}
