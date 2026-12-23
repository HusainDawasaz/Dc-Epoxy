'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Layout from '../../components/Layout.jsx';

const DEFAULT_SPECS = [
  ['Area mapping', 'Slab condition check', 'Moisture reading'],
  ['CSP 2–3 profile', 'HEPA dust extraction', 'Crack & joint repair'],
  ['Epoxy primer', 'Pigmented build coat', 'UV-stable topcoat'],
  ['~24h foot traffic', '5–7 day full cure', 'Care guide handover'],
];

const SHOWCASE_IMAGES = [
  { src: '/images/before-after/warehouse-before.jpg', label: '01 · Raw Substrate Assessment' },
  { src: '/images/services/garage.jpg', label: '02 · Precision Multi-Coat Finish' },
  { src: '/images/before-after/warehouse-after.jpg', label: '03 · Cured & Striped Handover' },
];

export default function ProcessClient({ steps = [], settings = {} }) {
  return (
    <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
      <div className="process-page">
        <section className="inner-hero">
          <div className="container">
            <span className="eyebrow eyebrow--light-copper">How We Work</span>
            <h1>Our Process</h1>
            <p>
              Every DC-EPOXY installation follows a disciplined four-stage preparation and curing protocol engineered for long-term adhesion in UAE heat and traffic conditions.
            </p>
          </div>
        </section>

        <section className="process-timeline">
          <div className="container process-timeline__inner">
            {steps.map((step, index) => {
              const specs = Array.isArray(step.specs) && step.specs.length > 0
                ? step.specs
                : DEFAULT_SPECS[index] || [];
              return (
                <div key={step.id || index} className="timeline-step">
                  <div className="timeline-number">{String(step.step_number || index + 1).padStart(2, '0')}</div>
                  <div>
                    <h2>{step.title}</h2>
                    <p>{step.description}</p>
                    {specs.length > 0 && (
                      <ul className="timeline-specs">
                        {specs.map((spec) => (
                          <li key={spec}>
                            <CheckCircle2 size={14} aria-hidden="true" />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="process-showcase">
          <div className="container">
            <div className="process-showcase__grid">
              {SHOWCASE_IMAGES.map((img) => (
                <figure key={img.src} className="process-showcase__card img-shimmer">
                  <img src={img.src} alt={img.label} loading="lazy" width={1152} height={864} />
                  <figcaption>{img.label}</figcaption>
                </figure>
              ))}
            </div>
            <div className="cin-center-action" style={{ marginTop: '3rem' }}>
              <Link href="/contact" className="button button--copper">
                Schedule Your Site Survey <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
