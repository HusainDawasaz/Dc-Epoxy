import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Layers, MapPin } from 'lucide-react';
import Layout from '../../components/Layout.jsx';

export const metadata = {
  title: 'About DC-EPOXY Dubai & UAE',
  description:
    'Meet DC-EPOXY — UAE specialists delivering diamond-ground surface preparation and architectural epoxy resin systems for villas, showrooms, and industrial sites.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About DC-EPOXY | Epoxy Flooring UAE',
    description:
      'Elevating epoxy and resin flooring standards across Dubai, Abu Dhabi, Sharjah, Ajman, and the Northern Emirates.',
    url: 'https://www.dc-epoxy.com/about',
    images: ['/images/og-image.jpg'],
  },
};

export default function AboutPage() {
  return (
    <Layout darkHeader={false}>
      <div className="about-page">
        <section className="inner-hero inner-hero--copper-dark">
          <div className="container">
            <span className="eyebrow" style={{ color: 'rgba(255,255,255,0.9)' }}>About Us</span>
            <h1>We are DC-EPOXY</h1>
            <p>Precision epoxy and resin flooring specialists serving Dubai and all seven Emirates.</p>
          </div>
        </section>

        <section className="about-detail">
          <div className="container">
            <div className="about-layout">
              <blockquote className="about-quote">
                &ldquo;We believe a floor is more than just a surface. It is the foundation of your space, built to perform and designed to impress.&rdquo;
              </blockquote>
              <div className="about-copy">
                <p>
                  DC-EPOXY was founded with a singular focus: to elevate the standard of resin and epoxy flooring in the UAE.
                </p>
                <p>
                  Operating across Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah, and Umm Al Quwain, our team brings technical discipline and architectural precision to every villa garage, luxury showroom, and industrial warehouse.
                </p>
                <p>
                  We source commercial-grade resins and follow strict diamond grinding and moisture testing protocols before a single primer coat goes down — ensuring every installation performs for years under heat, UV exposure, and heavy vehicle traffic.
                </p>
                <Link href="/contact" className="button button--copper">
                  Work With Us <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="about-visual img-shimmer">
              <img
                src="/images/projects/project2.jpg"
                alt="DC-EPOXY luxury automotive showroom metallic epoxy installation in Dubai"
                loading="lazy"
                width={1152}
                height={864}
              />
            </div>

            <div className="about-pillars">
              <div className="about-pillar">
                <ShieldCheck size={22} className="about-pillar__icon" aria-hidden="true" />
                <h2>Preparation First</h2>
                <p>Industrial diamond grinding, crack chasing, and substrate moisture checks precede every coat we install.</p>
              </div>
              <div className="about-pillar">
                <Layers size={22} className="about-pillar__icon" aria-hidden="true" />
                <h2>Commercial-Grade Systems</h2>
                <p>High-solids epoxy and UV-stable polyurethane formulations specified for UAE heat, tires, and chemicals.</p>
              </div>
              <div className="about-pillar">
                <MapPin size={22} className="about-pillar__icon" aria-hidden="true" />
                <h2>All 7 Emirates</h2>
                <p>Mobile installation crews based in Dubai covering Abu Dhabi, Sharjah, Ajman, RAK, Fujairah, and UAQ.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
