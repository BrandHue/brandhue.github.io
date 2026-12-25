#!/usr/bin/env node
// MCP server over stdio. stdout carries the protocol, so never console.log here.
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';
import { allBrands, brandRecord, matchName, nearestBrands, normalizeHex, searchName, suggest } from './data.js';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

const reply = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
const fail = (text) => ({ content: [{ type: 'text', text }], isError: true });
const row = ({ slug, name, aliases, industry, colors }) => ({ slug, name, aliases, industry, colors });
const listed = (brands) => brands.map((b) => `${b.name} (${b.slug})`).join(', ');
const annotations = { readOnlyHint: true, openWorldHint: true };
const limit = z.number().int().min(1).max(50).default(10).describe('How many brands to return');

serveStdio(() => {
  const server = new McpServer(
    { name: 'brandhue', title: 'BrandHue', version, websiteUrl: 'https://brandhue.xyz' },
    {
      instructions:
        "Color codes of 3,000+ brands from brandhue.xyz. When a task involves a real brand's colors, call get_brand_colors instead of using values from memory: remembered HEX codes are often outdated or slightly wrong.",
    },
  );

  server.registerTool(
    'get_brand_colors',
    {
      title: 'Get brand colors',
      description:
        "Get the colors of one brand by name: HEX, RGB, HSL, CMYK, nearest Pantone, WCAG contrast and the text color that reads best on each. Use it whenever you need a real brand's color, for example for a button, badge, chart or theme. colors[0] is the primary color. Tell the user about the limits in colorsFrom and notes when they matter, such as for print.",
      inputSchema: z.object({
        brand: z.string().trim().min(1).describe('Brand name, alias or BrandHue slug in Latin letters, e.g. "Spotify", "Coca-Cola", "Node.js", "Twitter"'),
      }),
      annotations,
    },
    async ({ brand }) => {
      const brands = await allBrands();
      const found = matchName(brands, brand);
      if (found.length === 1) return reply(await brandRecord(found[0].slug));
      if (found.length > 1) return fail(`"${brand}" can be any of these brands: ${listed(found)}. Call again with the slug of the right one.`);
      const similar = suggest(brands, brand);
      return fail(
        `"${brand}" is not on BrandHue.${similar.length ? ` Brands with a similar name: ${listed(similar)}. Use one only if it is the brand the user means.` : ''} If you use a color from another source, tell the user that it was not checked.`,
      );
    },
  );

  server.registerTool(
    'search_brands',
    {
      title: 'Search brands',
      description:
        'List brands by part of a name, by industry, or both. Returns the slug, name, industry and HEX codes of each. Use it to compare the colors of several brands, such as all Google products or the main colors in finance.',
      inputSchema: z.object({
        query: z.string().optional().describe('Part of a brand name or alias, e.g. "google"'),
        industry: z.string().optional().describe('Industry, e.g. "Finance", "Gaming", "Food & Beverage". A wrong one returns the full list'),
        limit,
      }),
      annotations,
    },
    async ({ query, industry, limit }) => {
      if (!query?.trim() && !industry?.trim()) return fail('Give a query, an industry, or both.');
      let brands = await allBrands();
      if (industry?.trim()) {
        const all = [...new Set(brands.map((b) => b.industry))].sort();
        const match = all.find((i) => i.toLowerCase() === industry.trim().toLowerCase());
        if (!match) return fail(`There is no industry "${industry}". Industries: ${all.join(', ')}.`);
        brands = brands.filter((b) => b.industry === match);
      }
      if (query?.trim()) brands = searchName(brands, query);
      return reply({ total: brands.length, brands: brands.slice(0, limit).map(row) });
    },
  );

  server.registerTool(
    'find_brands_by_color',
    {
      title: 'Find brands by color',
      description:
        'Find the brands whose colors are closest to a HEX code. Use it to tell which brand a color belongs to, or which known brands a new color would be confused with. distance 0 is the same color, under about 2 is hard to tell apart, 100 is black to white.',
      inputSchema: z.object({
        hex: z.string().trim().regex(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i, 'must be a HEX code such as #1DB954').describe('HEX code, e.g. "#1DB954"'),
        limit,
      }),
      annotations,
    },
    async ({ hex, limit }) => {
      const color = normalizeHex(hex);
      const near = nearestBrands(await allBrands(), color);
      return reply({
        hex: color,
        sameColor: near.filter((n) => n.distance === 0).length,
        brands: near.slice(0, limit).map((n) => ({ ...row(n.brand), closestColor: n.color, distance: n.distance })),
      });
    },
  );

  return server;
});
