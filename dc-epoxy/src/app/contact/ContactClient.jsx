'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Mail, Phone, Instagram, CheckCircle, MessageCircle } from 'lucide-react';
import Layout from '../../components/Layout.jsx';
import { createEventId, getMetaContext, trackMetaEvent } from '../../lib/metaTracking.js';

const SERVICE_OPTIONS = [
  'Garage Epoxy',
  'Metallic Epoxy',
  'Flake Flooring',
  'Commercial',
  'Industrial',
  'Healthcare',
  'Other',
];

function ServiceQuerySync({ onSelect }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const requested = searchParams?.get('service');
    if (requested && SERVICE_OPTIONS.includes(requested)) {
      onSelect(requested);
    }
  }, [searchParams, onSelect]);
  return null;
}

export default function ContactClient({ settings = {} }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    area: '',
    service_type: 'Garage Epoxy',
    message: '',
    consent: false,
    website: '', // honeypot (kept hidden from humans)
  });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const handlePresetService = React.useCallback((service) => {
    setFormData((prev) => (prev.service_type === service ? prev : { ...prev, service_type: service }));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setErrorMsg('Please fill in your name, email, and phone/WhatsApp number.');
      setStatus('error');
      return;
    }
    if (!formData.consent) {
      setErrorMsg('Please tick the consent box so our team can respond to your enquiry.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    const eventId = createEventId('lead');
    const metaContext = getMetaContext();

    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          meta: { eventId, ...metaContext },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit enquiry right now.');
      }

      setStatus('success');

      // Client-side deduplicated Lead event (matches server CAPI eventId inside /api/enquiry).
      // Explicit form consent was already granted by the required checkbox above.
      const nameParts = formData.name.trim().split(/\s+/);
      await trackMetaEvent({
        eventName: 'Lead',
        eventId,
        customData: {
          content_name: formData.service_type,
          content_category: 'Epoxy Flooring',
          currency: 'AED',
        },
        userData: {
          email: formData.email,
          phone: formData.phone,
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          city: formData.location,
          country: 'ae',
        },
        sendServerCapi: false,
        requireConsent: false,
      });

      setFormData({
        name: '',
        email: '',
        phone: '',
        location: '',
        area: '',
        service_type: 'Garage Epoxy',
        message: '',
        consent: false,
        website: '',
      });
    } catch (err) {
      setErrorMsg(
        err?.message ||
          'There was a problem sending your enquiry. Please call or WhatsApp us directly on +971 55 304 4852.'
      );
      setStatus('error');
    }
  };

  return (
    <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
      <Suspense fallback={null}>
        <ServiceQuerySync onSelect={handlePresetService} />
      </Suspense>
      <div className="contact-page">
        <div className="container contact-layout">
          <div className="contact-info-col">
            <span className="eyebrow eyebrow--light-copper" style={{ marginBottom: '1rem' }}>
              Free Site Survey · UAE
            </span>
            <h1 className="contact-intro">Let&apos;s discuss your floor.</h1>
            <p className="contact-desc">
              Ready for a precision epoxy installation? Share your project details and our technical team will respond promptly to arrange a free site inspection and quotation.
            </p>

            <div className="contact-links">
              <a
                href="tel:+971553044852"
                onClick={() =>
                  trackMetaEvent({
                    eventName: 'Contact',
                    customData: { content_name: 'Contact Page Phone', method: 'Phone' },
                  })
                }
              >
                <Phone size={20} className="contact-icon" aria-hidden="true" />
                <span>+971 55 304 4852</span>
              </a>
              <a
                href="https://wa.me/971553044852?text=Hi%20DC-EPOXY!%20I%20would%20like%20to%20get%20a%20quote%20for%20my%20floor."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackMetaEvent({
                    eventName: 'Contact',
                    customData: { content_name: 'Contact Page WhatsApp', method: 'WhatsApp' },
                  })
                }
              >
                <MessageCircle size={20} className="contact-icon" aria-hidden="true" />
                <span>WhatsApp Direct Quote</span>
              </a>
              <a
                href={`mailto:${settings.contact_email || 'info@dc-epoxy.com'}`}
                onClick={() =>
                  trackMetaEvent({
                    eventName: 'Contact',
                    customData: { content_name: 'Contact Page Email', method: 'Email' },
                  })
                }
              >
                <Mail size={20} className="contact-icon" aria-hidden="true" />
                <span>{settings.contact_email || 'info@dc-epoxy.com'}</span>
              </a>
              <a
                href={settings.instagram_url || 'https://www.instagram.com/dc_epoxy_/'}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram size={20} className="contact-icon" aria-hidden="true" />
                <span>@dc_epoxy_</span>
              </a>
            </div>
          </div>

          <div className="form-wrap">
            {status === 'success' ? (
              <div className="form-success" role="status" aria-live="polite">
                <CheckCircle size={60} className="form-success__icon" aria-hidden="true" />
                <h2>Enquiry Received</h2>
                <p>
                  Thank you for reaching out. A member of our team will contact you shortly. Need an urgent quote?{' '}
                  <a
                    href="https://wa.me/971553044852"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--copper-dark)', fontWeight: 700, textDecoration: 'underline' }}
                  >
                    Message us on WhatsApp
                  </a>
                  .
                </p>
              </div>
            ) : (
              <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
                <div className="form-heading">
                  <div className="eyebrow eyebrow--copper">We respond within 24 hours</div>
                  <h2>Request a Quote</h2>
                </div>

                {/* Honeypot anti-spam field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Leave blank</label>
                  <input
                    id="contact-website"
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="contact-name">Full Name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="e.g. Tariq Al-Mansoori"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="contact-email">Email Address *</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@company.ae"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="contact-phone">Phone / WhatsApp *</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+971 5X XXX XXXX"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="contact-location">Project Location</label>
                    <input
                      id="contact-location"
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g. Dubai Hills, Al Quoz, Abu Dhabi"
                    />
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="contact-area">Approx. Area (sqm / sqft)</label>
                    <input
                      id="contact-area"
                      type="text"
                      name="area"
                      value={formData.area}
                      onChange={handleChange}
                      placeholder="e.g. 120 sqm"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="contact-service">Service Type</label>
                    <select
                      id="contact-service"
                      name="service_type"
                      value={formData.service_type}
                      onChange={handleChange}
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="contact-message">Project Details</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Tell us about your floor condition, desired finish, and preferred timeline."
                  />
                </div>

                <div className="consent-row">
                  <input
                    id="contact-consent"
                    type="checkbox"
                    name="consent"
                    checked={formData.consent}
                    onChange={handleChange}
                    required
                  />
                  <label htmlFor="contact-consent">
                    I agree to DC-EPOXY storing my enquiry details and sharing hashed contact signals solely to respond and measure advertising performance, in line with our{' '}
                    <Link href="/privacy" style={{ color: 'var(--copper-dark)', textDecoration: 'underline' }}>Privacy Policy</Link>.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="button button--copper"
                  style={{ width: '100%' }}
                >
                  {status === 'loading' ? 'Sending...' : 'Send Enquiry'}
                </button>

                {status === 'error' && (
                  <p className="form-error" role="alert">
                    {errorMsg}{' '}
                    <a href="https://wa.me/971553044852" target="_blank" rel="noopener noreferrer">
                      WhatsApp +971 55 304 4852
                    </a>
                    .
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
