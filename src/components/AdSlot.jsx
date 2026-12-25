import React, { useEffect, useRef } from 'react';
import { Megaphone } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';
import sponsorsData from '../data/sponsors.json';
import { getUi } from '../lib/i18n.js';

// Honest Ad Slot component:
// 1. Shows an active, non-expired approved paid sponsor banner from sponsors.json
// 2. Otherwise renders real Google AdSense <ins class="adsbygoogle"> when adSenseClientId + slot ID are configured
// 3. Otherwise shows a crisp "Promote Your Brand Here" card linking to #/advertise (direct UPI booking)
export default function AdSlot({ slotKey = 'inFeedNative', lang = 'en', variant = 'banner', onNavigate }) {
  const ui = getUi(lang);
  const adRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);

  const activeAd = (sponsorsData.activeAds || []).find((ad) => {
    if (ad.slot !== slotKey || ad.enabled === false) return false;
    if (ad.expiresAt && ad.expiresAt < today) return false;
    return true;
  });

  const clientId = SITE_CONFIG.monetization.adSenseClientId.trim();
  const adSlotId = (SITE_CONFIG.monetization.adSlots[slotKey] || '').trim();
  const useAdSense = !activeAd && Boolean(clientId && adSlotId);

  useEffect(() => {
    if (!useAdSense) return;
    if (!document.getElementById('adsbygoogle-script')) {
      const s = document.createElement('script');
      s.id = 'adsbygoogle-script';
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      document.head.appendChild(s);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded yet or blocked by client adblocker
    }
  }, [useAdSense, clientId, adSlotId]);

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

  if (useAdSense) {
    return (
      <div className={`ad-slot ${variant === 'sidebar' ? 'sidebar-ad' : ''}`} style={{ minHeight: variant === 'sidebar' ? 250 : 96, display: 'block' }}>
        <span className="ad-badge" style={{ marginBottom: 6, display: 'inline-block' }}>Advertisement</span>
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={clientId}
          data-ad-slot={adSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div className={`ad-slot ${variant === 'sidebar' ? 'sidebar-ad' : ''}`} style={{ minHeight: 84 }}>
      <div>
        <span className="ad-badge">{ui.adBadge}</span>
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
