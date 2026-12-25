// Open data for scripts and AI agents: /api/brands/<slug>.json, /api/brands.json, /api/letters/<letter>.json, /llms.txt.
// People build on these addresses and field names, so add fields freely but do not rename or remove any.
import { brands, displayName, type Brand } from './brands';

export const PANTONE_NOTE =
  'pantoneNearest is the closest match we calculated (CIEDE2000 deltaE; under 2 is barely visible). It is not an official Pantone value.';
export const NOTES = [
  PANTONE_NOTE,
  'CMYK values are calculated from HEX without a print profile.',
  "Color names are descriptive, not the brand's own names.",
  'Check the official brand guidelines before print or commercial use. Trademarks belong to their owners.',
];

export const json = (data: unknown) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });

export const apiPath = (b: Brand) => `/api/brands/${b.slug}.json`;

/** Short row for lists. colors[0] is the primary color. */
export const brandRow = (b: Brand, site: URL) => ({
  slug: b.slug,
  name: displayName(b),
  ...(b.aliases.length && { aliases: b.aliases }),
  industry: b.industry,
  colors: b.palette.map((s) => `#${s.hex}`),
  json: new URL(apiPath(b), site).href,
});

export function brandRecord(b: Brand, site: URL) {
  const abs = (p: string) => new URL(p, site).href;
  return {
    slug: b.slug,
    name: displayName(b),
    aliases: b.aliases,
    about: b.about && `${b.title} is ${b.about}.`,
    industry: b.industry,
    url: abs(`/brands/${b.slug}/`),
    logo: b.logo ? abs(`/logos/${b.slug}.svg`) : null,
    colors: b.palette.map((s, i) => ({
      role: i === 0 ? 'primary' : String(i + 1), // same names as in the exports (formats.ts)
      hex: `#${s.hex}`,
      rgb: s.rgb,
      hsl: s.hsl,
      cmyk: s.cmyk,
      name: s.name,
      family: s.family,
      pantoneNearest: s.pantone,
      contrast: { white: s.contrast.white, black: s.contrast.black, bestText: `#${s.contrast.bestText}` },
    })),
    colorsFrom: b.curated ? 'Palette compiled by BrandHue, not checked against the official brand book' : 'Simple Icons (one color per brand)',
    source: b.source,
    guidelines: b.guidelines,
    fact: b.note,
    similar: b.similar,
    notes: NOTES,
  };
}

/** The rule behind almost every slug, so an agent can go straight to a brand's file. */
export const guessSlug = (name: string) =>
  name.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').normalize('NFD').replace(/[^a-z0-9]/g, '');

export const slugExceptions = brands.filter((b) => guessSlug(b.title) !== b.slug);
