import React from 'react';
import BeforeAfterClient from './BeforeAfterClient.jsx';
import { getSiteContent } from '../../lib/contentServer.js';

export const revalidate = 60;

export const metadata = {
  title: 'Before & After Epoxy Transformations',
  description:
    'Interactive comparison of DC-EPOXY metallic, showroom, and industrial resin flooring finishes installed in Dubai and across the UAE.',
  alternates: { canonical: '/before-after' },
  openGraph: {
    title: 'Before & After Epoxy Transformations | DC-EPOXY',
    description:
      'Compare uncoated concrete and finished epoxy floor systems for garages, showrooms, and warehouses across the UAE.',
    url: 'https://www.dc-epoxy.com/before-after',
    images: ['/images/og-image.jpg'],
  },
};

export default async function BeforeAfterPage() {
  const { beforeAfter, settings } = await getSiteContent();
  return <BeforeAfterClient items={beforeAfter} settings={settings} />;
}
