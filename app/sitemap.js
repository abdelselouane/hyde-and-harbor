import { getServices, getProjects, getPosts } from '@/lib/content';

const BASE = 'https://hydeandharbor.com';

export default async function sitemap() {
  const [services, projects, posts] = await Promise.all([getServices(), getProjects(), getPosts()]);
  const staticPages = ['', '/services', '/gallery', '/insights', '/about', '/contact'].map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: 'weekly',
  }));
  return [
    ...staticPages,
    ...services.map((s) => ({ url: `${BASE}/services/${s.slug}`, changeFrequency: 'monthly' })),
    ...projects.map((p) => ({ url: `${BASE}/gallery/${p.slug}`, changeFrequency: 'monthly' })),
    ...posts.map((p) => ({ url: `${BASE}/insights/${p.slug}`, lastModified: p.date })),
  ];
}
