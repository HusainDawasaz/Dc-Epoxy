import React from 'react';
import Layout from '../../components/Layout.jsx';

export const metadata = {
  title: 'Terms & Conditions',
  description:
    'Terms governing DC-EPOXY quotations, site preparation, warranties, liability, and UAE governing law.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <Layout darkHeader={true}>
      <div className="legal-page">
        <section className="legal-hero">
          <div className="container legal-container">
            <h1>Terms &amp; Conditions</h1>
            <p style={{ color: 'var(--muted)', marginTop: '0.75rem' }}>
              Last updated: December 19, 2026
            </p>
          </div>
        </section>

        <section className="legal-copy container legal-container">
          <p>
            Please read these terms and conditions carefully before using{' '}
            <a href="https://www.dc-epoxy.com" style={{ color: 'var(--copper-dark)', textDecoration: 'underline' }}>
              www.dc-epoxy.com
            </a>{' '}
            or engaging <strong>DC-EPOXY Flooring Solutions</strong> (&ldquo;DC-EPOXY&rdquo;) for resin or epoxy flooring services in the United Arab Emirates.
          </p>

          <h2>1. Quotations &amp; Scope of Services</h2>
          <p>
            Online estimates and initial consultations are indicative only. Final pricing and system specifications are confirmed in writing following a physical site inspection covering concrete condition, square footage, moisture content, and access requirements.
          </p>

          <h2>2. Site Preparation &amp; Access</h2>
          <p>
            Unless agreed in writing, clients are responsible for clearing furniture, vehicles, equipment, and obstacles prior to our crew&apos;s arrival and providing safe electrical power and ventilation access where required.
          </p>

          <h2>3. Payment Terms &amp; Scheduling</h2>
          <p>
            Installation schedules, deposits, milestone payments, and curing downtime (when foot/vehicle traffic must remain off the floor) are specified on each written quotation or work order.
          </p>

          <h2>4. Workmanship &amp; Warranties</h2>
          <p>
            DC-EPOXY warrants installations against delamination caused by application defect under normal intended use, per the duration stated on your written handover document. Warranties exclude damage resulting from structural slab movement, rising damp/hydrostatic moisture beyond tested conditions, extreme impact, unauthorized chemical exposure, or improper cleaning.
          </p>

          <h2>5. Website Imagery &amp; Portfolio Previews</h2>
          <p>
            Colors, gloss levels, and marble/metallic veining vary naturally by lighting, pigment mix, and hand-application technique. Physical sample boards should be reviewed before confirming custom colorways. Interactive Before &amp; After previews may include representative finish visualisations alongside completed project photography.
          </p>

          <h2>6. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by UAE law, DC-EPOXY&apos;s total liability arising from any service engagement is limited to the value of the affected installation contract, excluding indirect or consequential losses.
          </p>

          <h2>7. Governing Law &amp; Contact</h2>
          <p>
            These terms are governed by the laws of the United Arab Emirates as applicable in the Emirate of Dubai. Questions may be directed to{' '}
            <a href="mailto:info@dc-epoxy.com" style={{ color: 'var(--copper-dark)', textDecoration: 'underline' }}>
              info@dc-epoxy.com
            </a>{' '}
            or{' '}
            <a href="tel:+971553044852" style={{ color: 'var(--copper-dark)', textDecoration: 'underline', whiteSpace: 'nowrap' }}>
              +971 55 304 4852
            </a>
            .
          </p>
        </section>
      </div>
    </Layout>
  );
}
