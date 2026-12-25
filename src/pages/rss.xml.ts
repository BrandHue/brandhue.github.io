import type { APIRoute } from 'astro';
import { getPosts, postUrl } from '../lib/blog';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const items = (await getPosts()).map(
    (p) => `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${abs(postUrl(p))}</link>
      <guid isPermaLink="true">${abs(postUrl(p))}</guid>
      <description>${esc(p.data.description)}</description>
      <category>${esc(p.data.topic)}</category>
      <pubDate>${p.data.date.toUTCString()}</pubDate>
    </item>`,
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>BrandHue Blog</title>
    <link>${abs('/blog/')}</link>
    <description>Data studies, color stories and practical guides on brand colors.</description>
    <language>en</language>
    <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
