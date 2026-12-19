'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCookieConsent, setCookieConsent } from '../lib/metaTracking.js';

export function openCookiePreferences() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dc-open-cookie-banner'));
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing) {
      setVisible(true);
    }
    const reopen = () => setVisible(true);
    window.addEventListener('dc-open-cookie-banner', reopen);
    return () => window.removeEventListener('dc-open-cookie-banner', reopen);
  }, []);

  if (!visible) return null;

  const choose = (choice) => {
    setCookieConsent(choice);
    setVisible(false);
  };

  return (
    <div
      className="cookie-banner"
      role="dialog"
      aria-live="polite"
      aria-label="Cookie and privacy preferences"
    >
      <div className="cookie-banner__text">
        <p>
          <strong>Cookies:</strong> Essential storage + optional Meta analytics to measure enquiries.{' '}
          <Link href="/privacy">Privacy Policy</Link>
        </p>
      </div>
      <div className="cookie-banner__actions">
        <button type="button" className="cookie-btn cookie-btn--ghost" onClick={() => choose('essential')}>
          Essential
        </button>
        <button type="button" className="cookie-btn cookie-btn--accept" onClick={() => choose('accepted')}>
          Accept
        </button>
      </div>
    </div>
  );
}
