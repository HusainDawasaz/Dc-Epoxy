import React from 'react';
import HomeClient from './HomeClient.jsx';
import { getSiteContent } from '../lib/contentServer.js';

export const revalidate = 60;

export async function generateMetadata() {
  const { settings } = await getSiteContent();
  return {
    title: {
      absolute: `${settings?.seo_title || 'Epoxy Flooring Dubai & UAE'} | DC-EPOXY`.replace(/\s*\|\s*DC-EPOXY\s*\|\s*DC-EPOXY$/i, ' | DC-EPOXY'),
    },
    description:
      settings?.seo_description ||
      'Premium epoxy flooring in Dubai, Abu Dhabi, Sharjah, Ajman and across the UAE. Request a free site survey for garages, showrooms, villas, and industrial warehouses.',
    alternates: { canonical: '/' },
    openGraph: {
      title: 'Epoxy Flooring Dubai & UAE | DC-EPOXY',
      description:
        'Luxury metallic, garage, flake, commercial, and industrial epoxy flooring systems across all 7 Emirates.',
      url: 'https://www.dc-epoxy.com/',
      images: ['/images/og-image.jpg'],
    },
  };
}

export default async function HomePage() {
  const content = await getSiteContent();
  return <HomeClient content={content} />;
}
