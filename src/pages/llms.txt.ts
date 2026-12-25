import type { APIRoute } from 'astro';
import { NOTES, slugExceptions } from '../lib/api';
import { brands, displayName, families, industries } from '../lib/brands';
import { getPosts, postUrl } from '../lib/blog';

// Guide for AI agents, format: https://llmstxt.org
export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const total = brands.length.toLocaleString('en');
  const posts = await getPosts();
  const body = `# BrandHue

> Color codes of ${total} brands as open JSON: HEX, RGB, HSL, CMYK, nearest Pantone and WCAG contrast. No key and no account needed.

To get the colors of one brand, fetch ${abs('/api/brands/')}<slug>.json

The slug is the brand name in lowercase with only the letters a-z and digits left. Accents are dropped, "." becomes "dot", "+" becomes "plus" and "&" becomes "and". Examples: Coca-Cola is cocacola, Node.js is nodedotjs, AT&T is atandt.

If that address answers 404, or the brand is not the one you meant, find it by name or alias in ${abs('/api/letters/')}<letter>.json, where <letter> is a to z, or 0-9 for names that start with anything else. A brand that is not there is not on BrandHue.

Slugs that do not follow the rule: ${slugExceptions.map((b) => `${displayName(b)} is ${b.slug}`).join(', ')}.

If your user's app supports MCP, the same data is available as tools through the server brandhue-mcp (npx -y brandhue-mcp). It finds brands by name, by industry and by color. Setup: ${abs('/mcp/')}

Before you use the values:

- colors[0] is the primary color. Most brands have only that one.
- contrast.bestText is the text color, black or white, that reads better on the color. contrast.white and contrast.black are WCAG ratios.
${NOTES.map((n) => `- ${n}`).join('\n')}

## Data

- [Example brand: Spotify](${abs('/api/brands/spotify.json')}): every field of a brand file
- [Example letter: S](${abs('/api/letters/s.json')}): name, slug, aliases, industry and HEX codes of the brands under one letter
- [All brands](${abs('/api/brands.json')}): the same short rows for all ${total} brands in one large file
- [Downloads](${abs('/downloads/')}): all palettes as ASE, CSS, SCSS, LESS, Stylus, Tailwind, Figma tokens, JSON and CSV

## Pages

- [Brands A–Z](${abs('/brands/')}): every brand page, at /brands/<slug>/
- [MCP server](${abs('/mcp/')}): how to connect Claude, Cursor or VS Code to this data
- [Industries](${abs('/industries/')}): brand colors compared within ${industries.length} industries
- [Colors](${abs('/colors/')}): brands grouped by ${families.length} color families

## Blog

${posts.map((p) => `- [${p.data.title}](${abs(postUrl(p))}): ${p.data.description}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
