import './globals.css';
import { Manrope, DM_Mono } from 'next/font/google';
import MetaPixel from '../components/MetaPixel.jsx';
import { ContentProvider } from '../components/ContentProvider.jsx';
import { getSiteContent } from '../lib/contentServer.js';
import { escapeJsonLd } from '../lib/sanitize.js';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const revalidate = 60;

export const metadata = {
  metadataBase: new URL('https://www.dc-epoxy.com'),
  title: {
    default: 'Epoxy Flooring Dubai & UAE | DC-EPOXY',
    template: '%s | DC-EPOXY',
  },
  description:
    'Precision epoxy flooring in Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah, and Umm Al Quwain. Free site survey for villa garages, metallic floors, showrooms, and warehouses.',
  keywords: [
    'epoxy flooring dubai',
    'garage epoxy dubai',
    'metallic epoxy uae',
    'industrial epoxy warehouse dubai',
    'resin flooring abu dhabi',
    'flake flooring uae',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_AE',
    url: 'https://www.dc-epoxy.com',
    siteName: 'DC-EPOXY',
    title: 'Epoxy Flooring Dubai & UAE | DC-EPOXY',
    description:
      'Luxury metallic, garage, flake, commercial, and industrial epoxy flooring systems installed across all 7 Emirates.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'DC-EPOXY luxury metallic epoxy showroom floor in Dubai',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Epoxy Flooring Dubai & UAE | DC-EPOXY',
    description:
      'Luxury metallic, garage, flake, commercial, and industrial epoxy flooring systems across the UAE.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }) {
  const initialContent = await getSiteContent();

  const schemaMarkup = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': 'https://www.dc-epoxy.com/#business',
    name: 'DC-EPOXY Flooring Solutions',
    url: 'https://www.dc-epoxy.com',
    logo: 'https://www.dc-epoxy.com/images/dc-epoxy-logo.jpg',
    image: 'https://www.dc-epoxy.com/images/dc-epoxy-hero.jpg',
    telephone: '+971553044852',
    email: initialContent?.settings?.contact_email || 'info@dc-epoxy.com',
    priceRange: '$$',
    description:
      'Precision-applied epoxy and resin flooring contractor in Dubai delivering garage, metallic, flake, commercial, healthcare, and industrial floor systems across the UAE.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dubai',
      addressRegion: 'Dubai',
      addressCountry: 'AE',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 25.2048,
      longitude: 55.2708,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '20:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Dubai' },
      { '@type': 'AdministrativeArea', name: 'Abu Dhabi' },
      { '@type': 'AdministrativeArea', name: 'Sharjah' },
      { '@type': 'AdministrativeArea', name: 'Ajman' },
      { '@type': 'AdministrativeArea', name: 'Ras Al Khaimah' },
      { '@type': 'AdministrativeArea', name: 'Fujairah' },
      { '@type': 'AdministrativeArea', name: 'Umm Al Quwain' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Epoxy Flooring Systems',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Garage Epoxy Flooring' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Metallic Epoxy Flooring' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Decorative Flake Flooring' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Commercial Epoxy Coating' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Industrial Warehouse Flooring' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Healthcare & Hygienic Resin Flooring' } },
      ],
    },
    sameAs: ['https://www.instagram.com/dc_epoxy_/'],
  };

  return (
    <html lang="en" className={`${manrope.variable} ${dmMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: escapeJsonLd(schemaMarkup) }}
        />
      </head>
      <body>
        <ContentProvider initialContent={initialContent}>
          <MetaPixel />
          {children}
        </ContentProvider>
      </body>
    </html>
  );
}
