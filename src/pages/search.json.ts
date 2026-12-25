import { brandId, brands, displayName } from '../lib/brands';

// Compact client-side search index: [slug, title, industry, hexes, aliases, permanent id]. Also the data behind exports of saved palettes,
// so titles are unique and palettes complete.
export function GET() {
  const rows = brands.map((b) => [b.slug, displayName(b), b.industry, b.palette.map((p) => p.hex), b.aliases, brandId(b)]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
