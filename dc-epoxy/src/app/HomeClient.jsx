'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import { sanitizeMediaUrl } from '../lib/sanitize.js';

const SERVICE_QUERY_MAP = {
  'Garage Epoxy': 'Garage Epoxy',
  'Metallic Epoxy': 'Metallic Epoxy',
  'Flake Flooring': 'Flake Flooring',
  'Commercial Coating': 'Commercial',
  'Industrial Flooring': 'Industrial',
  'Healthcare Flooring': 'Healthcare',
};

const UAE_AREAS = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
  'GCC Enquiries',
];

const TICKER_ITEMS = [
  'Garage Epoxy',
  'Metallic Epoxy',
  'Flake Flooring',
  'Commercial Coating',
  'Industrial Flooring',
  'Healthcare Resin',
  'Free Site Survey · UAE',
];

export default function HomeClient({ content }) {
  const settings = content?.settings || {};
  const services = content?.services || [];
  const projects = (content?.projects || []).slice(0, 3);
  const testimonials = content?.testimonials || [];
  const processSteps = content?.processSteps || [];
  const beforeAfter = content?.beforeAfter || [];

  const initialHero = sanitizeMediaUrl(settings.hero_image_url, '/images/dc-epoxy-hero.jpg');
  const [heroImg, setHeroImg] = useState(initialHero);
  const heroVideoUrl = sanitizeMediaUrl(settings.hero_video_url, '');

  const showBeforeAfter = settings.show_before_after !== false && beforeAfter.length > 0;
  const showTestimonials = settings.show_testimonials !== false && testimonials.length > 0;
  const showProcess = settings.show_process !== false && processSteps.length > 0;

  return (
    <Layout darkHeader={false} email={settings.contact_email} instagram={settings.instagram_url}>
      {/* HERO */}
      <section className="cin-hero">
        {heroVideoUrl ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/dc-epoxy-hero.jpg"
            className="cin-hero__media"
            src={heroVideoUrl}
          />
        ) : (
          <img
            src={heroImg}
            alt="Luxury obsidian and burnished copper metallic epoxy showroom floor in Dubai"
            className="cin-hero__media"
            loading="eager"
            fetchPriority="high"
            width={1344}
            height={756}
            onError={() => {
              if (heroImg !== '/images/dc-epoxy-hero.jpg') {
                setHeroImg('/images/dc-epoxy-hero.jpg');
              }
            }}
          />
        )}

        <div className="cin-hero__overlay" aria-hidden="true" />
        <div className="cin-hero__overlay-bottom" aria-hidden="true" />

        <div className="cin-hero__badge" aria-label="Serving Dubai and UAE">
          <span className="cin-hero__badge-dot" aria-hidden="true" />
          Dubai · UAE
        </div>

        <div className="cin-hero__content">
          <div className="cin-hero__eyebrow">DC-EPOXY · Precision Flooring Systems</div>
          <h1 className="cin-hero__title">
            <span className="cin-hero__line"><span>Transform</span></span>
            <span className="cin-hero__line"><span>Your <em>Floor.</em></span></span>
            <span className="cin-hero__line"><span>Elevate.</span></span>
          </h1>
          <p className="cin-hero__desc">
            {settings.hero_description ||
              'Precision-applied epoxy and resin floor systems for garages, showrooms, villas and industrial spaces across Dubai & the UAE.'}
          </p>
          <div className="cin-hero__ctas">
            <Link href="/contact" className="cin-btn cin-btn--copper">
              Get a Free Quote <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link href="/before-after" className="cin-btn cin-btn--video">
              <span className="cin-play-circle" aria-hidden="true">
                <Play size={10} fill="currentColor" />
              </span>
              View Transformations
            </Link>
          </div>
        </div>

        <div className="cin-hero__stats" aria-label="Service highlights">
          <div className="cin-stat">
            <div className="cin-stat__num">200+</div>
            <div className="cin-stat__label">UAE Projects</div>
          </div>
          <div className="cin-stat">
            <div className="cin-stat__num">7</div>
            <div className="cin-stat__label">Emirates Covered</div>
          </div>
          <div className="cin-stat">
            <div className="cin-stat__num">Free</div>
            <div className="cin-stat__label">Site Survey</div>
          </div>
        </div>

        <div className="cin-hero__scroll" aria-hidden="true">
          <div className="cin-scroll-line" />
          <span>Scroll</span>
        </div>
      </section>

      {/* TICKER */}
      <div className="cin-ticker" aria-hidden="true">
        <div className="cin-ticker__inner">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="cin-ticker__item">
              {item}
              <span className="cin-ticker__dot" />
            </span>
          ))}
        </div>
      </div>

      {/* SERVICES */}
      <section className="cin-section cin-section--dark">
        <div className="cin-section__header">
          <div>
            <span className="cin-section-num">01 / SERVICES</span>
            <h2 className="cin-big-heading">What We <em>Do</em></h2>
          </div>
          <Link href="/services" className="cin-btn cin-btn--copper cin-btn--sm">
            All Services <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="cin-service-rows">
          {services.map((service, index) => {
            const q = SERVICE_QUERY_MAP[service.title] || service.title;
            return (
              <Link
                href={`/contact?service=${encodeURIComponent(q)}`}
                key={service.id || index}
                className="cin-service-row"
              >
                <span className="cin-sr-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="cin-sr-title">{service.title}</span>
                <span className="cin-sr-tag">
                  {service.tag || service.description?.split(',')[0]}
                </span>
                <span className="cin-sr-arrow" aria-hidden="true">→</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PROJECTS MOSAIC */}
      <section className="cin-section cin-section--paper">
        <span className="cin-section-num cin-section-num--dark">02 / RECENT WORK</span>
        <h2 className="cin-big-heading cin-big-heading--dark">Projects That <em>Speak</em></h2>
        <div className="cin-projects-grid">
          {projects.map((project, i) => (
            <Link
              href="/projects"
              key={project.id || i}
              className={`cin-project-tile ${i === 0 ? 'cin-project-tile--tall' : ''}`}
            >
              <img
                src={project.image_url}
                alt={`${project.title} in ${project.location || 'UAE'}`}
                loading="lazy"
                width={1152}
                height={864}
                className="cin-project-img"
              />
              <div className="cin-project-overlay">
                <span className="cin-project-label">{project.service_type || 'DC-EPOXY'}</span>
                <h3>{project.title}</h3>
                <span>{project.location}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="cin-center-action">
          <Link href="/projects" className="cin-btn cin-btn--outline-dark">
            View All Projects <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* BEFORE & AFTER */}
      {showBeforeAfter && (
        <section className="cin-section cin-section--charcoal">
          <div className="cin-container">
            <div className="cin-section__header">
              <div>
                <span className="cin-section-num">03 / TRANSFORMATIONS</span>
                <h2 className="cin-big-heading">See the <em>Finish</em></h2>
              </div>
              <Link href="/before-after" className="cin-btn cin-btn--video cin-btn--sm">
                Full Gallery <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="cin-ba-grid">
              {beforeAfter.slice(0, 3).map((item, i) => (
                <div key={item.id || i} className="cin-ba-card">
                  <BeforeAfterSlider
                    beforeImage={item.before_image_url}
                    afterImage={item.after_image_url}
                    beforeLabel={item.before_label || 'Before'}
                    afterLabel={item.after_label || 'After'}
                    altTitle={item.title || 'Epoxy flooring transformation'}
                    height="320px"
                  />
                  {item.title && <h3 className="cin-ba-card__title">{item.title}</h3>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIAL */}
      {showTestimonials && (
        <section className="cin-quote-section">
          <div className="cin-quote-mark" aria-hidden="true">&ldquo;</div>
          <blockquote className="cin-big-quote">
            {testimonials[0]?.quote}
          </blockquote>
          <div className="cin-quote-meta">
            <div className="cin-quote-line" aria-hidden="true" />
            <div>
              <div className="cin-quote-name">{testimonials[0]?.author_name}</div>
              <div className="cin-quote-loc">{testimonials[0]?.author_location}</div>
            </div>
          </div>
        </section>
      )}

      {/* PROCESS */}
      {showProcess && (
        <section className="cin-section cin-section--dark">
          <span className="cin-section-num">04 / PROCESS</span>
          <h2 className="cin-big-heading">From Enquiry<br />to <em>Perfect Floor</em></h2>
          <div className="cin-process-grid">
            {processSteps.map((step, i) => (
              <div key={step.id || i} className="cin-process-cell">
                <div className="cin-pc-num">
                  {String(step.step_number || i + 1).padStart(2, '0')} ── {step.phase || `STEP ${i + 1}`}
                </div>
                <h3 className="cin-pc-title">{step.title}</h3>
                <p className="cin-pc-desc">{step.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SERVICE AREAS */}
      <section className="cin-section cin-section--paper">
        <span className="cin-section-num cin-section-num--dark">05 / WHERE WE WORK</span>
        <h2 className="cin-big-heading cin-big-heading--dark">We Cover <em>All UAE</em></h2>
        <div className="cin-areas">
          {UAE_AREAS.map((city, i) => (
            <div key={city} className="cin-area-item">
              <span className="cin-area-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="cin-area-name">{city}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cin-cta">
        <div className="cin-cta__glow" aria-hidden="true" />
        <div className="cin-cta__label">Start Your Project Today</div>
        <h2 className="cin-cta__title">
          Ready to<br />
          <span className="cin-cta__underline">Elevate?</span>
        </h2>
        <p className="cin-cta__sub">
          Free site survey across Dubai, Abu Dhabi, Sharjah, Ajman &amp; all Emirates.
        </p>
        <div className="cin-cta__buttons">
          <Link href="/contact" className="cin-btn cin-btn--copper cin-btn--lg">
            Book Free Survey <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <a
            href="https://wa.me/971553044852?text=Hi%20DC-EPOXY!%20I%20would%20like%20to%20book%20a%20free%20site%20survey."
            target="_blank"
            rel="noopener noreferrer"
            className="cin-btn cin-btn--ghost-white cin-btn--lg"
          >
            WhatsApp Us
          </a>
        </div>
      </section>
    </Layout>
  );
}
