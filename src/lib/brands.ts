import raw from '../data/brands.json';
import ids from '../data/brand-ids.json';
import { toCss, toLess, toScss, toStylus } from './formats';

export type Swatch = {
  hex: string;
  rgb: [number, number, number];
  hsl: [number, number, number];
  cmyk: [number, number, number, number];
  name: string;
  pantone: { code: string; deltaE: number };
  family: string;
  contrast: { white: number; black: number; bestText: string };
};
export type Brand = {
  slug: string;
  title: string;
  industry: string;
  industryGuessed: boolean;
  aliases: string[];
  source: string | null;
  guidelines: string | null;
  curated: boolean;
  logo: boolean;
  logoFull: boolean;
  about: string | null; // completes "<title> is ..."
  note: { text: string; source: string } | null;
  peers: [slug: string, deltaE: number][]; // nearest primary colors in the same industry
  similar: string[];
  palette: Swatch[];
};

export const brands = raw as Brand[];
const idOf = new Map((ids as string[]).map((slug, i) => [slug, i]));
/** Permanent number of a brand, for share links. */
export function brandId(b: Brand) {
  const id = idOf.get(b.slug);
  if (id === undefined) throw new Error(`${b.slug} is not in src/data/brand-ids.json. Run "npm run data".`);
  return id;
}
export const bySlug = new Map(brands.map((b) => [b.slug, b]));

// Several brands share a name (e.g. two "Hive"s). Give those a qualifier for titles.
const nameCount = brands.reduce<Record<string, number>>((m, b) => ((m[b.title.toLowerCase()] = (m[b.title.toLowerCase()] ?? 0) + 1), m), {});
const host = (u: string | null) => {
  try { const h = new URL(u!).hostname.replace(/^www\./, ''); return /github|gitlab/.test(h) ? null : h; } catch { return null; }
};
const qualifier = (b: Brand) => host(b.guidelines) ?? host(b.source) ?? b.slug;
export const displayName = (b: Brand) => {
  if (nameCount[b.title.toLowerCase()] < 2) return b.title;
  const q = qualifier(b);
  const clash = brands.some((o) => o !== b && o.title.toLowerCase() === b.title.toLowerCase() && qualifier(o) === q);
  return `${b.title} (${clash && b.slug.includes('_') ? b.slug.split('_').pop()!.toUpperCase() : q})`;
};

/** SEO title for a brand page, kept within 60 characters. */
export function brandTitle(b: Brand) {
  const n = displayName(b);
  const options = [`${n} Colors: HEX, RGB & CMYK Codes | BrandHue`, `${n} Colors: HEX, RGB & CMYK Codes`, `${n} Brand Colors | BrandHue`, `${n} Brand Colors`];
  return options.find((t) => t.length <= 60) ?? n;
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const industries = [...new Set(brands.map((b) => b.industry))]
  .filter((i) => i !== 'Other')
  .sort()
  .map((name) => ({ name, slug: slugify(name), brands: brands.filter((b) => b.industry === name) }));

const industryByName = new Map(industries.map((i) => [i.name, i]));
/** Industry name for use inside a sentence. */
export const industryLabel = (name: string) => (name === 'AI' ? 'AI' : name.toLowerCase());

export const FAMILIES = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'brown', 'black', 'gray', 'white'] as const;
export const families = FAMILIES.map((f) => ({
  name: f,
  brands: brands.filter((b) => b.palette.some((p) => p.family === f)),
})).filter((f) => f.brands.length);

export const letterOf = (b: Brand) => {
  const c = b.title[0].toUpperCase();
  return /[A-Z]/.test(c) ? c : '0-9';
};
export const letters = ['0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => ({
  letter: l,
  slug: l === '0-9' ? '0-9' : l.toLowerCase(),
  brands: brands.filter((b) => letterOf(b) === l),
})).filter((l) => l.brands.length);

export const featured = brands.filter((b) => b.curated);

export const fmt = {
  rgb: (s: Swatch) => `rgb(${s.rgb.join(', ')})`,
  hsl: (s: Swatch) => `hsl(${s.hsl[0]}, ${s.hsl[1]}%, ${s.hsl[2]}%)`,
  cmyk: (s: Swatch) => `cmyk(${s.cmyk.join(', ')})`,
};

const wcag = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA Large' : 'Fail');
export { wcag };

export function exportsFor(b: Brand) {
  const one = [{ slug: b.slug, title: b.title, industry: b.industry, hexes: b.palette.map((s) => s.hex) }];
  const tailwind = `// tailwind.config.js\ntheme: {\n  extend: {\n    colors: {\n      '${b.slug}': {\n${b.palette
    .map((s, i) => `        ${i === 0 ? 'DEFAULT' : `'${i + 1}'`}: '#${s.hex}',`)
    .join('\n')}\n      },\n    },\n  },\n}`;
  const json = JSON.stringify({ brand: b.title, colors: b.palette.map((s) => `#${s.hex}`) }, null, 2);
  const figma = JSON.stringify(
    { [b.slug]: Object.fromEntries(b.palette.map((s, i) => [i === 0 ? 'primary' : String(i + 1), { $type: 'color', $value: `#${s.hex}` }])) },
    null,
    2,
  );
  return { CSS: toCss(one), SCSS: toScss(one), LESS: toLess(one), Stylus: toStylus(one), Tailwind: tailwind, JSON: json, 'Figma tokens': figma };
}

/** JSON-LD for a listing page: CollectionPage + ItemList + BreadcrumbList. */
export function listJsonLd(site: URL, path: string, name: string, list: Brand[], crumbs: [string, string][]) {
  const abs = (p: string) => new URL(p, site).href;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name,
      url: abs(path),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: list.length,
        itemListElement: list.slice(0, 100).map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/brands/${b.slug}/`), name: b.title })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(p) })),
    },
  ];
}

const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const article = (w: string) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;

/** Plain-language name of a color, e.g. "deep blue" or "near-black". */
export function tone(s: Swatch) {
  const [, sat, l] = s.hsl;
  if (s.family === 'black') return s.hex === '000000' ? 'pure black' : 'near-black';
  if (s.family === 'white') return s.hex === 'FFFFFF' ? 'pure white' : 'off-white';
  if (s.family === 'gray') return l < 35 ? 'dark gray' : l < 65 ? 'mid gray' : 'light gray';
  const depth = l < 22 ? 'very dark' : l < 36 ? 'deep' : l > 78 ? 'pale' : l > 64 ? 'light' : sat > 80 ? 'vivid' : sat < 45 ? 'muted' : 'medium';
  return `${depth} ${s.family}`;
}

/** Color families that lead in an industry, most common first. */
export function leadFamilies(list: Brand[]) {
  const m = new Map<string, number>();
  for (const b of list) m.set(b.palette[0].family, (m.get(b.palette[0].family) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
}

/** Paragraphs about a brand's color, each derived from that brand's own data. */
export function brandStory(b: Brand): string[] {
  const [s, ...rest] = b.palette;
  const out: string[] = [];
  const t = tone(s);
  const isName = t.startsWith('pure ');

  let intro = b.about ? `${b.title} is ${b.about}. ` : '';
  intro += `Its ${rest.length ? 'lead' : 'brand'} color, #${s.hex}, is ${isName ? t : `${article(t)} ${t}${s.family === 'black' || s.family === 'white' ? '' : ` close to the shade called “${s.name}”`}`}`;
  const others = [...new Set(rest.map((x) => x.family))].filter((f) => f !== s.family);
  intro += others.length ? `, and the rest of the palette adds ${list(others)}.` : rest.length ? `, and the rest of the palette stays in the ${s.family} range.` : '.';
  out.push(intro);

  const ind = industryByName.get(b.industry);
  if (ind && ind.brands.length > 4) {
    const total = ind.brands.length;
    const label = industryLabel(ind.name);
    const ranks = leadFamilies(ind.brands);
    const same = ranks.find(([f]) => f === s.family)![1];
    const rank = ranks.filter(([, n]) => n > same).length + 1; // equal counts share a rank
    const tied = ranks.filter(([f, n]) => n === same && f !== s.family).map(([f]) => f);
    const pct = Math.round((same / total) * 100);
    const [topName, topCount] = ranks[0];
    const top = `${topName}, used by ${Math.round((topCount / total) * 100)}%`;
    let line: string;
    if (same === 1) line = `Among the ${total} ${label} brands on BrandHue, ${b.title} is the only one that leads with ${s.family}. The most common choice is ${top}.`;
    else if (rank === 1 && tied.length) line = `No single color dominates ${label}: ${s.family} shares first place with ${list(tied)}, each leading for ${same} of the ${total} brands on BrandHue.`;
    else if (rank === 1) line = `${s.family[0].toUpperCase()}${s.family.slice(1)} is the most common lead color among the ${total} ${label} brands on BrandHue: ${same} of them (${pct}%) use it, so ${b.title} follows the convention of its field.`;
    else if (pct < 8) line = `Only ${same} of the ${total} ${label} brands on BrandHue lead with ${s.family}, which sets ${b.title} apart in a field where the usual choice is ${top}.`;
    else line = `${s.family[0].toUpperCase()}${s.family.slice(1)} ranks ${ordinal(rank)} among lead colors in ${label}: ${same} of ${total} brands (${pct}%) use it, compared with ${top}.`;
    const [peerSlug, d] = b.peers[0] ?? [];
    const peer = peerSlug && bySlug.get(peerSlug);
    if (peer && d !== undefined) {
      const hex = `#${peer.palette[0].hex}`;
      const n = displayName(peer);
      const twins = ind.brands.filter((x) => x !== b && x.palette[0].hex === s.hex).length;
      const named = b.peers.slice(0, Math.min(2, twins)).map(([x]) => displayName(bySlug.get(x)!));
      line += twins === 1 ? ` ${n} uses exactly the same ${hex}.`
        : twins === 2 ? ` ${list(named)} use exactly the same ${hex}.`
        : twins ? ` ${twins} others, including ${list(named)}, use exactly the same ${hex}.`
        : d < 2 ? ` The nearest neighbor is ${n} (${hex}), so close that most people could not tell the two apart (ΔE ${d}).`
        : d < 6 ? ` The nearest neighbor is ${n} with ${hex}, a similar but distinguishable shade (ΔE ${d}).`
        : d < 12 ? ` The nearest neighbor is ${n} with ${hex}, a visibly different shade (ΔE ${d}).`
        : ` No other brand in the field comes close: the nearest, ${n} with ${hex}, is clearly different (ΔE ${d}).`;
    }
    out.push(line);
  }

  const { white: w, black: k } = s.contrast;
  const text = w >= 7 ? `As text on a white page, #${s.hex} reaches ${w}:1 and passes even the strict AAA level, so it works for body copy as well as headings.`
    : w >= 4.5 ? `As text on a white page, #${s.hex} reaches ${w}:1, which passes AA for body copy but not AAA.`
    : w >= 3 ? `On a white page #${s.hex} reaches only ${w}:1, so keep it for large headings, icons and buttons rather than body copy.`
    : s.hex === 'FFFFFF' ? `White needs a darker surface to be seen, so place it on a colored or black background.`
    : `At ${w}:1, #${s.hex} is too light for text on a white page. Use it as a background with black text on top (${k}:1).`;
  const partner = w < 3 ? undefined : rest.filter((x) => x.contrast.white < 3 && x.hex !== 'FFFFFF').sort((x, y) => x.contrast.white - y.contrast.white)[0];
  out.push(text + (partner ? ` From the same palette, #${partner.hex} is better kept for backgrounds and accents.` : ''));
  return out;
}

/** Meta description for a brand page, at most 160 characters. */
export function brandDescription(b: Brand) {
  const n = displayName(b);
  const p = b.palette;
  const codes = p.length > 1 ? `${n} colors: ${p.slice(0, 3).map((s) => `#${s.hex}`).join(', ')}${p.length > 3 ? ` +${p.length - 3} more` : ''}.` : `${n} color: #${p[0].hex}, ${tone(p[0]).startsWith('pure ') ? '' : `${article(tone(p[0]))} `}${tone(p[0])}.`;
  const who = b.about ? ` ${b.title} is ${b.about}.` : '';
  const tails = [' Copy HEX, RGB, CMYK and Pantone codes, or export to CSS.', ' HEX, RGB, CMYK and Pantone codes.', ' HEX, RGB, CMYK, Pantone.', ''];
  for (const tail of tails) if ((codes + who + tail).length <= 160) return codes + who + tail;
  return `${codes} Copy HEX, RGB, CMYK and Pantone codes, check contrast, export to CSS or Figma.`;
}
