'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
import Layout from '../../components/Layout.jsx';

export default function ProjectsClient({ projects = [], settings = {} }) {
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
            <div className="gallery-grid">
              {projects.map((project, index) => (
                <article key={project.id || index} className="gallery-card">
                  <div className="gallery-card__media">
                    <img
                      src={project.image_url}
                      alt={`${project.title} — ${project.location || 'UAE'}`}
                      loading="lazy"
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
                  </div>
                </article>
              ))}
            </div>

            <div className="cin-center-action" style={{ marginTop: '4rem' }}>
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
