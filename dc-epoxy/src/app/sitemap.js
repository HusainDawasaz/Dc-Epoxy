const SITE_URL = 'https://www.dc-epoxy.com';

export default function sitemap() {
  const now = new Date('2026-12-19T00:00:00.000Z');
  const routes = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/services', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/projects', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/before-after', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/process', changeFrequency: 'monthly', priority: 0.75 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.95 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  ];

  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
