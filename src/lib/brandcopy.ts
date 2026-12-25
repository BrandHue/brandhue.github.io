// Extra text for the ~200 best-known brands: how to use the colors, matching colors,
// print notes and rivals. Every number comes from the brand's own palette data.
import { brands, bySlug, industries, displayName, industryLabel, tone, type Brand, type Swatch } from './brands';

// The best-known brands on the site, picked by hand: curated palettes, brands with a sourced
// note, and household names across cars, tech, retail, travel, media and games.
const TOP_EXTRA = `toyota honda ford volkswagen hyundai kia nissan mazda renault fiat jeep bentley rollsroyce astonmartin
mclaren bugatti lidl tesco carrefour zara uniqlo sony panasonic siemens bosch dell hp lenovo asus amd qualcomm huawei
xiaomi motorola zoom notion trello atlassian github docker react nodedotjs typescript googlechrome safari opera
bookingdotcom expedia tripadvisor vimeo soundcloud tumblr medium wordpress wix vercel cloudflare anthropic mozilla hbo
revolut klarna deliveroo doordash ryanair emirates fifa f1 android gmail googlemaps applemusic messenger signal wechat
stackoverflow steam ea ubisoft roblox etsy`.split(/\s+/);
export const TOP = new Set([...brands.filter((b) => b.curated || b.note).map((b) => b.slug), ...TOP_EXTRA.filter((s) => bySlug.has(s))]);

// ---------- color math ----------
const clamp = (v: number, a = 0, b = 100) => Math.min(b, Math.max(a, v));
function hslToHex(h: number, s: number, l: number) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const rgbOf = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const mix = (hex: string, to: number, t: number) => rgbOf(hex).map((c) => Math.round(c + (to - c) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (hex: string) => { const [r, g, b] = rgbOf(hex); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export function ratio(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
}
function lab(hex: string) {
  const [R, G, B] = rgbOf(hex).map(lin);
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047);
  const y = f(R * 0.2126 + G * 0.7152 + B * 0.0722);
  const z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function deltaE(p: number[], q: number[]) {
  const [L1, a1, b1] = p, [L2, a2, b2] = q;
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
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
const labs = new Map(brands.map((b) => [b.slug, lab(b.palette[0].hex)]));

// ---------- words ----------
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const HUES = ['red', 'red-orange', 'orange', 'amber', 'yellow', 'lime', 'chartreuse', 'green', 'green', 'green', 'spring green', 'teal', 'cyan', 'sky blue', 'azure', 'blue', 'blue', 'indigo', 'violet', 'purple', 'magenta', 'pink', 'rose', 'crimson'];
const hueName = (h: number) => HUES[Math.round((((h % 360) + 360) % 360) / 15) % 24];
const neutral = (s: Swatch) => s.hsl[1] < 12 || s.family === 'black' || s.family === 'white' || s.family === 'gray';
const n0 = (n: number) => n.toLocaleString('en');
const an = (w: string) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
/** Possessive: "McDonald's" stays as it is, "Adidas" becomes "Adidas'". */
export const poss = (name: string) => (/'s$/i.test(name) ? name : /s$/i.test(name) ? `${name}'` : `${name}'s`);

export type Harmony = { label: string; hint: string; colors: string[] };
export type Guide = { paragraphs: { h: string; p: string[] }[]; harmonies: Harmony[]; faq: { q: string; a: string }[] };

function anatomy(b: Brand, s: Swatch): string {
  const [h, sat, l] = s.hsl;
  if (neutral(s)) {
    return `#${s.hex} is a neutral: its saturation is only ${sat}%, so it carries no real hue and reads as ${tone(s)}. Neutral brand colors put the weight on shape, type and photography instead of color, which suits brands that want the product, not the palette, to do the talking.`;
  }
  const warm = h < 75 || h >= 330 ? 'warm' : h >= 150 && h < 300 ? 'cool' : 'in-between';
  const satWord = sat >= 85 ? 'fully saturated' : sat >= 60 ? 'strongly saturated' : sat >= 35 ? 'moderately saturated' : 'muted, greyed-down';
  const lWord = l >= 70 ? 'light' : l >= 45 ? 'mid-light' : l >= 30 ? 'mid-dark' : 'dark';
  return `On the color wheel #${s.hex} sits at ${h}°, in the ${hueName(h)} zone, which makes it a ${warm === 'in-between' ? 'color between warm and cool' : `${warm} color`}. With ${sat}% saturation it is ${satWord}, and at ${l}% lightness it is a ${lWord} shade${sat >= 85 && l >= 40 && l <= 60 ? ', about as intense as a screen color gets' : ''}. ${poss(b.title)} RGB value is ${s.rgb.join(', ')}: ${dominant(s)}.`;
}
function dominant(s: Swatch) {
  const [r, g, bl] = s.rgb;
  const names = ['red', 'green', 'blue'];
  const order = [r, g, bl].map((v, i) => [v, names[i]] as const).sort((a, c) => c[0] - a[0]);
  if (order[0][0] - order[2][0] < 30) return 'the three channels are nearly equal';
  if (order[1][0] > order[0][0] * 0.75) return `${order[0][1]} and ${order[1][1]} do most of the work, with little ${order[2][1]}`;
  return `${order[0][1]} dominates, with ${order[1][1]} at ${Math.round((order[1][0] / 255) * 100)}% and ${order[2][1]} at ${Math.round((order[2][0] / 255) * 100)}%`;
}

function print(b: Brand, s: Swatch): string {
  const [c, m, y, k] = s.cmyk;
  const ink = c + m + y + k;
  const d = s.pantone.deltaE;
  const match = d < 1.5 ? `a near-exact match (ΔE ${d}), so most people will not see a difference`
    : d < 3 ? `a close match (ΔE ${d}): the difference shows only side by side`
    : d < 6 ? `a visible but small step away (ΔE ${d}), fine for drafts but worth checking against a printed swatch`
    : `noticeably different (ΔE ${d}), which usually means the screen color sits outside what standard inks can reach`;
  const vivid = s.hsl[1] >= 85 && s.hsl[2] >= 35 && s.hsl[2] <= 65 && !neutral(s);
  if (neutral(s) && s.hsl[2] > 92) return `White is not printed at all: it is the paper. On colored stock or packaging, ${b.title} white needs an opaque white ink, and the nearest Pantone in our set, ${s.pantone.code}, is ΔE ${d} away.`;
  if (neutral(s) && s.hsl[2] < 8) return `In print, #${s.hex} becomes process black, C${c} M${m} Y${y} K${k}. Large black areas look deeper as a rich black, for example C60 M40 Y40 K100, while small text should stay pure K so it does not blur when the plates shift. The nearest Pantone in our set, ${s.pantone.code}, is ΔE ${d} away.`;
  let out = `For print, the straight conversion of #${s.hex} is C${c} M${m} Y${y} K${k}, a total ink coverage of ${ink}%. `;
  out += ink > 300 ? 'That is above the 300% most printers accept on coated paper, so ask for a profile-based conversion. ' : '';
  out += `The nearest Pantone, ${s.pantone.code}, is ${match}.`;
  out += vivid && d >= 3 ? ` Very saturated screen colors like this one often look duller on paper, so ${b.title} materials are best proofed before a large run.` : '';
  return out;
}

function harmonies(s: Swatch): Harmony[] {
  const [h, sat, l] = s.hsl;
  const steps = s.hsl[2] < 15 ? [0, 0.2, 0.4, 0.6, 0.85].map((t) => mix(s.hex, 255, t)) // black only gets lighter
    : s.hsl[2] > 90 ? [0.75, 0.5, 0.25, 0.1, 0].map((t) => mix(s.hex, 0, t)) // white only gets darker
    : [mix(s.hex, 0, 0.5), mix(s.hex, 0, 0.25), s.hex, mix(s.hex, 255, 0.4), mix(s.hex, 255, 0.75)];
  const tints: Harmony = { label: 'Tints and shades', hint: 'Lighter and darker steps of the same color, for hover states, backgrounds and borders.', colors: steps };
  if (neutral(s)) return [tints];
  const S = clamp(sat, 25), L = clamp(l, 25, 70);
  return [
    { label: 'Complementary', hint: 'The opposite side of the wheel: the strongest contrast, best used sparingly for calls to action.', colors: [s.hex, hslToHex(h + 180, S, L)] },
    { label: 'Analogous', hint: 'Neighbors on the wheel: calm, related colors for charts and illustrations.', colors: [hslToHex(h - 30, S, L), s.hex, hslToHex(h + 30, S, L)] },
    { label: 'Triadic', hint: 'Three colors spaced evenly around the wheel: lively, but let one lead.', colors: [s.hex, hslToHex(h + 120, S, L), hslToHex(h + 240, S, L)] },
    tints,
  ];
}

function pairing(b: Brand, s: Swatch, H: Harmony[]): string {
  if (neutral(s)) {
    return `Because #${s.hex} has no hue of its own, any accent can sit next to it. The tints and shades below give ${b.title} a full neutral scale for backgrounds, dividers and disabled states without bringing in a new color.`;
  }
  const comp = H[0].colors[1];
  const tint = H.at(-1)!.colors[4];
  const r = ratio(s.hex, tint);
  return `The complementary color of #${s.hex} is #${comp}, ${an(hueName(s.hsl[0] + 180))} ${hueName(s.hsl[0] + 180)} shade from the opposite side of the wheel; it makes buttons and badges stand out against ${poss(b.title)} main color. The palest tint, #${tint}, works as a page or card background${r >= 4.5 ? `, and #${s.hex} text on it still reaches ${r}:1, enough for body copy` : r >= 3 ? `; #${s.hex} on it reaches ${r}:1, enough for headings but not for small text` : `, but #${s.hex} on top of it reaches only ${r}:1, so use a darker shade for text there`}. These harmonies are calculated from the hex value, not taken from ${poss(b.title)} guidelines.`;
}

function palettePairs(b: Brand): string | null {
  const p = b.palette;
  if (p.length < 2) return null;
  const pairs: [Swatch, Swatch, number][] = [];
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) pairs.push([p[i], p[j], ratio(p[i].hex, p[j].hex)]);
  pairs.sort((x, y) => y[2] - x[2]);
  const ok = pairs.filter(([, , r]) => r >= 4.5);
  const [a, c, r] = pairs[0];
  const worst = pairs.at(-1)!;
  let out = `Inside the palette, the strongest pair is #${a.hex} with #${c.hex} at ${r}:1${r >= 4.5 ? ', safe for text in either direction' : ', which is not enough for small text, so bring in white or black for copy'}. `;
  if (pairs.length === 1) return out.trim();
  out += ok.length > 1 ? `${ok.length} of the ${pairs.length} possible pairs pass the 4.5:1 level for body text. ` : ok.length === 1 ? `It is the only one of the ${pairs.length} possible pairs that passes 4.5:1 for body text. ` : `None of the ${pairs.length} possible pairs reaches 4.5:1 for body text. `;
  if (worst[2] < 1.6) out += `#${worst[0].hex} and #${worst[1].hex} are almost the same brightness (${worst[2]}:1), so they should sit side by side as color blocks, never as text on each other.`;
  return out.trim();
}

function rivals(b: Brand, s: Swatch): string {
  const me = labs.get(b.slug)!;
  const near = brands.filter((o) => o !== b).map((o) => [o, deltaE(me, labs.get(o.slug)!)] as const);
  const fame = (o: Brand) => (TOP.has(o.slug) ? 0 : 1);
  const twins = near.filter(([o]) => o.palette[0].hex === s.hex).sort((x, y) => fame(x[0]) - fame(y[0]));
  const close = near.filter(([, d]) => d < 5).length;
  const ind = industries.find((i) => i.name === b.industry);
  let out = twins.length
    ? `Across all ${n0(brands.length)} brands on BrandHue, ${twins.length === 1 ? `one other brand, ${displayName(twins[0][0])}, leads with exactly #${s.hex}` : `${twins.length} other brands lead with exactly #${s.hex}, among them ${list(twins.slice(0, 3).map(([o]) => displayName(o)))}`}, and ${n0(close)} lead with a color within ΔE 5 of it. `
    : `No other brand among the ${n0(brands.length)} on BrandHue leads with exactly #${s.hex}, though ${close === 0 ? 'none comes within ΔE 5 of it either, which makes it unusually distinctive' : `${n0(close)} lead with a color within ΔE 5, close enough to be confused at a glance`}. `;
  if (ind && b.industry !== 'Other') {
    const others = ind.brands.filter((o) => o !== b).map((o) => [o, deltaE(me, labs.get(o.slug)!)] as const).sort((x, y) => fame(x[0]) - fame(y[0]) || y[1] - x[1]);
    const far = others[0];
    if (far) out += `${TOP.has(far[0].slug) ? `Among the best-known ${industryLabel(ind.name)} brands, the lead color furthest` : `In ${industryLabel(ind.name)}, the lead color furthest`} from ${poss(b.title)} belongs to ${displayName(far[0])} with #${far[0].palette[0].hex} (ΔE ${Math.round(far[1])}), a useful reference if you need two logos in this field to stay apart on one slide.`;
  }
  return out.trim();
}

export function brandGuide(b: Brand): Guide | null {
  if (!TOP.has(b.slug)) return null;
  const s = b.palette[0];
  const H = harmonies(s);
  const paragraphs = [
    { h: `Inside #${s.hex}`, p: [anatomy(b, s), print(b, s)] },
    { h: 'Colors that go with it', p: [pairing(b, s, H), palettePairs(b)].filter(Boolean) as string[] },
    { h: 'How it compares', p: [rivals(b, s)] },
  ];
  const comp = neutral(s) ? null : H[0].colors[1];
  const faq = [
    {
      q: `What colors go with ${poss(b.title)} #${s.hex}?`,
      a: comp
        ? `The complementary color is #${comp}. Analogous colors are #${H[1].colors[0]} and #${H[1].colors[2]}, and a triadic scheme adds #${H[2].colors[1]} and #${H[2].colors[2]}. For backgrounds, the tint #${H[3].colors[4]} keeps the page in the same color family.`
        : `#${s.hex} is a neutral, so it pairs with almost any accent color. Its tints and shades, from #${H[0].colors[0]} to #${H[0].colors[4]}, make a matching neutral scale.`,
    },
    {
      q: `What is the CMYK code for ${b.title}?`,
      a: `A straight conversion of #${s.hex} gives C${s.cmyk[0]} M${s.cmyk[1]} Y${s.cmyk[2]} K${s.cmyk[3]}. The nearest Pantone is ${s.pantone.code} (ΔE ${s.pantone.deltaE}). For professional print, use the values from ${poss(b.title)} brand guidelines or a profile-based conversion.`,
    },
  ];
  return { paragraphs, harmonies: H, faq };
}
