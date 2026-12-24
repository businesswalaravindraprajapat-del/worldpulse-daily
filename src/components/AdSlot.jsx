import React from 'react';
import { Megaphone } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import sponsorsData from '../data/sponsors.json';
import { getUi } from '../lib/i18n.js';

// Honest Ad Slot component:
// 1. Shows an approved paid sponsor banner if present in sponsors.json
// 2. Otherwise shows an AdSense container placeholder when adSenseClientId is set
// 3. Otherwise shows a crisp "Promote Your Brand Here" card linking to #/advertise (UPI booking)
export default function AdSlot({ slotKey = 'inFeedNative', lang = 'en', variant = 'banner', onNavigate }) {
  const ui = getUi(lang);
  const activeAd = (sponsorsData.activeAds || []).find((ad) => ad.slot === slotKey && ad.enabled !== false);

  if (activeAd) {
    return (
      <a
        href={activeAd.targetUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className={`ad-slot ${variant === 'sidebar' ? 'sidebar-ad' : ''}`}
      >
        <div>
          <span className="ad-badge">{ui.adBadge}</span>
          <div className="ad-title">{lang === 'hi' && activeAd.titleHi ? activeAd.titleHi : activeAd.title}</div>
          <p className="ad-sub">{lang === 'hi' && activeAd.descHi ? activeAd.descHi : activeAd.desc}</p>
        </div>
        <span className="ad-cta">{lang === 'hi' && activeAd.ctaHi ? activeAd.ctaHi : activeAd.cta || 'Visit →'}</span>
      </a>
    );
  }

  const hasAdSense = Boolean(SITE_CONFIG.monetization.adSenseClientId && SITE_CONFIG.monetization.adSlots[slotKey]);

  return (
    <div className={`ad-slot ${variant === 'sidebar' ? 'sidebar-ad' : ''}`}>
      <div>
        <span className="ad-badge">{hasAdSense ? 'Google AdSense Ready' : ui.adBadge}</span>
        <div className="ad-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Megaphone size={17} color="var(--accent)" />
          {ui.adPlaceholderTitle}
        </div>
        <p className="ad-sub">
          {lang === 'hi'
            ? 'डायरेक्ट UPI / Razorpay से अपना विज्ञापन बुक करें या अपना AdSense ID जोड़ें।'
            : 'Book this ad slot directly via UPI / Razorpay or connect your Google AdSense ID.'}
        </p>
      </div>
      <button type="button" className="ad-cta" onClick={() => onNavigate('/advertise')}>
        {ui.adPlaceholderCta}
      </button>
    </div>
  );
}
