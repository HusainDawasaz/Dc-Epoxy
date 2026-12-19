'use client';

import React, { useEffect } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import CookieConsent from './CookieConsent.jsx';
import { MessageCircle } from 'lucide-react';
import { useContent } from '../hooks/useContent.js';
import { trackMetaEvent } from '../lib/metaTracking.js';
import { sanitizeHexColor } from '../lib/sanitize.js';

export default function Layout({ children, email, instagram, darkHeader = false }) {
  const { settings } = useContent();

  // Strictly validate dynamic colors before writing CSS custom properties (prevents CSS injection)
  useEffect(() => {
    const root = document.documentElement;
    if (settings?.primary_color) {
      root.style.setProperty('--copper-custom', sanitizeHexColor(settings.primary_color, '#93561f'));
    }
    if (settings?.bg_color) {
      root.style.setProperty('--paper', sanitizeHexColor(settings.bg_color, '#f7f5f1'));
    }
    if (settings?.text_color) {
      root.style.setProperty('--ink', sanitizeHexColor(settings.text_color, '#171716'));
    }
  }, [settings?.primary_color, settings?.bg_color, settings?.text_color]);

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header darkHeader={darkHeader} />

      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>

      <Footer
        email={email || settings?.contact_email}
        instagram={instagram || settings?.instagram_url}
      />

      <a
        href="https://wa.me/971553044852?text=Hi%20DC-EPOXY!%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20floor."
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-fab"
        onClick={() =>
          trackMetaEvent({
            eventName: 'Contact',
            customData: { content_name: 'WhatsApp Floating CTA', content_category: 'WhatsApp', method: 'WhatsApp' },
          })
        }
        aria-label="Chat with DC-EPOXY on WhatsApp"
      >
        <MessageCircle size={28} aria-hidden="true" />
      </a>

      <CookieConsent />
    </div>
  );
}
