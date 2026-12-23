'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
import Layout from '../../components/Layout.jsx';

const SERVICE_QUERY_MAP = {
  'Garage Epoxy': 'Garage Epoxy',
  'Metallic Epoxy': 'Metallic Epoxy',
  'Flake Flooring': 'Flake Flooring',
  'Commercial Coating': 'Commercial',
  'Industrial Flooring': 'Industrial',
  'Healthcare Flooring': 'Healthcare',
};

export default function ProjectsClient({ projects = [], settings = {} }) {
  const [filter, setFilter] = useState('All');

  const categories = useMemo(() => {
    const seen = new Set();
    projects.forEach((p) => {
      if (p.service_type) seen.add(p.service_type);
    });
    return ['All', ...Array.from(seen)];
  }, [projects]);

  const filtered = filter === 'All'
    ? projects
    : projects.filter((p) => p.service_type === filter);

  return (
    <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
      <div className="inner-page">
        <section className="inner-hero">
          <div className="container">
            <span className="eyebrow eyebrow--light-copper">Portfolio</span>
            <h1>Our Projects</h1>
            <p>
              Explore completed epoxy and resin flooring installations across Dubai, Abu Dhabi, Sharjah, and the wider Emirates.
            </p>
          </div>
        </section>

        <section className="projects-gallery">
          <div className="container">
            {categories.length > 2 && (
              <div className="proj-filters" role="tablist" aria-label="Filter projects by system">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={filter === cat}
                    onClick={() => setFilter(cat)}
                    className={`proj-filter-btn ${filter === cat ? 'proj-filter-btn--active' : ''}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="gallery-grid">
              {filtered.map((project, index) => {
                const q = SERVICE_QUERY_MAP[project.service_type] || 'Other';
                return (
                  <article key={project.id || index} className="gallery-card">
                    <div className="gallery-card__media img-shimmer">
                      <img
                        src={project.image_url}
                        alt={`${project.title} — ${project.location || 'UAE'}`}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        width={1152}
                        height={864}
                      />
                    </div>
                    <div className="gallery-meta">
                      <div className="gallery-meta__type">{project.service_type || 'Epoxy Flooring'}</div>
                      <h2>{project.title}</h2>
                      {project.location && (
                        <div className="gallery-meta__loc">
                          <MapPin size={14} aria-hidden="true" />
                          <span>{project.location}</span>
                        </div>
                      )}
                      <p>{project.description}</p>
                      <Link
                        href={`/contact?service=${encodeURIComponent(q)}`}
                        className="gallery-card__cta"
                      >
                        Request similar finish <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="cin-center-action" style={{ marginTop: '3.5rem' }}>
              <Link href="/contact" className="button button--copper">
                Start Your Project <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
