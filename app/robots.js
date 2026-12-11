export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/estimate'] }],
    sitemap: 'https://hydeandharbor.com/sitemap.xml',
  };
}
