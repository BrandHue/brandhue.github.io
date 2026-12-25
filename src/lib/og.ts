import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { fmt, type Brand } from './brands';

const nm = (p: string) => join(process.cwd(), 'node_modules', p);
const fonts = [
  { name: 'Grotesk', weight: 700 as const, style: 'normal' as const, data: readFileSync(nm('@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff')) },
  { name: 'Mono', weight: 700 as const, style: 'normal' as const, data: readFileSync(nm('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff')) },
  // Fallback for titles like "ŠKODA" and "Żabka"
  { name: 'GroteskExt', weight: 700 as const, style: 'normal' as const, data: readFileSync(nm('@fontsource/space-grotesk/files/space-grotesk-latin-ext-700-normal.woff')) },
];

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

function logoDataUri(b: Brand): string | null {
  if (!b.logo) return null;
  const custom = join(process.cwd(), 'src/logos', `${b.slug}.svg`);
  const svg = existsSync(custom)
    ? readFileSync(custom, 'utf8')
    : readFileSync(nm(`simple-icons/icons/${b.slug}.svg`), 'utf8').replace('<svg ', `<svg fill="#${b.palette[0].hex}" `);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export async function renderOg(opts: { title: string; subtitle: string; colors: string[]; logo?: string | null; size?: number }) {
  const size = opts.size ?? (opts.title.length > 18 ? 84 : opts.title.length > 11 ? 110 : 140);
  const tree = h('div', { width: 1200, height: 630, display: 'flex', flexDirection: 'column', background: '#f2efe6', fontFamily: 'Grotesk', color: '#0d0d0d' }, [
    h('div', { display: 'flex', flex: 1, padding: '48px 56px', justifyContent: 'space-between' }, [
      h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', maxWidth: opts.logo ? 820 : 1080 }, [
        h('div', { fontFamily: 'Mono', fontSize: 26, letterSpacing: 2 }, 'BRANDHUE'),
        h('div', { display: 'flex', flexDirection: 'column' }, [
          h('div', { fontSize: size, lineHeight: 0.95, letterSpacing: -3, textTransform: 'uppercase' }, opts.title),
          h('div', { fontFamily: 'Mono', fontSize: 28, marginTop: 20 }, opts.subtitle),
        ]),
      ]),
      opts.logo
        ? h('div', { display: 'flex', width: 220, height: 220, alignItems: 'center', justifyContent: 'center', background: '#fff', border: '6px solid #0d0d0d', boxShadow: '10px 10px 0 #0d0d0d' }, [
            { type: 'img', props: { src: opts.logo, width: 150, height: 150, style: { objectFit: 'contain' } } },
          ])
        : null,
    ]),
    h('div', { display: 'flex', height: 150, borderTop: '10px solid #0d0d0d' }, opts.colors.slice(0, 8).map((c) => h('div', { flex: 1, background: `#${c}` }))),
  ]);
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

export const brandOg = (b: Brand) =>
  renderOg({
    title: b.title,
    subtitle: b.palette.slice(0, 4).map((p) => `#${p.hex}`).join('  '),
    colors: b.palette.map((p) => p.hex),
    logo: logoDataUri(b),
  });

// White text wherever it reaches 3.5:1 (the text on these images is large), otherwise ink.
const textOn = ([r, g, b]: number[]) => {
  const [x, y, z] = [r, g, b].map((c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x + 0.7152 * y + 0.0722 * z > 0.25 ? '#0d0d0d' : '#fff';
};

/** Five tints and shades of a color, light to dark. Near-black gets only tints, near-white only shades. */
function shadesOf(rgb: number[]) {
  const light = (Math.max(...rgb) + Math.min(...rgb)) / 510;
  // Positive = share of white mixed in, negative = share of black.
  const steps = light < 0.15 ? [0.85, 0.7, 0.55, 0.4, 0.2] : light > 0.85 ? [-0.1, -0.25, -0.4, -0.6, -0.8] : [0.7, 0.35, -0.25, -0.5, -0.7];
  return steps.map((t) => rgb.map((c) => Math.round(t > 0 ? c + (255 - c) * t : c * (1 + t))));
}

/** Vertical 2:3 palette image for Pinterest. One-color brands also get a row of tints and shades. */
export async function renderPin(b: Brand) {
  const W = 1000, H = 1500, ink = '#0d0d0d';
  const line = `8px solid ${ink}`;
  const p = b.palette;
  const logo = logoDataUri(b);
  const longest = Math.max(...b.title.split(/\s+/).map((w) => w.length));
  const size = Math.min(b.title.length > 22 ? 64 : b.title.length > 12 ? 80 : 116, Math.floor((logo ? 680 : 880) / (longest * 0.68)));
  const n = p.length;

  const body = n === 1
    ? [
        h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '44px 52px', background: `#${p[0].hex}`, color: textOn(p[0].rgb) }, [
          h('div', { fontSize: 52 }, p[0].name),
          h('div', { display: 'flex', flexDirection: 'column', fontFamily: 'Mono' }, [
            h('div', { fontSize: 150, letterSpacing: -6, lineHeight: 1 }, `#${p[0].hex}`),
            h('div', { fontSize: 32, marginTop: 28 }, fmt.rgb(p[0])),
            h('div', { fontSize: 32, marginTop: 8 }, fmt.cmyk(p[0])),
          ]),
        ]),
        h('div', { display: 'flex', fontFamily: 'Mono', fontSize: 26, padding: '18px 52px', borderTop: line }, 'TINTS & SHADES'),
        h('div', { display: 'flex', height: 230, borderTop: line }, shadesOf(p[0].rgb).map((c) =>
          h('div', { display: 'flex', flex: 1, alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 22, fontFamily: 'Mono', fontSize: 30, background: `rgb(${c.join(',')})`, color: textOn(c) },
            `#${c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`))),
      ]
    : p.map((s, i) =>
        h('div', { display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: '0 52px', background: `#${s.hex}`, color: textOn(s.rgb), borderTop: i ? line : 'none' }, [
          h('div', { display: 'flex', flexDirection: 'column', maxWidth: 480 }, [
            h('div', { fontSize: n > 6 ? 32 : 42, lineHeight: 1.05 }, s.name),
            h('div', { fontFamily: 'Mono', fontSize: n > 6 ? 20 : 26, marginTop: n > 6 ? 4 : 12 }, fmt.rgb(s)),
          ]),
          h('div', { fontFamily: 'Mono', fontSize: n > 6 ? 48 : 76, letterSpacing: -3 }, `#${s.hex}`),
        ]));

  // The frame is padding, not a border: satori drops the right border here.
  const tree = h('div', { width: W, height: H, display: 'flex', padding: 8, background: ink }, h('div', { width: W - 16, display: 'flex', flexDirection: 'column', background: '#f2efe6', color: ink, fontFamily: 'Grotesk' }, [
    h('div', { display: 'flex', height: 290, padding: '0 52px', alignItems: 'center', justifyContent: 'space-between', borderBottom: line }, [
      h('div', { display: 'flex', flexDirection: 'column', maxWidth: logo ? 690 : 880 }, [
        h('div', { fontSize: size, lineHeight: 0.98, letterSpacing: -2, textTransform: 'uppercase' }, b.title),
        h('div', { fontFamily: 'Mono', fontSize: 28, marginTop: 18 }, n > 1 ? 'BRAND COLOR PALETTE' : 'BRAND COLOR'),
      ]),
      logo
        ? h('div', { display: 'flex', width: 160, height: 160, alignItems: 'center', justifyContent: 'center', background: '#fff', border: `6px solid ${ink}`, boxShadow: `8px 8px 0 ${ink}` }, [
            { type: 'img', props: { src: logo, width: 104, height: 104, style: { objectFit: 'contain' } } },
          ])
        : null,
    ]),
    h('div', { display: 'flex', flexDirection: 'column', flex: 1 }, body),
    h('div', { display: 'flex', justifyContent: 'space-between', padding: '24px 52px', background: ink, color: '#f2efe6', fontFamily: 'Mono', fontSize: 28 }, [
      h('div', {}, 'brandhue.xyz'),
      h('div', {}, 'Brand colors, decoded'),
    ]),
  ]));
  const svg = await satori(tree as any, { width: W, height: H, fonts });
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
}

/** Site path of a brand's Pinterest image. */
export const pinPath = (b: Brand) => `/palettes/${b.slug}-color-palette.png`;
