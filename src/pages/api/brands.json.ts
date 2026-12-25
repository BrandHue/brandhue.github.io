import type { APIRoute } from 'astro';
import { brandRow, json } from '../../lib/api';
import { brands } from '../../lib/brands';

export const GET: APIRoute = ({ site }) => json({ count: brands.length, brands: brands.map((b) => brandRow(b, site!)) });
