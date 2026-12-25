// Reads the open data of https://brandhue.xyz (described in https://brandhue.xyz/llms.txt) and searches it.
const SITE = process.env.BRANDHUE_URL ?? 'https://brandhue.xyz';
const HOUR = 60 * 60 * 1000;
const cache = new Map();

/** JSON from the site, kept for an hour. A failed request is not kept, so the next call tries again. */
function load(path) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < HOUR) return hit.data;
  const data = request(path);
  cache.set(path, { at: Date.now(), data });
  data.catch(() => cache.delete(path));
  return data;
}

async function request(path) {
  try {
    const res = await fetch(new URL(path, SITE), { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    const reason = e.cause?.code ?? e.message;
    throw new Error(`Could not read ${SITE}${path} (${reason}). Try again. If it keeps failing, tell the user that the colors could not be checked.`);
  }
}

export const allBrands = async () => (await load('/api/brands.json')).brands;
export const brandRecord = (slug) => load(`/api/brands/${slug}.json`);

const lower = (s) => s.trim().toLowerCase();
/** "Coca-Cola", "coca cola" and "CocaCola" are the same name, but "C", "C++" and "C#" are not. */
const key = (s) =>
  lower(s).normalize('NFKD').replace(/\+/g, 'plus').replace(/&/g, 'and').replace(/#/g, 'sharp').replace(/[^\p{L}\p{N}]/gu, '');
const names = (b) => [b.name, ...(b.aliases ?? [])];

/** Brands that go by exactly this name. More than one only when the spelling does not tell them apart. */
export function matchName(brands, text) {
  const rules = [
    (b) => lower(b.name) === lower(text),
    (b) => b.slug === lower(text),
    (b) => names(b).some((n) => lower(n) === lower(text)),
    (b) => key(text) !== '' && names(b).some((n) => key(n) === key(text)),
  ];
  for (const rule of rules) {
    const found = brands.filter(rule);
    if (found.length) return found;
  }
  return [];
}

/** Brands with this text in the name, best match first. */
export function searchName(brands, text) {
  const q = key(text);
  if (!q) return [];
  const score = (b) =>
    Math.min(...names(b).map((n) => {
      const k = key(n);
      if (k === q) return 0;
      if (k.startsWith(q)) return 1;
      if (lower(n).split(/[^\p{L}\p{N}]+/u).some((w) => key(w).startsWith(q))) return 2;
      return k.includes(q) ? 3 : Infinity;
    }));
  return brands
    .map((b) => ({ b, s: score(b) }))
    .filter((x) => x.s < Infinity)
    .sort((x, y) => x.s - y.s || x.b.name.length - y.b.name.length)
    .map((x) => x.b);
}

/** What to offer when there is no such brand: names with the text, then names with one of its words. */
export function suggest(brands, text) {
  const words = text.split(/\s+/).filter((w) => key(w).length > 2);
  return [...new Set([text, ...words].flatMap((t) => searchName(brands, t).slice(0, 5)))].slice(0, 8);
}

/** "#abc", "abc" and "#AABBCC" become "#AABBCC". */
export function normalizeHex(text) {
  const h = text.trim().replace(/^#/, '').toUpperCase();
  return `#${h.length === 3 ? [...h].map((c) => c + c).join('') : h}`;
}

// OKLab: distances in it are close to what the eye sees. https://bottosson.github.io/posts/oklab/
function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Every brand with its color closest to this one, nearest first. distance: 0 is the same color, 100 is black to white. */
export function nearestBrands(brands, hex) {
  const target = oklab(hex);
  return brands
    .map((brand) => {
      const [color, distance] = brand.colors
        .map((c) => [c, Math.round(Math.hypot(...oklab(c).map((v, i) => v - target[i])) * 1000) / 10])
        .sort((a, b) => a[1] - b[1])[0];
      return { brand, color, distance: color === hex ? 0 : Math.max(distance, 0.1) };
    })
    .sort((a, b) => a.distance - b.distance);
}
