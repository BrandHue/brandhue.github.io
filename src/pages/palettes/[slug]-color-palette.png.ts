import type { APIRoute } from 'astro';
import { brands, type Brand } from '../../lib/brands';
import { renderPin } from '../../lib/og';

export const getStaticPaths = () => brands.map((brand) => ({ params: { slug: brand.slug }, props: { brand } }));

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderPin((props as { brand: Brand }).brand), { headers: { 'Content-Type': 'image/png' } });
