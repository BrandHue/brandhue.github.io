import type { APIRoute } from 'astro';
import { brands, featured, industries, families, type Brand } from '../../lib/brands';
import { brandOg, renderOg } from '../../lib/og';
import { getPosts, postOg } from '../../lib/blog';

type Card = { title: string; subtitle: string; colors: string[]; size?: number };
const n = (x: number) => x.toLocaleString('en');
const firstHexes = (list: Brand[], k = 8) => list.slice(0, k).map((b) => b.palette[0].hex);

// Non-brand pages: slug -> card. Brand pages use their slug directly.
const cards: Record<string, Card> = {
  "page-site": { title: 'Brand colors, decoded', subtitle: `${n(brands.length)} brands · HEX · RGB · CMYK · Pantone`, colors: firstHexes(featured) },
  "page-brands": { title: 'Brands A–Z', subtitle: `${n(brands.length)} brand color palettes`, colors: firstHexes(featured.slice(8)) },
  "page-industries": { title: 'Brand colors by industry', subtitle: `${industries.length} industries`, colors: industries.slice(0, 8).map((i) => i.brands[0].palette[0].hex) },
  "page-downloads": { title: 'All brand colors', subtitle: 'ASE · CSS · SCSS · LESS · Stylus · Tailwind · Figma', colors: firstHexes(featured.slice(16)) },
  "page-mcp": { title: 'Brand colors for AI agents', subtitle: 'MCP server · Claude · Cursor · VS Code', colors: firstHexes(featured.slice(24)) },
  "page-colors": { title: 'Brand colors by color', subtitle: `${families.length} color families`, colors: families.map((f) => f.brands.find((b) => b.palette[0].family === f.name)?.palette[0].hex ?? f.brands[0].palette[0].hex) },
};
for (const i of industries) {
  const list = [...i.brands].sort((a, b) => Number(b.curated) - Number(a.curated));
  cards[`page-industry-${i.slug}`] = { title: `${i.name} brand colors`, subtitle: `${n(i.brands.length)} palettes`, colors: firstHexes(list) };
}
for (const f of families) {
  const list = f.brands.filter((b) => b.palette[0].family === f.name).sort((a, b) => Number(b.curated) - Number(a.curated));
  cards[`page-color-${f.name}`] = { title: `${f.name} brands`, subtitle: `${n(f.brands.length)} brands with ${f.name} in their palette`, colors: firstHexes(list.length ? list : f.brands) };
}

export async function getStaticPaths() {
  const posts = await getPosts();
  if (posts.length) cards['page-blog'] = { title: 'Brand color blog', subtitle: 'Data · Stories · Guides', colors: posts.flatMap((p) => p.data.colors.slice(0, 2)).slice(0, 8) };
  for (const p of posts) cards[postOg(p)] = { title: p.data.title, subtitle: `Blog · ${p.data.topic}`, colors: p.data.colors, size: 72 };
  return [
    ...brands.map((brand) => ({ params: { slug: brand.slug }, props: { brand, card: null } })),
    ...Object.entries(cards).map(([slug, card]) => ({ params: { slug }, props: { brand: null, card } })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const { brand, card } = props as { brand: Brand | null; card: Card | null };
  const png = brand ? await brandOg(brand) : await renderOg(card!);
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
