import React from 'react';
import Layout from '../../components/Layout.jsx';

export const metadata = {
  title: 'Privacy Policy',
  description:
    'How DC-EPOXY collects, secures, and processes personal data under UAE Federal Decree-Law No. 45 of 2021 (PDPL), including cookies, Meta Pixel/CAPI, Supabase, and Resend.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <Layout darkHeader={true}>
      <div className="legal-page">
        <section className="legal-hero">
          <div className="container legal-container">
            <h1>Privacy Policy</h1>
            <p style={{ color: 'var(--muted)', marginTop: '0.75rem' }}>
              Last updated: December 19, 2026
            </p>
          </div>
        </section>

        <section className="legal-copy container legal-container">
          <p>
            <strong>DC-EPOXY Flooring Solutions</strong> (&ldquo;DC-EPOXY&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) respects your privacy and processes personal data in accordance with the United Arab Emirates Personal Data Protection Law (<strong>Federal Decree-Law No. 45 of 2021</strong>, &ldquo;PDPL&rdquo;) and applicable international privacy principles.
          </p>

          <h2>1. Data Controller &amp; Contact</h2>
          <p>
            For privacy questions or data rights requests, contact us at{' '}
            <a href="mailto:info@dc-epoxy.com" style={{ color: 'var(--copper-dark)', textDecoration: 'underline' }}>
              info@dc-epoxy.com
            </a>{' '}
            or call/WhatsApp{' '}
            <a href="tel:+971553044852" style={{ color: 'var(--copper-dark)', textDecoration: 'underline', whiteSpace: 'nowrap' }}>
              +971 55 304 4852
            </a>
            , Dubai, United Arab Emirates.
          </p>

          <h2>2. Information We Collect</h2>
          <ul>
            <li><strong>Enquiry &amp; Contact Data:</strong> Name, email address, phone/WhatsApp number, project location, floor area, service type, and message details submitted via our website forms or Meta Instant Forms.</li>
            <li><strong>Attribution &amp; Analytics Data (only with consent):</strong> First-party cookies (<code>_fbp</code>, <code>_fbc</code>), UTM campaign parameters, page URL, browser user agent, and IP address used to measure ad relevance.</li>
          </ul>

          <h2>3. How We Use Your Data &amp; Legal Basis</h2>
          <ul>
            <li><strong>Responding to Enquiries &amp; Providing Quotations:</strong> Based on your explicit consent and pre-contractual request.</li>
            <li><strong>Service Delivery &amp; Scheduling:</strong> Site surveys, installation scheduling, and customer support.</li>
            <li><strong>Advertising Measurement (Optional):</strong> Only after you select &ldquo;Accept&rdquo; in our Cookie Settings — or submit a consented quote request — we may send SHA-256 hashed contact signals (such as email, phone, name, and city) to Meta Platforms for Conversions API matching and deduplication.</li>
          </ul>

          <h2>4. Third-Party Service Providers &amp; Cross-Border Processing</h2>
          <p>We rely on reputable infrastructure partners who may process data outside the UAE under appropriate security safeguards:</p>
          <ul>
            <li><strong>Supabase:</strong> Encrypted database and media storage for website enquiries and content.</li>
            <li><strong>Resend:</strong> Transactional email delivery to notify our team of new enquiries.</li>
            <li><strong>Vercel:</strong> Web hosting, edge routing, and security delivery.</li>
            <li><strong>Meta Platforms (Pixel &amp; Conversions API):</strong> Campaign measurement and lead attribution (subject to your consent choice).</li>
          </ul>

          <h2>5. Cookies &amp; Your Choices</h2>
          <p>
            Essential browser storage remembers your privacy choice. Optional marketing cookies (<code>_fbp</code>, <code>_fbc</code>) remain disabled until you click <strong>Accept</strong>. You may change or withdraw your preference anytime using the <strong>Cookie Settings</strong> link in the website footer.
          </p>

          <h2>6. Retention &amp; Security</h2>
          <p>
            We retain enquiry records only as long as necessary to follow up on your project, maintain commercial records, or comply with UAE legal obligations (generally up to 24 months for inactive enquiries). Access is protected by TLS encryption in transit and role-restricted database policies.
          </p>

          <h2>7. Your Rights</h2>
          <p>
            Under the UAE PDPL (and where applicable, GDPR), you may request access to, correction of, deletion of, or restriction of your personal data, or withdraw consent at any time, by emailing{' '}
            <a href="mailto:info@dc-epoxy.com" style={{ color: 'var(--copper-dark)', textDecoration: 'underline' }}>
              info@dc-epoxy.com
            </a>
            .
          </p>
        </section>
      </div>
    </Layout>
  );
}
