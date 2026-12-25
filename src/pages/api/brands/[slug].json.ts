import type { APIRoute } from 'astro';
import { brandRecord, json } from '../../../lib/api';
import { brands, type Brand } from '../../../lib/brands';

export const getStaticPaths = () => brands.map((brand) => ({ params: { slug: brand.slug }, props: { brand } }));

export const GET: APIRoute = ({ props, site }) => json(brandRecord((props as { brand: Brand }).brand, site!));
