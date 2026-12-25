// Export formats, shared by brand pages, /saved/ (browser) and /downloads/ (build). No Node or DOM APIs here.
/** names: what to call each color instead of primary, 2, 3... */
export type ExportBrand = { slug: string; title: string; industry: string; hexes: string[]; names?: string[] };
export type Format = {
  id: string;
  label: string;
  /** File name suffix, e.g. "variables.css" */
  file: string;
  mime: string;
  hint: string;
  render: (brands: ExportBrand[]) => string | Uint8Array<ArrayBuffer>;
};

const role = (b: ExportBrand, i: number) => b.names?.[i] ?? (i === 0 ? 'primary' : String(i + 1));
const key = (b: ExportBrand, i: number) => `${b.slug}-${role(b, i)}`;
// Sass and Stylus variables cannot start with a digit (1password -> _1password).
const safeKey = (b: ExportBrand, i: number) => key(b, i).replace(/^(?=\d)/, '_');
const lines = (brands: ExportBrand[], line: (b: ExportBrand, hex: string, i: number) => string) =>
  brands.flatMap((b) => b.hexes.map((h, i) => line(b, h, i))).join('\n');
const rgb = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** Adobe Swatch Exchange: one group per brand, RGB global swatches. */
export function toAse(brands: ExportBrand[]) {
  const bytes: number[] = [];
  const u16 = (n: number) => bytes.push((n >> 8) & 255, n & 255);
  const u32 = (n: number) => { u16(n >>> 16); u16(n & 0xffff); };
  const f32 = new DataView(new ArrayBuffer(4));
  const float = (n: number) => { f32.setFloat32(0, n); u32(f32.getUint32(0)); };
  // Names are UTF-16BE, zero-terminated, with the length counted in 16-bit units.
  const name = (s: string) => { u16(s.length + 1); for (let i = 0; i < s.length; i++) u16(s.charCodeAt(i)); u16(0); };
  const nameSize = (s: string) => 2 + (s.length + 1) * 2;

  bytes.push(0x41, 0x53, 0x45, 0x46); // "ASEF"
  u16(1); u16(0);
  u32(brands.reduce((n, b) => n + b.hexes.length + 2, 0));
  for (const b of brands) {
    u16(0xc001); u32(nameSize(b.title)); name(b.title);
    for (const hex of b.hexes) {
      const label = `${b.title} #${hex}`;
      u16(0x0001); u32(nameSize(label) + 4 + 12 + 2); name(label);
      bytes.push(0x52, 0x47, 0x42, 0x20); // "RGB "
      rgb(hex).forEach((c) => float(c / 255));
      u16(0);
    }
    u16(0xc002); u32(0);
  }
  return new Uint8Array(bytes);
}

export const toCss = (brands: ExportBrand[]) => `:root {\n${lines(brands, (b, h, i) => `  --${key(b, i)}: #${h};`)}\n}`;
export const toScss = (brands: ExportBrand[]) => lines(brands, (b, h, i) => `$${safeKey(b, i)}: #${h};`);
export const toLess = (brands: ExportBrand[]) => lines(brands, (b, h, i) => `@${key(b, i)}: #${h};`);
export const toStylus = (brands: ExportBrand[]) => lines(brands, (b, h, i) => `$${safeKey(b, i)} = #${h}`);
export const toTailwind = (brands: ExportBrand[]) =>
  `// tailwind.config.js\nexport default {\n  theme: {\n    extend: {\n      colors: {\n${brands
    .map((b) => `        '${b.slug}': {\n${b.hexes.map((h, i) => `          ${i === 0 && !b.names ? 'DEFAULT' : `'${b.names?.[i] ?? i + 1}'`}: '#${h}',`).join('\n')}\n        },`)
    .join('\n')}\n      },\n    },\n  },\n};`;
export const toJson = (brands: ExportBrand[]) =>
  JSON.stringify(brands.map((b) => ({ brand: b.title, slug: b.slug, industry: b.industry, colors: b.hexes.map((h) => `#${h}`) })), null, 2);
export const toFigma = (brands: ExportBrand[]) =>
  JSON.stringify(
    // Slugs such as "1001" would be reordered as object keys, which is harmless here.
    Object.fromEntries(brands.map((b) => [b.slug, Object.fromEntries(b.hexes.map((h, i) => [role(b, i), { $type: 'color', $value: `#${h}` }]))])),
    null,
    2,
  );
export const toCsv = (brands: ExportBrand[]) =>
  `Brand,Industry,Color,HEX,R,G,B\n${lines(brands, (b, h, i) => [csvCell(b.title), csvCell(b.industry), role(b, i), `#${h}`, ...rgb(h)].join(','))}`;

const text = (fn: (b: ExportBrand[]) => string) => (b: ExportBrand[]) => `${fn(b)}\n`;
export const FORMATS: Format[] = [
  { id: 'ase', label: 'ASE (Adobe)', file: 'colors.ase', mime: 'application/octet-stream', hint: 'Swatches for Photoshop, Illustrator and InDesign', render: toAse },
  { id: 'css', label: 'CSS', file: 'colors.css', mime: 'text/css', hint: 'Custom properties on :root', render: text(toCss) },
  { id: 'scss', label: 'SCSS', file: 'colors.scss', mime: 'text/x-scss', hint: 'Sass variables', render: text(toScss) },
  { id: 'less', label: 'LESS', file: 'colors.less', mime: 'text/x-less', hint: 'Less variables', render: text(toLess) },
  { id: 'stylus', label: 'Stylus', file: 'colors.styl', mime: 'text/x-styl', hint: 'Stylus variables', render: text(toStylus) },
  { id: 'tailwind', label: 'Tailwind', file: 'tailwind.config.js', mime: 'text/javascript', hint: 'Theme colors for tailwind.config.js', render: text(toTailwind) },
  { id: 'figma', label: 'Figma tokens', file: 'tokens.json', mime: 'application/json', hint: 'Design tokens for Figma plugins', render: text(toFigma) },
  { id: 'json', label: 'JSON', file: 'colors.json', mime: 'application/json', hint: 'Plain data for scripts and apps', render: text(toJson) },
  { id: 'csv', label: 'CSV', file: 'colors.csv', mime: 'text/csv', hint: 'Table for Excel and Google Sheets', render: text(toCsv) },
];
