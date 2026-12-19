'use client';

import React from 'react';
import Link from 'next/link';
import Layout from '../components/Layout.jsx';

export default function GlobalError({ reset }) {
  return (
    <Layout darkHeader={true}>
      <section className="not-found">
        <div className="not-found-inner">
          <div className="not-found-code" aria-hidden="true">!</div>
          <h1>Something went wrong</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '2rem', lineHeight: 1.7 }}>
            Please try again or reach our Dubai team directly on{' '}
            <a href="tel:+971553044852" style={{ color: 'var(--copper-dark)', fontWeight: 700 }}>
              +971 55 304 4852
            </a>
            .
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="button button--copper" onClick={() => reset?.()}>
              Try Again
            </button>
            <Link href="/" className="button button--outline">
              Return Home
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
