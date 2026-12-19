import React from 'react';
import ServicesClient from './ServicesClient.jsx';
import { getSiteContent } from '../../lib/contentServer.js';

export const revalidate = 60;

export const metadata = {
  title: 'Epoxy Flooring Systems & Services',
  description:
    'Garage epoxy, metallic epoxy, flake flooring, commercial coatings, industrial warehouse resin, and healthcare hygienic floors installed across Dubai & the UAE.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: 'Epoxy Flooring Systems & Services | DC-EPOXY',
    description:
      'Explore residential, commercial, and heavy-duty industrial epoxy systems across Dubai and all 7 Emirates.',
    url: 'https://www.dc-epoxy.com/services',
    images: ['/images/og-image.jpg'],
  },
};

export default async function ServicesPage() {
  const { services, settings } = await getSiteContent();
  return <ServicesClient services={services} settings={settings} />;
}
