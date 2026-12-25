import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { brands, type Brand } from '../../lib/brands';

// Serves /logos/<slug>.svg. A file in src/logos/ (full-colour official logo) wins;
// otherwise the monochrome Simple Icons SVG is recoloured with the primary colour.
const custom = (slug: string) => join(process.cwd(), 'src/logos', `${slug}.svg`);
const simple = (slug: string) => join(process.cwd(), 'node_modules/simple-icons/icons', `${slug}.svg`);

export function getStaticPaths() {
  return brands.filter((b) => b.logo).map((brand) => ({ params: { slug: brand.slug }, props: { brand } }));
}

export const GET: APIRoute = ({ props }) => {
  const { brand } = props as { brand: Brand };
  const svg = existsSync(custom(brand.slug))
    ? readFileSync(custom(brand.slug), 'utf8')
    : readFileSync(simple(brand.slug), 'utf8').replace('<svg ', `<svg fill="#${brand.palette[0].hex}" `);
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
