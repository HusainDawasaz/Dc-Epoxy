import React from 'react';
import ProcessClient from './ProcessClient.jsx';
import { getSiteContent } from '../../lib/contentServer.js';

export const revalidate = 60;

export const metadata = {
  title: 'Our Epoxy Installation Process',
  description:
    'How DC-EPOXY delivers lasting floors across the UAE: site survey, moisture testing, diamond grinding, precision resin coats, and final QA inspection.',
  alternates: { canonical: '/process' },
  openGraph: {
    title: 'Our Epoxy Installation Process | DC-EPOXY',
    description:
      'Step-by-step surface preparation and multi-coat epoxy installation standards across Dubai and the UAE.',
    url: 'https://www.dc-epoxy.com/process',
    images: ['/images/og-image.jpg'],
  },
};

export default async function ProcessPage() {
  const { processSteps, settings } = await getSiteContent();
  return <ProcessClient steps={processSteps} settings={settings} />;
}
