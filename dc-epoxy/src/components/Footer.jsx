'use client';

import React from 'react';
import Link from 'next/link';
import { Instagram, Mail, Phone, MessageCircle } from 'lucide-react';
import { sanitizeExternalUrl, sanitizeMailto } from '../lib/sanitize.js';
import { openCookiePreferences } from './CookieConsent.jsx';

export default function Footer({
  email = 'info@dc-epoxy.com',
  instagram = 'https://www.instagram.com/dc_epoxy_/',
}) {
  const safeEmail = email && email.includes('@') ? email.trim() : 'info@dc-epoxy.com';
  const safeMailto = sanitizeMailto(safeEmail, 'mailto:info@dc-epoxy.com');
  const safeInsta = sanitizeExternalUrl(instagram, 'https://www.instagram.com/dc_epoxy_/');

  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup brand-lockup--light" aria-label="DC-EPOXY home">
            <span className="brand-mark" aria-hidden="true">DC</span>
            <span className="brand-name">DC<span aria-hidden="true">-</span>EPOXY</span>
          </Link>
          <p>
            Precision epoxy flooring and resin systems for residential garages, luxury villas, commercial showrooms, and industrial warehouses across the UAE.
          </p>
          <div className="footer-socials">
            <a href={safeInsta} target="_blank" rel="noopener noreferrer" aria-label="DC-EPOXY on Instagram">
              <Instagram size={17} aria-hidden="true" />
            </a>
            <a href={safeMailto} aria-label={`Email ${safeEmail}`}>
              <Mail size={17} aria-hidden="true" />
            </a>
            <a href="tel:+971553044852" aria-label="Call +971 55 304 4852">
              <Phone size={17} aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/971553044852?text=Hi%20DC-EPOXY!%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20floor."
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp DC-EPOXY"
            >
              <MessageCircle size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <span className="eyebrow">Explore</span>
          <Link href="/services">Services</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/before-after">Before &amp; After</Link>
          <Link href="/process">Our process</Link>
          <Link href="/about">About us</Link>
          <Link href="/contact">Get a quote</Link>
        </div>

        <div className="footer-col">
          <span className="eyebrow">Contact</span>
          <a href="tel:+971553044852">+971 55 304 4852</a>
          <a
            href="https://wa.me/971553044852?text=Hi%20DC-EPOXY!%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20floor."
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp Quote
          </a>
          <a href={safeMailto}>{safeEmail}</a>
          <a href={safeInsta} target="_blank" rel="noopener noreferrer">@dc_epoxy_</a>
          <span className="footer-loc">All 7 Emirates · UAE</span>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 DC-EPOXY. All rights reserved.</span>
        <span className="footer-legal">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms &amp; Conditions</Link>
          <button
            type="button"
            className="footer-cookie-btn"
            onClick={openCookiePreferences}
          >
            Cookie Settings
          </button>
        </span>
      </div>
    </footer>
  );
}
