import React, { useState, useEffect, useRef } from 'react';
import { X, Globe, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import { COUNTRIES, LANGUAGES } from '../lib/i18n.js';

export default function AuthModal({ open, onClose, lang, country, userProfile, onSaveProfile, onSignOut }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const [name, setName] = useState(userProfile?.name || '');
  const [selectedCountry, setSelectedCountry] = useState(userProfile?.country || (country === 'ALL' ? 'IN' : country));
  const [selectedLang, setSelectedLang] = useState(userProfile?.lang || lang);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setName(userProfile?.name || '');
    setSelectedCountry(userProfile?.country || (country === 'ALL' ? 'IN' : country));
    setSelectedLang(userProfile?.lang || lang);
  }, [open, userProfile, country, lang]);

  // Wire up real Google Identity Services button ONLY when owner has configured googleClientId
  useEffect(() => {
    if (!open || !SITE_CONFIG.auth.googleClientId || !googleBtnRef.current) return;
    const initGsi = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: SITE_CONFIG.auth.googleClientId,
        callback: (resp) => {
          try {
            const payload = JSON.parse(atob(resp.credential.split('.')[1]));
            const countryObj = COUNTRIES.find((c) => c.code === selectedCountry) || COUNTRIES[0];
            onSaveProfile({
              name: payload.name || payload.email,
              email: payload.email,
              provider: 'google',
              country: selectedCountry,
              countryFlag: countryObj.flag,
              lang: selectedLang
            });
            onClose();
          } catch {
            // ignore decode errors
          }
        }
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 380
      });
    };

    if (!document.getElementById('gsi-client-script')) {
      const s = document.createElement('script');
      s.id = 'gsi-client-script';
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = initGsi;
      document.body.appendChild(s);
    } else {
      initGsi();
    }
  }, [open, selectedCountry, selectedLang, onSaveProfile, onClose]);

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const countryObj = COUNTRIES.find((c) => c.code === selectedCountry) || COUNTRIES[0];
    onSaveProfile({
      name: name.trim() || (displayLang === 'hi' ? 'पाठक' : 'Reader'),
      email: userProfile?.email || '',
      provider: userProfile?.provider || 'local',
      country: selectedCountry,
      countryFlag: countryObj.flag,
      lang: selectedLang
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 22, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe size={20} color="var(--accent)" />
            {displayLang === 'hi' ? 'देश और भाषा प्रोफ़ाइल' : 'Country & Language Profile'}
          </h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {SITE_CONFIG.auth.googleClientId ? (
          <div style={{ marginBottom: 16 }}>
            <div ref={googleBtnRef} />
          </div>
        ) : (
          <div className="notice-box" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {displayLang === 'hi'
                ? 'रियल Google/Gmail लॉगिन चालू करने के लिए site.js में अपना Google OAuth Client ID डालें। अभी आपकी देश और भाषा पसंद इस डिवाइस पर सेव रहेगी।'
                : 'Add your Google OAuth Client ID in src/config/site.js to enable live Gmail Sign-In. Meanwhile, your country & language preferences save cleanly in this browser.'}
            </span>
          </div>
        )}

        <form className="form-grid" onSubmit={handleSave}>
          <div className="field">
            <label>{displayLang === 'hi' ? 'आपका नाम (वैकल्पिक)' : 'Display Name (optional)'}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={displayLang === 'hi' ? 'जैसे: राहुल शर्मा' : 'e.g., Aarav Sharma'}
            />
          </div>

          <div className="field">
            <label>{displayLang === 'hi' ? 'आपका देश चुनें' : 'Select Your Country'}</label>
            <select
              value={selectedCountry}
              onChange={(e) => {
                const code = e.target.value;
                setSelectedCountry(code);
                const match = COUNTRIES.find((c) => c.code === code);
                if (match?.defaultLang && !userProfile) {
                  setSelectedLang(match.defaultLang);
                }
              }}
            >
              {COUNTRIES.filter((c) => c.code !== 'ALL').map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {displayLang === 'hi' ? c.labelHi : c.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>{displayLang === 'hi' ? 'ऑटो भाषा (पढ़ने के लिए)' : 'Preferred Auto Language'}</label>
            <select value={selectedLang} onChange={(e) => setSelectedLang(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} — {l.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button type="submit" className="primary-btn" style={{ flex: 1 }}>
              {displayLang === 'hi' ? 'सेव और लागू करें' : 'Save & Apply'}
            </button>
            {userProfile && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => { onSignOut(); onClose(); }}
              >
                {displayLang === 'hi' ? 'हटाएं' : 'Reset'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
