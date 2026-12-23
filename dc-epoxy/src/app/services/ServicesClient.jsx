'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Layout from '../../components/Layout.jsx';

const SERVICE_QUERY_MAP = {
  'Garage Epoxy': 'Garage Epoxy',
  'Metallic Epoxy': 'Metallic Epoxy',
  'Flake Flooring': 'Flake Flooring',
  'Commercial Coating': 'Commercial',
  'Industrial Flooring': 'Industrial',
  'Healthcare Flooring': 'Healthcare',
};

export default function ServicesClient({ services = [], settings = {} }) {
  return (
    <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
      <div className="inner-page">
        <section className="inner-hero">
          <div className="container">
            <span className="eyebrow eyebrow--light-copper">Flooring Systems</span>
            <h1>Epoxy Flooring Systems</h1>
            <p>
              Engineered resin and epoxy systems tailored for UAE climate, traffic loads, and architectural aesthetics — from villa garages to logistics hubs.
            </p>
          </div>
        </section>

        <section className="service-directory">
          <div className="container">
            {services.map((service, index) => {
              const targetService = SERVICE_QUERY_MAP[service.title] || 'Other';
              return (
                <Link
                  href={`/contact?service=${encodeURIComponent(targetService)}`}
                  key={service.id || index}
                  className="directory-row directory-row--link"
                >
                  <div className="directory-number">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="directory-img-wrap img-shimmer">
                    <img
                      src={service.image_url}
                      alt={`${service.title} installation by DC-EPOXY UAE`}
                      loading={index < 2 ? 'eager' : 'lazy'}
                      width={1152}
                      height={864}
                    />
                  </div>
                  <div className="directory-body">
                    <h2>{service.title}</h2>
                    <p>{service.description}</p>
                    <span className="directory-cta">
                      Request quote <ArrowRight size={13} aria-hidden="true" />
                    </span>
                  </div>
                  <ArrowRight size={26} className="directory-arrow" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </Layout>
  );
}
