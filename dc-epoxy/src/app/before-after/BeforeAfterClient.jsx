'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
import Layout from '../../components/Layout.jsx';
import BeforeAfterSlider from '../../components/BeforeAfterSlider.jsx';

const SERVICE_QUERY_MAP = {
  'Garage Epoxy': 'Garage Epoxy',
  'Metallic Epoxy': 'Metallic Epoxy',
  'Flake Flooring': 'Flake Flooring',
  'Commercial Coating': 'Commercial',
  'Industrial Flooring': 'Industrial',
  'Healthcare Flooring': 'Healthcare',
};

export default function BeforeAfterClient({ items = [], settings = {} }) {
  const [active, setActive] = useState(0);
  const current = items[active] || items[0];

  if (!current) {
    return (
      <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
        <section className="ba-hero">
          <div className="container">
            <h1>Before &amp; After</h1>
            <p>Transformations are being updated. Contact us on WhatsApp for recent site photos.</p>
            <Link href="/contact" className="cin-btn cin-btn--copper" style={{ marginTop: '2rem' }}>
              Book a Free Site Survey <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const targetService = SERVICE_QUERY_MAP[current.service] || 'Other';

  return (
    <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
      <section className="ba-hero">
        <div className="container">
          <span className="cin-hero__eyebrow" style={{ justifyContent: 'center' }}>
            Real Concrete Transformations
          </span>
          <h1 className="ba-hero__title">
            Before &amp;<br /><em>After</em>
          </h1>
          <p className="ba-hero__sub">
            Drag the handle — or use Left/Right arrow keys — to reveal the transformation from raw concrete slab to seamless epoxy finish.
          </p>
        </div>
      </section>

      <div className="ba-tabs-bar" role="tablist" aria-label="Choose transformation project">
        <div className="container ba-tabs-scroll">
          {items.map((c, i) => (
            <button
              key={c.id || i}
              type="button"
              role="tab"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={`ba-tab ${active === i ? 'ba-tab--active' : ''}`}
            >
              {String(i + 1).padStart(2, '0')} — {c.title}
            </button>
          ))}
        </div>
      </div>

      <section className="ba-stage">
        <div className="container">
          <BeforeAfterSlider
            beforeImage={current.before_image_url}
            afterImage={current.after_image_url}
            beforeLabel="Before"
            afterLabel="After"
            altTitle={current.title || 'Epoxy flooring transformation'}
          />

          <div className="ba-meta">
            <div>
              <div className="ba-meta__service">{current.service || 'Epoxy Flooring'}</div>
              <h2 className="ba-meta__title">{current.title}</h2>
              {current.location && (
                <p className="ba-meta__loc">
                  <MapPin size={14} aria-hidden="true" /> {current.location}
                </p>
              )}
              <div className="ba-meta__diff">
                <span><strong>Before:</strong> {current.before_detail || 'Raw concrete substrate'}</span>
                <span aria-hidden="true">·</span>
                <span><strong>After:</strong> {current.after_detail || current.service || 'Finished epoxy coating'}</span>
              </div>
            </div>
            <Link
              href={`/contact?service=${encodeURIComponent(targetService)}`}
              className="cin-btn cin-btn--copper"
            >
              Get Similar Finish <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="ba-thumbs-section">
        <div className="container">
          <div className="ba-thumbs">
            {items.map((c, i) => (
              <button
                key={c.id || i}
                type="button"
                onClick={() => setActive(i)}
                className={`ba-thumb ${active === i ? 'ba-thumb--active' : ''}`}
                aria-label={`View ${c.title}`}
              >
                <img
                  src={c.after_image_url || '/images/before-after/garage-after.jpg'}
                  alt={c.title || 'Transformation thumbnail'}
                  loading="eager"
                  width={400}
                  height={220}
                />
                <span className="ba-thumb__overlay">
                  <span className="ba-thumb__service">{c.service || 'Epoxy'}</span>
                  <span className="ba-thumb__title">{c.title}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="cin-cta">
        <div className="cin-cta__glow" aria-hidden="true" />
        <div className="cin-cta__label">Want This For Your Space?</div>
        <h2 className="cin-cta__title">
          Get a Free<br />
          <span className="cin-cta__underline">Site Survey</span>
        </h2>
        <div className="cin-cta__buttons" style={{ marginTop: '2.5rem' }}>
          <Link href="/contact" className="cin-btn cin-btn--copper cin-btn--lg">
            Book Now <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
