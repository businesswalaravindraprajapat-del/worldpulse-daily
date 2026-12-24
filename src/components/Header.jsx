import React from 'react';
import { Globe, Search, Sun, Moon, CalendarDays, Megaphone, SlidersHorizontal, Newspaper, User, GraduationCap } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import { LANGUAGES, getUi } from '../lib/i18n.js';

export default function Header({
  route,
  onNavigate,
  articles,
  lang,
  onLangChange,
  dualMode,
  onToggleDual,
  theme,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  userProfile,
  onOpenAuth
}) {
  const ui = getUi(lang === 'hi' ? 'hi' : 'en');
  const displayLang = lang === 'hi' ? 'hi' : 'en';

  return (
    <>
      {/* Live Breaking Headlines Ticker */}
      <div className="breaking-ticker">
        <div className="container ticker-inner">
          <span className="ticker-pill">
            <span className="pulse-dot" />
            {displayLang === 'hi' ? 'प्रमुख' : 'Pulse'}
          </span>
          <div className="ticker-track">
            {articles.slice(0, 6).map((a, idx) => (
              <React.Fragment key={a.id}>
                <span
                  className="ticker-item"
                  onClick={() => onNavigate(`/article/${a.slug}`)}
                >
                  <span>{a.countryFlag}</span>
                  <span>{a[displayLang]?.title || a.en.title}</span>
                </span>
                {idx < 5 && <span className="ticker-sep">•</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main Sticky Masthead */}
      <header className="site-header">
        <div className="container">
          <div className="header-top">
            <div className="brand" onClick={() => onNavigate('/')}>
              <div className="brand-mark">
                <Globe size={22} />
              </div>
              <div>
                <div className="brand-title">{SITE_CONFIG.brandName}</div>
                <div className="brand-sub">{SITE_CONFIG.tagline[displayLang]}</div>
              </div>
            </div>

            <div className="header-controls">
              {/* Native HI / EN / Dual Toggle */}
              <div className="lang-toggle" role="group" aria-label="Reading language">
                <button
                  type="button"
                  className={`lang-btn ${lang === 'en' && !dualMode ? 'active' : ''}`}
                  onClick={() => { onLangChange('en'); if (dualMode) onToggleDual(); }}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={`lang-btn ${lang === 'hi' && !dualMode ? 'active' : ''}`}
                  onClick={() => { onLangChange('hi'); if (dualMode) onToggleDual(); }}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  className={`lang-btn ${dualMode ? 'active' : ''}`}
                  onClick={onToggleDual}
                  title="Read English + Hindi side-by-side"
                >
                  {ui.dualMode}
                </button>
              </div>

              {/* 15 Global Languages Dropdown */}
              <select
                className="lang-select"
                value={lang}
                aria-label="Global auto-translate language"
                onChange={(e) => onLangChange(e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>

              {/* Dark / Light Toggle */}
              <button
                type="button"
                className="icon-btn"
                onClick={onToggleTheme}
                aria-label="Toggle color theme"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              {/* Google Sign-In / Region Profile */}
              <button type="button" className="auth-btn" onClick={onOpenAuth}>
                {userProfile ? (
                  <>
                    <span className="auth-avatar">{(userProfile.name || 'U')[0].toUpperCase()}</span>
                    <span>{userProfile.countryFlag || '🌍'} {userProfile.name.split(' ')[0]}</span>
                  </>
                ) : (
                  <>
                    <User size={14} />
                    <span>{displayLang === 'hi' ? 'लॉगिन / देश' : 'Sign In / Country'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <nav className="nav-bar" aria-label="Primary navigation">
            <div className="nav-links">
              <button
                type="button"
                className={`nav-link ${route === '/' ? 'active' : ''}`}
                onClick={() => onNavigate('/')}
              >
                <Newspaper size={15} /> {ui.navHome}
              </button>
              <button
                type="button"
                className={`nav-link ${route === '/exams' ? 'active' : ''}`}
                onClick={() => onNavigate('/exams')}
              >
                <GraduationCap size={15} /> {ui.navExams}
              </button>
              <button
                type="button"
                className={`nav-link ${route === '/recap' ? 'active' : ''}`}
                onClick={() => onNavigate('/recap')}
              >
                <CalendarDays size={15} /> {ui.navRecap}
              </button>
              <button
                type="button"
                className={`nav-link ${route === '/advertise' ? 'active' : ''}`}
                onClick={() => onNavigate('/advertise')}
              >
                <Megaphone size={15} /> {ui.navAdvertise}
              </button>
              <button
                type="button"
                className={`nav-link ${route === '/studio' ? 'active' : ''}`}
                onClick={() => onNavigate('/studio')}
              >
                <SlidersHorizontal size={15} /> {ui.navStudio}
              </button>
            </div>

            <div className="search-box">
              <Search size={15} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (route !== '/') onNavigate('/');
                }}
                placeholder={ui.searchPlaceholder}
                aria-label={ui.searchPlaceholder}
              />
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
