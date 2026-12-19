import React from 'react';
import Link from 'next/link';
import Layout from '../components/Layout.jsx';

export default function NotFound() {
  return (
    <Layout darkHeader={true}>
      <section className="not-found">
        <div className="not-found-inner">
          <div className="not-found-code" aria-hidden="true">404</div>
          <h1>Page not found</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '2rem', lineHeight: 1.7 }}>
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <Link href="/" className="button button--copper">
            Return to Home
          </Link>
        </div>
      </section>
    </Layout>
  );
}
