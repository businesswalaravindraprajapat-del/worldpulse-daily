import React, { useState, useEffect, useMemo } from 'react';
import { Globe } from 'lucide-react';
import initialArticles from './data/articles.json';
import { SITE_CONFIG } from './config/site.js';
import { LANGUAGES, detectRegionAndLanguage, applyGoogleTranslate, getUi } from './lib/i18n.js';
import Header from './components/Header.jsx';
import AuthModal from './components/AuthModal.jsx';
import HomePage from './pages/HomePage.jsx';
import ArticlePage from './pages/ArticlePage.jsx';
import RecapPage from './pages/RecapPage.jsx';
import AdvertisePage from './pages/AdvertisePage.jsx';
import StudioPage from './pages/StudioPage.jsx';
import ExamsPage from './pages/ExamsPage.jsx';

function parseRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return hash.startsWith('/') ? hash : `/${hash}`;
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [customArticles, setCustomArticles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wp_custom_articles') || '[]');
    } catch {
      return [];
    }
  });
  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wp_profile') || 'null');
    } catch {
      return null;
    }
  });
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('wp_lang');
    if (saved) return saved;
    return detectRegionAndLanguage().lang;
  });
  const [country, setCountry] = useState(() => {
    const saved = localStorage.getItem('wp_country');
    if (saved) return saved;
    return 'ALL';
  });
  const [dualMode, setDualMode] = useState(false);
  const [category, setCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('wp_theme') || 'light');
  const [authOpen, setAuthOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wp_bookmarks') || '[]');
    } catch {
      return [];
    }
  });

  const handleToggleBookmark = (id) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        localStorage.setItem('wp_bookmarks', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const articles = useMemo(() => {
    return [...customArticles, ...initialArticles].sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
      const d = (b.date || '').localeCompare(a.date || '');
      if (d !== 0) return d;
      return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    });
  }, [customArticles]);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wp_theme', theme);
  }, [theme]);

  useEffect(() => {
    const langObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
    document.documentElement.setAttribute('dir', langObj.dir);
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('wp_lang', lang);
    applyGoogleTranslate(lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('wp_country', country);
  }, [country]);

  const navigate = (path) => {
    window.location.hash = `#${path}`;
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProfile = (profile) => {
    setUserProfile(profile);
    localStorage.setItem('wp_profile', JSON.stringify(profile));
    if (profile.lang) setLang(profile.lang);
    if (profile.country) setCountry(profile.country);
  };

  const handleSignOut = () => {
    setUserProfile(null);
    localStorage.removeItem('wp_profile');
  };

  const handleAddLocalArticle = (article) => {
    const next = [article, ...customArticles];
    setCustomArticles(next);
    try {
      localStorage.setItem('wp_custom_articles', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const isTranslateLang = lang !== 'en' && lang !== 'hi';
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const ui = getUi(displayLang);
  const activeArticleSlug = route.startsWith('/article/') ? route.replace('/article/', '') : null;
  const activeArticle = activeArticleSlug ? articles.find((a) => a.slug === activeArticleSlug) : null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div id="google_translate_hidden" aria-hidden="true" />

      <Header
        route={route}
        onNavigate={navigate}
        articles={articles}
        lang={lang}
        onLangChange={setLang}
        dualMode={dualMode}
        onToggleDual={() => setDualMode((d) => !d)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        userProfile={userProfile}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {isTranslateLang && (
        <div className="translate-banner">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 12 }}>
            <span>{ui.autoTranslateBanner} ({lang.toUpperCase()})</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={() => setLang('en')}>English</button>
              <button type="button" onClick={() => setLang('hi')}>हिन्दी</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1 }}>
        {activeArticleSlug ? (
          <ArticlePage
            article={activeArticle}
            allArticles={articles}
            lang={lang}
            dualMode={dualMode}
            onToggleDual={() => setDualMode((d) => !d)}
            onNavigate={navigate}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        ) : route === '/exams' ? (
          <ExamsPage
            lang={lang}
            dualMode={dualMode}
            country={country}
            onCountryChange={setCountry}
            onNavigate={navigate}
          />
        ) : route === '/recap' ? (
          <RecapPage articles={articles} lang={lang} onNavigate={navigate} />
        ) : route === '/advertise' ? (
          <AdvertisePage lang={lang} />
        ) : route === '/studio' ? (
          <StudioPage lang={lang} onAddLocalArticle={handleAddLocalArticle} />
        ) : (
          <HomePage
            articles={articles}
            lang={lang}
            dualMode={dualMode}
            country={country}
            onCountryChange={setCountry}
            category={category}
            onCategoryChange={setCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onNavigate={navigate}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </div>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Globe size={20} color="var(--accent)" />
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 20 }}>{SITE_CONFIG.brandName}</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)', maxWidth: 420 }}>
                {ui.footerTagline}
              </p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 10px', fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {displayLang === 'hi' ? 'सेक्शन' : 'Sections'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, color: 'var(--ink-muted)' }}>
                <a href="#/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>{ui.navHome}</a>
                <a href="#/exams" onClick={(e) => { e.preventDefault(); navigate('/exams'); }}>{ui.navExams}</a>
                <a href="#/recap" onClick={(e) => { e.preventDefault(); navigate('/recap'); }}>{ui.navRecap}</a>
                <a href="#/advertise" onClick={(e) => { e.preventDefault(); navigate('/advertise'); }}>{ui.navAdvertise}</a>
                <a href="#/studio" onClick={(e) => { e.preventDefault(); navigate('/studio'); }}>{ui.navStudio}</a>
              </div>
            </div>
            <div>
              <h4 style={{ margin: '0 0 10px', fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {displayLang === 'hi' ? 'SEO और फ़ीड' : 'SEO & Feeds'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5, color: 'var(--ink-muted)' }}>
                <a href="./rss.xml" target="_blank" rel="noopener noreferrer">RSS Feed (rss.xml)</a>
                <a href="./sitemap.xml" target="_blank" rel="noopener noreferrer">XML Sitemap (sitemap.xml)</a>
                <a href="./robots.txt" target="_blank" rel="noopener noreferrer">Robots Policy</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 {SITE_CONFIG.brandName}. All news stories cite their verified original sources.</span>
            <span>{displayLang === 'hi' ? 'हिन्दी • English • 14+ विश्व भाषाएं' : 'English • हिन्दी • 14+ World Languages'}</span>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        lang={lang}
        country={country}
        userProfile={userProfile}
        onSaveProfile={handleSaveProfile}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
