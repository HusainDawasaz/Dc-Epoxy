import React from 'react';
import ContactClient from './ContactClient.jsx';
import { getSiteContent } from '../../lib/contentServer.js';

export const revalidate = 60;

export const metadata = {
  title: 'Request a Free Epoxy Flooring Quote',
  description:
    'Book a free site survey in Dubai, Abu Dhabi, Sharjah, Ajman, or across the UAE. Call or WhatsApp DC-EPOXY on +971 55 304 4852.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Request a Free Quote | DC-EPOXY',
    description:
      'Get a tailored epoxy flooring quotation and free site survey anywhere in the UAE.',
    url: 'https://www.dc-epoxy.com/contact',
    images: ['/images/og-image.jpg'],
  },
};

export default async function ContactPage() {
  const { settings } = await getSiteContent();
  return <ContactClient settings={settings} />;
}
