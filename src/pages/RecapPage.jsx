import React, { useState, useMemo } from 'react';
import { CalendarDays, MapPin, ArrowRight } from 'lucide-react';
import { getUi, formatReadableDate } from '../lib/i18n.js';
import AdSlot from '../components/AdSlot.jsx';

function getTodayIstIso() {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function getYesterdayIstIso(todayIso) {
  const dt = new Date(`${todayIso}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

export default function RecapPage({ articles, lang, onNavigate }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const ui = getUi(displayLang);

  const todayIso = useMemo(() => getTodayIstIso(), []);
  const yesterdayIso = useMemo(() => getYesterdayIstIso(todayIso), [todayIso]);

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
    const shortFmt = formatReadableDate(d, displayLang).replace(/,?\s*\d{4}$/, '');
    if (d === todayIso) return displayLang === 'hi' ? `आज · ${shortFmt}` : `Today · ${shortFmt}`;
    if (d === yesterdayIso) return displayLang === 'hi' ? `कल · ${shortFmt}` : `Yesterday · ${shortFmt}`;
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

          {list.map((item) => {
            const why = item[displayLang].whyItMatters || '';
            const trimmedWhy = why.length > 95 ? `${why.slice(0, 95)}…` : why;
            return (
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
                    <span style={{ color: 'var(--ink-soft)' }}><strong>{ui.whyItMatters}:</strong> {trimmedWhy}</span>
                    <span style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, marginLeft: 10 }}>
                      {displayLang === 'hi' ? 'पढ़ें' : 'Read'} <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ))}

      <AdSlot slotKey="inFeedNative" lang={displayLang} onNavigate={onNavigate} />
    </main>
  );
}
