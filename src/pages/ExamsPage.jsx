import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  ExternalLink,
  FileText,
  PlayCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Flame,
  ShieldCheck,
  Award,
  RotateCcw,
  MapPin,
  Ticket,
  Download
} from 'lucide-react';
import examsData from '../data/exams.json';
import mockTestsData from '../data/mockTests.json';
import { COUNTRIES, formatReadableDate } from '../lib/i18n.js';
import AdSlot from '../components/AdSlot.jsx';

const LEVEL_FILTERS = [
  { id: 'ALL', en: 'All Levels', hi: 'सभी स्तर' },
  { id: 'PG', en: 'PG (Postgraduate)', hi: 'PG (स्नातकोत्तर)' },
  { id: 'UG', en: 'UG (Undergraduate)', hi: 'UG (स्नातक)' },
  { id: 'GOVT', en: 'Govt / Sarkari', hi: 'सरकारी नौकरी' },
  { id: 'GLOBAL', en: 'International', hi: 'अंतरराष्ट्रीय' }
];

const STATUS_FILTERS = [
  { id: 'ALL', en: 'All Updates', hi: 'सभी अपडेट' },
  { id: 'TRENDING', en: 'Trending Now', hi: 'ट्रेंडिंग' },
  { id: 'result_out', en: 'Results Out', hi: 'रिज़ल्ट जारी' },
  { id: 'admit_card', en: 'Admit Card', hi: 'एडमिट कार्ड' },
  { id: 'city_slip', en: 'City Slip', hi: 'सिटी स्लिप' },
  { id: 'upcoming', en: 'Upcoming', hi: 'आगामी' }
];

const OFFICIAL_PDF_ARCHIVES = [
  {
    titleEn: 'UPSC Official Previous Year Question Papers (PDF)',
    titleHi: 'UPSC आधिकारिक पुराने प्रश्नपत्र (PDF संग्रह)',
    descEn: 'Download verified CSE Prelims, Mains, CDS, NDA & Recruitment Test question papers directly from upsc.gov.in.',
    descHi: 'UPSC की आधिकारिक वेबसाइट upsc.gov.in से CSE, CDS, NDA आदि के पुराने प्रश्नपत्र PDF डाउनलोड करें।',
    url: 'https://www.upsc.gov.in/exam-documents/question-papers/',
    tag: 'GOVT · PDF'
  },
  {
    titleEn: 'NTA Downloads — JEE, NEET, CUET & UGC-NET Papers',
    titleHi: 'NTA डाउनलोड — JEE, NEET, CUET और UGC-NET पेपर',
    descEn: 'Official National Testing Agency archive for previous-year question papers & free practice tests.',
    descHi: 'राष्ट्रीय परीक्षा एजेंसी (NTA) के आधिकारिक पुराने प्रश्नपत्र और निःशुल्क अभ्यास टेस्ट पोर्टल।',
    url: 'https://nta.gov.in/downloads/',
    tag: 'UG / PG · PDF'
  },
  {
    titleEn: 'NTA Official Free Mock Test Hub (Student Portal)',
    titleHi: 'NTA आधिकारिक फ्री मॉक टेस्ट पोर्टल',
    descEn: 'Practice computer-based test (CBT) exams directly on NTA’s official student mock portal.',
    descHi: 'NTA के आधिकारिक स्टूडेंट पोर्टल पर सीधे कंप्यूटर आधारित (CBT) मॉक टेस्ट का अभ्यास करें।',
    url: 'https://nta.ac.in/Student',
    tag: 'OFFICIAL CBT'
  },
  {
    titleEn: 'GATE 2027 Official Portal (IIT Madras)',
    titleHi: 'GATE 2027 आधिकारिक पोर्टल (IIT मद्रास)',
    descEn: 'Access official schedule, syllabus PDFs, exam city info and previous question paper archives.',
    descHi: 'GATE 2027 परीक्षा शेड्यूल, सिलेबस PDF और पुराने प्रश्नपत्रों की आधिकारिक जानकारी।',
    url: 'https://gate2027.iitm.ac.in/',
    tag: 'PG / PSU'
  },
  {
    titleEn: 'IIM CAT 2026 Official Portal (Scorecard & Guide)',
    titleHi: 'IIM CAT 2026 आधिकारिक पोर्टल',
    descEn: 'Official CAT scorecard download, mock test links and admission notifications by IIM Indore.',
    descHi: 'IIM इंदौर द्वारा जारी स्कोरकार्ड, आधिकारिक मॉक टेस्ट और प्रवेश सूचनाएं।',
    url: 'https://iimcat.ac.in/',
    tag: 'PG / MBA'
  },
  {
    titleEn: 'SSC Official Portal (CGL, CHSL, Steno Archive)',
    titleHi: 'SSC आधिकारिक पोर्टल (CGL, CHSL, स्टेनो)',
    descEn: 'Official notices, answer keys, merit list PDFs and recruitment calendar directly from ssc.gov.in.',
    descHi: 'ssc.gov.in से आधिकारिक नोटिस, आंसर-की, मेरिट लिस्ट PDF और परीक्षा कैलेंडर।',
    url: 'https://ssc.gov.in/',
    tag: 'GOVT JOBS'
  }
];

function MockTestRunner({ test, lang, dualMode, onExit }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(test.durationMin * 60);

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(test.durationMin * 60);
  }, [test.id, test.durationMin]);

  useEffect(() => {
    if (submitted) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [submitted]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const q = test.questions[currentIdx];

  const correctCount = test.questions.reduce(
    (sum, item, idx) => sum + (answers[idx] === item.answer ? 1 : 0),
    0
  );
  const attemptedCount = Object.keys(answers).length;
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

  return (
    <div className="panel mock-runner">
      <div className="mock-runner-head">
        <div>
          <span className="cat-tag">{test.tag[displayLang]}</span>
          <h2 style={{ margin: '4px 0 0' }}>{test.title[displayLang]}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className={`mock-timer ${secondsLeft < 60 && !submitted ? 'urgent' : ''}`}>
            <Clock size={14} /> {mins}:{secs}
          </span>
          <button type="button" className="secondary-btn" onClick={onExit}>
            {displayLang === 'hi' ? 'बाहर जाएं' : 'Exit Test'}
          </button>
        </div>
      </div>

      {submitted ? (
        <div>
          <div className="mock-score-card">
            <Award size={36} color="var(--accent)" />
            <h3 style={{ margin: '8px 0 4px', fontFamily: 'var(--font-serif)', fontSize: 28 }}>
              {correctCount} / {test.questions.length}
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
              {displayLang === 'hi'
                ? `प्रयास: ${attemptedCount} · सटीकता (Accuracy): ${accuracy}%`
                : `Attempted: ${attemptedCount} · Accuracy: ${accuracy}%`}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setAnswers({});
                  setCurrentIdx(0);
                  setSecondsLeft(test.durationMin * 60);
                  setSubmitted(false);
                }}
              >
                <RotateCcw size={14} /> {displayLang === 'hi' ? 'फिर से टेस्ट दें' : 'Retake Test'}
              </button>
              <button type="button" className="secondary-btn" onClick={onExit}>
                {displayLang === 'hi' ? 'अन्य मॉक टेस्ट चुनें' : 'Choose Another Test'}
              </button>
            </div>
          </div>

          <h3 style={{ marginTop: 24, fontFamily: 'var(--font-serif)' }}>
            {displayLang === 'hi' ? 'उत्तर समीक्षा और व्याख्या' : 'Answer Review & Explanations'}
          </h3>
          {test.questions.map((item, idx) => {
            const picked = answers[idx];
            const isCorrect = picked === item.answer;
            return (
              <div key={idx} className="review-item">
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontWeight: 700 }}>
                  {isCorrect ? <CheckCircle2 size={18} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} /> : <XCircle size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />}
                  <span>Q{idx + 1}. {item.q[displayLang]}</span>
                </div>
                <div style={{ fontSize: 13.5, marginTop: 6, color: 'var(--ink-muted)' }}>
                  <strong>{displayLang === 'hi' ? 'सही उत्तर:' : 'Correct Answer:'}</strong>{' '}
                  <span style={{ color: 'var(--green)', fontWeight: 700 }}>{item.options[displayLang][item.answer]}</span>
                  {picked !== undefined && !isCorrect && (
                    <>
                      {' · '}
                      <span style={{ color: 'var(--accent)' }}>
                        ({displayLang === 'hi' ? 'आपका उत्तर:' : 'Your pick:'} {item.options[displayLang][picked]})
                      </span>
                    </>
                  )}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, color: 'var(--ink-soft)' }}>
                  {item.explain[displayLang]}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mock-palette">
            {test.questions.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`palette-dot ${idx === currentIdx ? 'current' : ''} ${answers[idx] !== undefined ? 'answered' : ''}`}
                onClick={() => setCurrentIdx(idx)}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="mock-question-box">
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 6 }}>
              {displayLang === 'hi' ? `प्रश्न ${currentIdx + 1} / ${test.questions.length}` : `Question ${currentIdx + 1} of ${test.questions.length}`}
            </div>
            <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)', fontSize: 21 }}>
              {q.q[displayLang]}
            </h3>
            {dualMode && (
              <p style={{ margin: '-4px 0 14px', fontSize: 14, color: 'var(--ink-muted)' }}>
                {displayLang === 'hi' ? q.q.en : q.q.hi}
              </p>
            )}

            <div className="mock-options">
              {q.options[displayLang].map((opt, oIdx) => {
                const selected = answers[currentIdx] === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    className={`mock-option ${selected ? 'selected' : ''}`}
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + oIdx)}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className="secondary-btn"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              ← {displayLang === 'hi' ? 'पिछला' : 'Previous'}
            </button>
            <div style={{ display: 'flex', gap: 10 }}>
              {currentIdx < test.questions.length - 1 ? (
                <>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => setCurrentIdx((i) => Math.min(test.questions.length - 1, i + 1))}
                  >
                    {displayLang === 'hi' ? 'अगला' : 'Next'} →
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => {
                      const remaining = test.questions.length - Object.keys(answers).length;
                      if (remaining > 0 && !window.confirm(displayLang === 'hi' ? `अभी ${remaining} प्रश्न बाकी हैं। क्या आप टेस्ट समाप्त करना चाहते हैं?` : `${remaining} question(s) are unanswered. Finish test now?`)) return;
                      setSubmitted(true);
                    }}
                  >
                    {displayLang === 'hi' ? 'स्कोर देखें' : 'Finish Early'}
                  </button>
                </>
              ) : (
                <button type="button" className="primary-btn" onClick={() => setSubmitted(true)}>
                  {displayLang === 'hi' ? 'टेस्ट सबमिट करें' : 'Submit Test'}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function ExamsPage({ lang, dualMode, country, onCountryChange, onNavigate }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const [activeTab, setActiveTab] = useState('updates'); // updates | papers | mock
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTestId, setSelectedTestId] = useState(null);

  const sortedExams = useMemo(() => {
    return [...examsData]
      .filter((exam) => {
        if (country !== 'ALL' && exam.countryCode !== country && exam.countryCode !== 'GLOBAL') return false;
        if (levelFilter !== 'ALL' && exam.level !== levelFilter) return false;
        if (statusFilter === 'TRENDING' && !exam.trending) return false;
        if (statusFilter !== 'ALL' && statusFilter !== 'TRENDING' && exam.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.trending !== b.trending) return a.trending ? -1 : 1;
        const dateCmp = b.updatedDate.localeCompare(a.updatedDate);
        if (dateCmp !== 0) return dateCmp;
        return a.trendRank - b.trendRank;
      });
  }, [country, levelFilter, statusFilter]);

  const activeTest = mockTestsData.find((t) => t.id === selectedTestId);

  return (
    <main className="container" style={{ marginBottom: 56 }}>
      <section className="page-hero">
        <div className="meta-row" style={{ color: 'var(--accent)' }}>
          <GraduationCap size={16} />
          <span>{displayLang === 'hi' ? 'परीक्षा, रिज़ल्ट, एडमिट कार्ड और मॉक टेस्ट हब' : 'Official Exams, Results, Admit Cards & Mock Tests'}</span>
        </div>
        <h1>
          {displayLang === 'hi'
            ? 'Exam Alerts — रिज़ल्ट, एडमिट कार्ड, सिटी स्लिप, PYQ PDF और मॉक टेस्ट'
            : 'Exam Alerts — Results, Admit Cards, City Slips, PYQ PDFs & Mock Tests'}
        </h1>
        <p>
          {displayLang === 'hi'
            ? 'PG, UG, और सरकारी नौकरियों (UPSC, SSC, NTA, GATE, CAT) के ताज़ा और ट्रेंडिंग अपडेट — सीधे आधिकारिक वेबसाइट लिंक के साथ।'
            : 'Latest trending updates for PG, UG & Government exams (CAT, JEE, UGC-NET, GATE, UPSC, SSC) with direct official portal links, verified PYQ PDF archives, and interactive timed mock tests.'}
        </p>

        {/* Sub Tabs */}
        <div className="date-tabs" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`pill country ${activeTab === 'updates' ? 'active' : ''}`}
            onClick={() => { setActiveTab('updates'); setSelectedTestId(null); }}
          >
            <Flame size={14} /> {displayLang === 'hi' ? 'ताज़ा अपडेट & लिंक' : 'Latest Updates & Direct Links'}
          </button>
          <button
            type="button"
            className={`pill country ${activeTab === 'papers' ? 'active' : ''}`}
            onClick={() => { setActiveTab('papers'); setSelectedTestId(null); }}
          >
            <FileText size={14} /> {displayLang === 'hi' ? 'पिछले साल के पेपर (PDF)' : 'Previous Year Papers (PDF)'}
          </button>
          <button
            type="button"
            className={`pill country ${activeTab === 'mock' ? 'active' : ''}`}
            onClick={() => setActiveTab('mock')}
          >
            <PlayCircle size={14} /> {displayLang === 'hi' ? 'लाइव मॉक टेस्ट' : 'Live Mock Tests'} ({mockTestsData.length})
          </button>
        </div>
      </section>

      {/* Safety Notice */}
      <div className="notice-box" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          {displayLang === 'hi'
            ? 'सुरक्षा सूचना: हर बटन आपको सीधे आधिकारिक .gov.in / .nic.in / .ac.in वेबसाइट पर ले जाता है। अपना रोल नंबर या पासवर्ड केवल आधिकारिक सरकारी पोर्टल पर ही दर्ज करें।'
            : 'Safety Note: Every button opens the verified official .gov.in / .nic.in / .ac.in portal directly in a new tab. Only enter credentials or application numbers on official portals.'}
        </span>
      </div>

      {activeTab === 'updates' && (
        <>
          {/* Country, Level & Status Filters */}
          <div className="filter-strip" style={{ paddingTop: 4 }}>
            <div className="pill-row">
              {COUNTRIES.filter((c) => ['ALL', 'IN', 'GLOBAL'].includes(c.code)).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className={`pill country ${country === c.code ? 'active' : ''}`}
                  onClick={() => onCountryChange(c.code)}
                >
                  <span>{c.flag}</span> <span>{displayLang === 'hi' ? c.labelHi : c.labelEn}</span>
                </button>
              ))}
              {LEVEL_FILTERS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  className={`pill ${levelFilter === lv.id ? 'active' : ''}`}
                  onClick={() => setLevelFilter(lv.id)}
                >
                  {lv[displayLang]}
                </button>
              ))}
            </div>
            <div className="pill-row">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`pill ${statusFilter === st.id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st.id)}
                >
                  {st[displayLang]}
                </button>
              ))}
            </div>
          </div>

          <div className="exam-grid">
            {sortedExams.map((exam) => (
              <article key={exam.id} className={`exam-card ${exam.trending ? 'trending' : ''}`}>
                <div className="exam-card-head">
                  <div className="meta-row">
                    <span className={`exam-status ${exam.status}`}>
                      {exam.trending && <Flame size={11} />}
                      {exam.badge[displayLang]}
                    </span>
                    <span className="exam-level-tag">{exam.level}</span>
                    <span>{exam.countryFlag}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--ink-soft)', fontWeight: 600 }}>
                    {formatReadableDate(exam.updatedDate, displayLang)}
                  </span>
                </div>

                <h3 className="exam-title">{exam.name}</h3>
                <div className="meta-row" style={{ marginBottom: 4 }}>
                  <strong>{exam.authority[displayLang]}</strong>
                  <span>•</span>
                  <span>{exam.category}</span>
                </div>

                <p className="exam-desc">{exam.latestUpdate[displayLang]}</p>
                {dualMode && (
                  <p className="exam-desc" style={{ fontSize: 13, borderTop: '1px dashed var(--border)', paddingTop: 6 }}>
                    {displayLang === 'hi' ? exam.latestUpdate.en : exam.latestUpdate.hi}
                  </p>
                )}

                <div className="exam-meta-strip">
                  <div>
                    <span className="exam-meta-label">{displayLang === 'hi' ? 'परीक्षा तिथि / स्थिति' : 'Schedule'}</span>
                    <strong>{exam.examDate[displayLang]}</strong>
                  </div>
                  <div>
                    <span className="exam-meta-label">{displayLang === 'hi' ? 'योग्यता' : 'Eligibility'}</span>
                    <strong>{exam.eligibility[displayLang]}</strong>
                  </div>
                </div>

                <div className="exam-actions">
                  {exam.links.resultUrl && exam.status === 'result_out' && (
                    <a
                      href={exam.links.resultUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="exam-link-btn primary"
                    >
                      <Award size={13} /> {displayLang === 'hi' ? 'रिज़ल्ट देखें' : 'Check Result'}
                    </a>
                  )}
                  {exam.links.admitCardUrl && exam.status === 'admit_card' && (
                    <a
                      href={exam.links.admitCardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="exam-link-btn primary"
                    >
                      <Ticket size={13} /> {displayLang === 'hi' ? 'एडमिट कार्ड' : 'Admit Card'}
                    </a>
                  )}
                  {exam.links.citySlipUrl && exam.status === 'city_slip' && (
                    <a
                      href={exam.links.citySlipUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="exam-link-btn primary"
                    >
                      <MapPin size={13} /> {displayLang === 'hi' ? 'सिटी स्लिप' : 'City Slip'}
                    </a>
                  )}
                  {exam.links.paperPdfUrl && (
                    <a href={exam.links.paperPdfUrl} target="_blank" rel="noopener noreferrer" className="exam-link-btn">
                      <Download size={13} /> {displayLang === 'hi' ? 'पेपर PDF' : 'PYQ PDF'}
                    </a>
                  )}
                  <a href={exam.links.officialUrl} target="_blank" rel="noopener noreferrer" className="exam-link-btn">
                    {displayLang === 'hi' ? 'ऑफ़िशियल पोर्टल' : 'Official Portal'} <ExternalLink size={12} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {sortedExams.length === 0 && (
            <div className="empty-state">
              <p>{displayLang === 'hi' ? 'इस फ़िल्टर में कोई परीक्षा नहीं मिली।' : 'No exams match this filter yet.'}</p>
              <button
                type="button"
                className="primary-btn"
                onClick={() => { onCountryChange('ALL'); setLevelFilter('ALL'); setStatusFilter('ALL'); }}
              >
                {displayLang === 'hi' ? 'सभी परीक्षाएं दिखाएं' : 'Show All Exams'}
              </button>
            </div>
          )}
        </>
      )}

      {activeTab === 'papers' && (
        <div className="two-col-grid">
          {OFFICIAL_PDF_ARCHIVES.map((arc) => (
            <div key={arc.url} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="cat-tag">{arc.tag}</span>
              <h3 style={{ margin: 0 }}>{displayLang === 'hi' ? arc.titleHi : arc.titleEn}</h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                {displayLang === 'hi' ? arc.descHi : arc.descEn}
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                <a href={arc.url} target="_blank" rel="noopener noreferrer" className="primary-btn">
                  <Download size={14} /> {displayLang === 'hi' ? 'आधिकारिक PDF संग्रह खोलें' : 'Open Official PDF Archive'}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'mock' && (
        activeTest ? (
          <MockTestRunner
            test={activeTest}
            lang={lang}
            dualMode={dualMode}
            onExit={() => setSelectedTestId(null)}
          />
        ) : (
          <div className="two-col-grid">
            {mockTestsData.map((t) => (
              <div key={t.id} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="cat-tag">{t.tag[displayLang]}</span>
                <h3 style={{ margin: 0, fontSize: 22 }}>{t.title[displayLang]}</h3>
                <div className="meta-row">
                  <span><Clock size={13} style={{ verticalAlign: 'middle' }} /> {t.durationMin} min</span>
                  <span>•</span>
                  <span>{displayLang === 'hi' ? `क्विक ${t.questions.length}-MCQ अभ्यास (EN + हिन्दी व्याख्या)` : `Quick ${t.questions.length}-MCQ Practice (EN + HI explanations)`}</span>
                </div>
                <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => setSelectedTestId(t.id)}
                  >
                    <PlayCircle size={15} /> {displayLang === 'hi' ? 'मॉक टेस्ट शुरू करें' : 'Start Mock Test'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      <AdSlot slotKey="inFeedNative" lang={displayLang} onNavigate={onNavigate} />
    </main>
  );
}
