import type { APIRoute } from 'astro';
import { brandRow, json } from '../../../lib/api';
import { letters } from '../../../lib/brands';

// The full list is too long for many agents, which cut long responses. One letter fits.
export const getStaticPaths = () => letters.map((l) => ({ params: { letter: l.slug }, props: { list: l.brands } }));

export const GET: APIRoute = ({ props, site }) => {
  const { list } = props as { list: (typeof letters)[number]['brands'] };
  return json({ count: list.length, brands: list.map((b) => brandRow(b, site!)) });
};
