import React from 'react';
import ProjectsClient from './ProjectsClient.jsx';
import { getSiteContent } from '../../lib/contentServer.js';

export const revalidate = 60;

export const metadata = {
  title: 'Epoxy Flooring Projects Portfolio UAE',
  description:
    'Completed residential villa garage, luxury showroom, office lobby, and industrial warehouse epoxy flooring projects across Dubai, Abu Dhabi, and Sharjah.',
  alternates: { canonical: '/projects' },
  openGraph: {
    title: 'Epoxy Flooring Projects Portfolio | DC-EPOXY',
    description:
      'View luxury metallic, garage, commercial, and heavy-duty industrial epoxy floors installed across the UAE.',
    url: 'https://www.dc-epoxy.com/projects',
    images: ['/images/og-image.jpg'],
  },
};

export default async function ProjectsPage() {
  const { projects, settings } = await getSiteContent();
  return <ProjectsClient projects={projects} settings={settings} />;
}
