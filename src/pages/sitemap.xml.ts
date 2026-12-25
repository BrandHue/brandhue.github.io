import type { APIRoute } from 'astro';
import { brands, industries, families } from '../lib/brands';
import { getPosts, postUrl } from '../lib/blog';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const lastmod = new Map(posts.map((p) => [postUrl(p), (p.data.updated ?? p.data.date).toISOString().slice(0, 10)]));
  const paths = [
    '/', '/brands/', '/industries/', '/colors/', '/downloads/', '/mcp/', '/blog/', '/privacy/',
    ...posts.map(postUrl),
    ...industries.map((i) => `/industries/${i.slug}/`),
    ...families.map((f) => `/colors/${f.name}/`),
    ...brands.map((b) => `/brands/${b.slug}/`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${new URL(p, site)}</loc>${lastmod.has(p) ? `<lastmod>${lastmod.get(p)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
