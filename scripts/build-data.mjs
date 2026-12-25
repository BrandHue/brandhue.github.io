// Builds src/data/brands.json from the vendored sources in scripts/sources.
// Run: npm run data
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => JSON.parse(readFileSync(join(root, 'scripts/sources', f), 'utf8'));

const simpleIcons = src('simple-icons.json');
const curated = src('curated.json').brands;
const notes = src('notes.json'); // slug -> { text, source }: sourced facts about the brand's colours
// slug -> { industry, about }. Hand-written; wins over curated.json and the guess below.
const profiles = new Map(
  readFileSync(join(root, 'scripts/sources/profiles.tsv'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => { const [slug, industry, about] = l.split('\t'); return [slug, { industry, about }]; }),
);
const pantone = Object.entries(src('pantone.json')).map(([code, hex]) => ({ code, lab: rgbToLab(hexToRgb(hex)) }));
const colorNames = src('color-names.json').map(({ name, hex }) => ({ name, lab: rgbToLab(hexToRgb(hex)) }));

// ---------- color math ----------
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
function rgbToCmyk([r, g, b]) {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return [0, 0, 0, 100];
  const c = (1 - r / 255 - k) / (1 - k), m = (1 - g / 255 - k) / (1 - k), y = (1 - b / 255 - k) / (1 - k);
  return [c, m, y, k].map((v) => Math.round(v * 100));
}
function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
function luminance([r, g, b]) {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(l1, l2) {
  const [a, b] = l1 > l2 ? [l1, l2] : [l2, l1];
  return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
}
function rgbToLab([r, g, b]) {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047);
  const y = f(R * 0.2126 + G * 0.7152 + B * 0.0722);
  const z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
// CIEDE2000 colour difference
function deltaE([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = a1 * (1 + G), a2p = a2 * (1 + G);
  const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h1p = (Math.atan2(b1, a1p) * deg + 360) % 360, h2p = (Math.atan2(b2, a2p) * deg + 360) % 360;
  const dL = L2 - L1, dC = C2p - C1p;
  let dh = h2p - h1p;
  if (C1p * C2p === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh / 2) * rad);
  const Lm = (L1 + L2) / 2, Cmp = (C1p + C2p) / 2;
  let hm = h1p + h2p;
  if (C1p * C2p !== 0) hm = Math.abs(h1p - h2p) > 180 ? (h1p + h2p + (h1p + h2p < 360 ? 360 : -360)) / 2 : (h1p + h2p) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cmp, SH = 1 + 0.015 * Cmp * T;
  const RT = -2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}
const nearest = (lab, list) => list.reduce((best, c) => { const d = deltaE(lab, c.lab); return d < best.d ? { c, d } : best; }, { d: Infinity });

// Basic hue family, used for /colors/<family> pages.
function family([h, s, l]) {
  if (l < 25 && l >= 12 && s < 50 && s >= 12 && (h < 40 || h >= 345)) return 'brown';
  if (l < 12) return 'black';
  if (l > 92 && s < 30) return 'white';
  if (s < 12) return 'gray';
  if (h < 15 || h >= 340) return 'red';
  if (h < 40) return l < 40 ? 'brown' : 'orange';
  if (h < 65) return 'yellow';
  if (h < 165) return 'green';
  if (h < 200) return 'teal';
  if (h < 250) return 'blue';
  if (h < 290 || (h < 325 && l < 35)) return 'purple';
  return 'pink';
}

const white = luminance([255, 255, 255]), black = 0;
function describe(hex) {
  hex = hex.toUpperCase();
  const rgb = hexToRgb(hex), hsl = rgbToHsl(rgb), lab = rgbToLab(rgb), lum = luminance(rgb);
  const p = nearest(lab, pantone), n = nearest(lab, colorNames);
  const onWhite = contrast(lum, white), onBlack = contrast(lum, black);
  return {
    hex, rgb, hsl, cmyk: rgbToCmyk(rgb),
    name: n.c.name,
    pantone: { code: `PMS ${p.c.code} C`, deltaE: Math.round(p.d * 10) / 10 },
    family: family(hsl),
    contrast: { white: onWhite, black: onBlack, bestText: onWhite >= onBlack ? 'FFFFFF' : '000000' },
    _lab: lab,
  };
}

// Rough industry guess, only used for brands that have no line in profiles.tsv.
const rules = [
  [/github\.com|gitlab\.com|npmjs\.com|pypi\.org|crates\.io/, 'Developer Tools', 'source'],
  [/\b(bank|banco|banque|pay|wallet|finance|capital|invest|crypto|coin|exchange)\b/i, 'Finance', 'title'],
  [/\b(air(lines|ways)?|airport|hotel|travel|booking|trip)\b/i, 'Travel', 'title'],
  [/\b(university|universit[äà]t|college|school|academy|learn)/i, 'Education', 'title'],
  [/\b(motors?|auto|cars?)\b/i, 'Automotive', 'title'],
  [/\b(game|games|gaming|studios?)\b/i, 'Gaming', 'title'],
  [/\b(music|radio|records|fm)\b/i, 'Music', 'title'],
  [/\b(news|times|post|journal|magazine|media)\b/i, 'Media', 'title'],
];
function guessIndustry(si) {
  for (const [re, industry, field] of rules) if (re.test(si[field])) return industry;
  return 'Other';
}

// ---------- assemble ----------
const bySlug = new Map();
for (const si of simpleIcons) {
  bySlug.set(si.slug, {
    slug: si.slug, title: si.title, colors: [si.hex], industry: guessIndustry(si), industryGuessed: true,
    aliases: si.aliases?.aka ?? [], source: si.source, guidelines: si.guidelines ?? null, curated: false,
  });
}
for (const [slug, c] of Object.entries(curated)) {
  const base = bySlug.get(slug) ?? { slug, title: c.title ?? slug, aliases: [], source: null, guidelines: null };
  if (!base.title) throw new Error(`curated brand ${slug} needs a title`);
  bySlug.set(slug, { ...base, title: c.title ?? base.title, colors: c.colors, industry: c.industry, industryGuessed: false, curated: true });
}

for (const slug of [...profiles.keys(), ...Object.keys(notes)]) if (!bySlug.has(slug)) throw new Error(`unknown brand in profiles/notes: ${slug}`);
for (const b of bySlug.values()) {
  const p = profiles.get(b.slug);
  if (p) Object.assign(b, { industry: p.industry, industryGuessed: false });
  b.about = p?.about ?? null;
  b.note = notes[b.slug] ?? null;
}

const brands = [...bySlug.values()].map((b) => ({ ...b, palette: [...new Set(b.colors.map((h) => h.toUpperCase()))].map(describe) }));

// Many brands share pure black, so equal distances are common. Break ties per brand instead of alphabetically,
// otherwise every black brand would list the same neighbours.
const hash = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// Nearest primary colours (CIEDE2000): `peers` inside the same industry, `similar` across all other brands.
for (const b of brands) {
  const lab = b.palette[0]._lab;
  const near = brands
    .filter((o) => o !== b)
    .map((o) => ({ slug: o.slug, industry: o.industry, d: Math.round(deltaE(lab, o.palette[0]._lab) * 10) / 10, tie: hash(b.slug + o.slug) }))
    .sort((x, y) => x.d - y.d || x.tie - y.tie);
  b.peers = b.industry === 'Other' ? [] : near.filter((x) => x.industry === b.industry).slice(0, 4).map((x) => [x.slug, x.d]);
  const peerSlugs = new Set(b.peers.map(([slug]) => slug));
  b.similar = near.filter((x) => !peerSlugs.has(x.slug)).slice(0, 8).map((x) => x.slug);
}

const out = brands
  .map(({ colors, palette, ...b }) => ({ ...b, palette: palette.map(({ _lab, ...p }) => p) }))
  .sort((a, b) => a.title.localeCompare(b.title, 'en'));

// Logo flag: true when simple-icons ships an SVG for this slug (served by src/pages/logos/[slug].svg.ts).
const iconsDir = join(root, 'node_modules/simple-icons/icons');
const customDir = join(root, 'src/logos'); // full-colour overrides
for (const b of out) {
  b.logoFull = existsSync(join(customDir, `${b.slug}.svg`));
  b.logo = b.logoFull || existsSync(join(iconsDir, `${b.slug}.svg`));
}
console.log(`logos: ${out.filter((b) => b.logo).length}`);

mkdirSync(join(root, 'src/data'), { recursive: true });
writeFileSync(join(root, 'src/data/brands.json'), JSON.stringify(out));

// Permanent brand numbers (position in the list), used by share links on /saved/. Append only: removing or reordering
// a line would make old links open other brands, so the slugs of deleted brands stay in the file.
const idsFile = join(root, 'src/data/brand-ids.json');
const ids = existsSync(idsFile) ? JSON.parse(readFileSync(idsFile, 'utf8')) : [];
const known = new Set(ids);
const added = out.filter((b) => !known.has(b.slug)).map((b) => b.slug);
if (added.length) writeFileSync(idsFile, `[\n${[...ids, ...added].map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
console.log(`new brand ids: ${added.length}`);

const count = (k) => out.reduce((m, b) => ((m[b[k]] = (m[b[k]] ?? 0) + 1), m), {});
console.log(`brands: ${out.length}, curated: ${out.filter((b) => b.curated).length}`);
console.log('industries:', count('industry'));
