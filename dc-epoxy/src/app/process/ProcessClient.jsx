'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Layout from '../../components/Layout.jsx';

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
            {steps.map((step, index) => (
              <div key={step.id || index} className="timeline-step">
                <div className="timeline-number">{String(step.step_number || index + 1).padStart(2, '0')}</div>
                <div>
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}

            <div className="cin-center-action" style={{ marginTop: '3.5rem' }}>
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
