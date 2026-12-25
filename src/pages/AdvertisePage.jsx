import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Megaphone, ShieldCheck, IndianRupee, Copy, Check, Mail, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site.js';

export default function AdvertisePage({ lang }) {
  const displayLang = lang === 'hi' ? 'hi' : 'en';
  const packages = SITE_CONFIG.monetization.packages;
  const [selectedPkgId, setSelectedPkgId] = useState(packages[0].id);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    brandName: '',
    contactEmail: '',
    targetUrl: '',
    headlineEn: '',
    headlineHi: '',
    utrRef: ''
  });
  const [generatedJson, setGeneratedJson] = useState('');

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const upiId = SITE_CONFIG.monetization.upiId.trim();
  const upiUri = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(SITE_CONFIG.monetization.upiPayeeName)}&am=${selectedPkg.priceInr}&cu=INR&tn=${encodeURIComponent(`Ad Slot ${selectedPkg.id}`)}`
    : '';

  useEffect(() => {
    if (!upiUri) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(upiUri, { width: 220, margin: 2 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [upiUri]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      slot: selectedPkg.id === 'hero-leaderboard' ? 'topLeaderboard' : selectedPkg.id === 'sidebar-spotlight' ? 'sidebarBox' : 'inFeedNative',
      package: selectedPkg.slot,
      amountInr: selectedPkg.priceInr,
      durationDays: selectedPkg.durationDays,
      title: form.headlineEn || form.brandName,
      titleHi: form.headlineHi || form.headlineEn || form.brandName,
      desc: `${form.brandName} — Sponsored Partner`,
      descHi: `${form.brandName} — प्रायोजित भागीदार`,
      targetUrl: form.targetUrl,
      contactEmail: form.contactEmail,
      paymentRefUTR: form.utrRef,
      submittedAt: new Date().toISOString(),
      enabled: false
    };
    setGeneratedJson(JSON.stringify(payload, null, 2));
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(generatedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const mailtoHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
    `Ad Booking: ${selectedPkg.slot} — ${form.brandName || 'New Advertiser'}`
  )}&body=${encodeURIComponent(generatedJson || `Hi, I would like to book ${selectedPkg.slot} (₹${selectedPkg.priceInr}).`)}`;

  return (
    <main className="container" style={{ marginBottom: 56 }}>
      <section className="page-hero">
        <div className="meta-row" style={{ color: 'var(--accent)' }}>
          <Megaphone size={15} />
          <span>{displayLang === 'hi' ? 'विज्ञापन और स्पॉन्सरशिप' : 'Direct Advertising & Sponsorships'}</span>
        </div>
        <h1>{displayLang === 'hi' ? 'WorldPulse Daily पर अपना विज्ञापन लगाएं' : 'Advertise Directly on WorldPulse Daily'}</h1>
        <p>
          {displayLang === 'hi'
            ? 'हर पेमेंट सीधे वेबसाइट मालिक के UPI / Razorpay खाते में जाता है — कोई बिचौलिया नहीं, कोई फ़ेक पेमेंट गेटवे नहीं। पेमेंट की पुष्टि के बाद विज्ञापन लाइव होता है।'
            : 'All payments go directly to the site owner’s own UPI / Razorpay / Stripe account — no intermediaries and zero fake checkouts. Ads go live after payment verification.'}
        </p>
      </section>

      {/* Media Kit Highlights */}
      <div className="exam-spotlight" style={{ borderLeftColor: 'var(--blue)', marginBottom: 20 }}>
        <div className="exam-spotlight-row" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          <div className="exam-mini">
            <span className="exam-meta-label">{displayLang === 'hi' ? 'कंटेंट भाषाएं' : 'Languages'}</span>
            <strong style={{ fontSize: 18 }}>EN + हिन्दी + 13</strong>
          </div>
          <div className="exam-mini">
            <span className="exam-meta-label">{displayLang === 'hi' ? 'अपडेट फ़्रीक्वेंसी' : 'Daily Updates'}</span>
            <strong style={{ fontSize: 18 }}>2× / Day</strong>
          </div>
          <div className="exam-mini">
            <span className="exam-meta-label">{displayLang === 'hi' ? 'हाई-इंटेंट दर्शक' : 'Key Audience'}</span>
            <strong style={{ fontSize: 18 }}>News + Exams</strong>
          </div>
          <div className="exam-mini">
            <span className="exam-meta-label">{displayLang === 'hi' ? 'पेमेंट कमीशन' : 'Platform Fee'}</span>
            <strong style={{ fontSize: 18, color: 'var(--green)' }}>0% Direct UPI</strong>
          </div>
        </div>
      </div>

      {/* Pricing Plans */}
      <div className="three-col-grid">
        {packages.map((pkg) => (
          <button
            type="button"
            key={pkg.id}
            aria-pressed={selectedPkgId === pkg.id}
            className={`plan-card ${selectedPkgId === pkg.id ? 'selected' : ''}`}
            onClick={() => setSelectedPkgId(pkg.id)}
            style={{ textAlign: 'left', width: '100%' }}
          >
            <div className="cat-tag">{pkg.durationDays} {displayLang === 'hi' ? 'दिन' : 'Days'}</div>
            <h3 style={{ margin: '6px 0 0', fontFamily: 'var(--font-serif)', fontSize: 20 }}>
              {displayLang === 'hi' ? pkg.slotHi : pkg.slot}
            </h3>
            <div className="plan-price">
              ₹{pkg.priceInr} <span style={{ fontSize: 14, color: 'var(--ink-soft)', fontWeight: 600 }}>/ ${pkg.priceUsd}</span>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {displayLang === 'hi' ? pkg.descHi : pkg.descEn}
            </p>
          </button>
        ))}
      </div>

      {/* Live Sponsored Card Preview */}
      <div className="ad-slot" style={{ marginTop: 0, marginBottom: 22 }}>
        <div>
          <span className="ad-badge">{displayLang === 'hi' ? 'लाइव विज्ञापन प्रीव्यू' : 'Live Ad Preview'}</span>
          <div className="ad-title">{(displayLang === 'hi' ? form.headlineHi : form.headlineEn) || form.headlineEn || (displayLang === 'hi' ? 'यहाँ आपकी हेडलाइन दिखेगी' : 'Your Sponsored Headline Appears Here')}</div>
          <p className="ad-sub">{form.brandName ? `${form.brandName} — Sponsored Partner` : (displayLang === 'hi' ? 'दाईं ओर फ़ॉर्म भरकर अपना लाइव प्रीव्यू देखें।' : 'Type in the form below to preview how readers will see your ad.')}</p>
        </div>
        <span className="ad-cta">{displayLang === 'hi' ? 'विज़िट करें →' : 'Visit →'}</span>
      </div>

      <div className="two-col-grid">
        {/* Direct Payment Instructions */}
        <div className="panel">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <IndianRupee size={20} color="var(--accent)" />
            {displayLang === 'hi' ? '1. सीधा पेमेंट करें' : '1. Pay Directly to Owner'}
          </h2>

          {upiId ? (
            <div className="qr-box">
              {qrDataUrl && <img src={qrDataUrl} alt="UPI QR Code" style={{ width: 200, height: 200 }} />}
              <div style={{ fontWeight: 800, fontSize: 16 }}>₹{selectedPkg.priceInr} — {selectedPkg.slot}</div>
              <div style={{ fontSize: 13 }}>UPI ID: <strong>{upiId}</strong></div>
              <a className="primary-btn" href={upiUri}>
                {displayLang === 'hi' ? 'UPI ऐप से पे करें' : 'Open UPI App to Pay'}
              </a>
            </div>
          ) : (
            <div className="notice-box warn">
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                {displayLang === 'hi' ? 'ओनर सेटअप बाकी है (सुरक्षित मोड)' : 'Owner Setup Required (Safe Mode)'}
              </div>
              {displayLang === 'hi' ? (
                <>
                  यहाँ कोई फ़र्ज़ी QR कोड नहीं दिखाया गया है। असली पेमेंट सीधा अपने बैंक खाते में पाने के लिए{' '}
                  <code>src/config/site.js</code> में अपना असली <code>upiId</code> या <code>razorpayLink</code> जोड़ें।
                </>
              ) : (
                <>
                  No fake QR code or mock checkout is shown here. To collect real payments straight into your bank account,
                  add your real <code>upiId</code> or <code>razorpayLink</code> in <code>src/config/site.js</code>.
                </>
              )}
            </div>
          )}

          {(SITE_CONFIG.monetization.razorpayLink || SITE_CONFIG.monetization.stripeLink) && (
            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              {SITE_CONFIG.monetization.razorpayLink && (
                <a className="secondary-btn" href={SITE_CONFIG.monetization.razorpayLink} target="_blank" rel="noopener noreferrer">
                  Razorpay Checkout <ExternalLink size={13} />
                </a>
              )}
              {SITE_CONFIG.monetization.stripeLink && (
                <a className="secondary-btn" href={SITE_CONFIG.monetization.stripeLink} target="_blank" rel="noopener noreferrer">
                  Stripe (Global Cards) <ExternalLink size={13} />
                </a>
              )}
            </div>
          )}

          <div style={{ marginTop: 16, fontSize: 13, color: 'var(--ink-soft)', display: 'flex', gap: 8 }}>
            <ShieldCheck size={16} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {displayLang === 'hi'
                ? 'यह वेबसाइट किसी का पैसा स्टोर नहीं करती। भुगतान पूरा होने के बाद दाईं ओर दिए फ़ॉर्म में अपना UTR/ट्रांज़ैक्शन नंबर भरकर भेजें।'
                : 'This site never stores payment credentials or funds. After completing payment directly, submit your creative details and UTR/transaction reference on the right.'}
            </span>
          </div>
        </div>

        {/* Ad Submission Form */}
        <div className="panel">
          <h2>{displayLang === 'hi' ? '2. विज्ञापन की जानकारी भेजें' : '2. Submit Ad Creative & Reference'}</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="field">
              <label>{displayLang === 'hi' ? 'ब्रांड / कंपनी का नाम' : 'Brand / Company Name'}</label>
              <input
                required
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                placeholder="e.g., BrightTech India"
              />
            </div>
            <div className="field">
              <label>{displayLang === 'hi' ? 'संपर्क ईमेल' : 'Contact Email'}</label>
              <input
                type="email"
                required
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                placeholder="you@brand.com"
              />
            </div>
            <div className="field">
              <label>{displayLang === 'hi' ? 'वेबसाइट / लैंडिंग लिंक' : 'Destination URL'}</label>
              <input
                type="url"
                required
                value={form.targetUrl}
                onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                placeholder="https://yourbrand.com"
              />
            </div>
            <div className="field">
              <label>{displayLang === 'hi' ? 'विज्ञापन हेडलाइन (English)' : 'Ad Headline (English)'}</label>
              <input
                required
                value={form.headlineEn}
                onChange={(e) => setForm({ ...form, headlineEn: e.target.value })}
                placeholder="Short, clear headline"
              />
            </div>
            <div className="field">
              <label>{displayLang === 'hi' ? 'विज्ञापन हेडलाइन (हिन्दी)' : 'Ad Headline (Hindi)'}</label>
              <input
                value={form.headlineHi}
                onChange={(e) => setForm({ ...form, headlineHi: e.target.value })}
                placeholder="छोटी, साफ़ हेडलाइन"
              />
            </div>
            <div className="field">
              <label>{displayLang === 'hi' ? 'UPI UTR / पेमेंट रेफ़रेंस (पे करने के बाद)' : 'UPI UTR / Payment Reference (after paying)'}</label>
              <input
                value={form.utrRef}
                onChange={(e) => setForm({ ...form, utrRef: e.target.value })}
                placeholder="e.g., 435812349876"
              />
            </div>
            <button type="submit" className="primary-btn">
              {displayLang === 'hi' ? 'सबमिशन ड्राफ्ट तैयार करें' : 'Prepare Ad Submission'}
            </button>
          </form>

          {generatedJson && (
            <div style={{ marginTop: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>{displayLang === 'hi' ? 'आपका तैयार सबमिशन JSON' : 'Ready-to-Review Ad JSON'}</strong>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="share-btn" onClick={handleCopyJson}>
                    {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
                  </button>
                  <a className="share-btn" href={mailtoHref}>
                    <Mail size={13} /> Email Owner
                  </a>
                </div>
              </div>
              <pre className="code-out">{generatedJson}</pre>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
