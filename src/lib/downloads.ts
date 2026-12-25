import { brands, displayName, type Brand } from './brands';
import { FORMATS, type ExportBrand } from './formats';

export const forExport = (b: Brand): ExportBrand => ({ slug: b.slug, title: displayName(b), industry: b.industry, hexes: b.palette.map((p) => p.hex) });

/**
 * Every brand in every format, served as /downloads/<name>.
 * Each format needs its own file in src/pages/downloads/ with the full name: with trailingSlash "always", `astro dev`
 * answers 404 to a file URL whose route has no literal extension, such as [file].ts.
 */
const all = brands.map(forExport);
export const allDownloads = FORMATS.map((f) => {
  const body = f.render(all);
  const bytes = typeof body === 'string' ? new TextEncoder().encode(body).length : body.length;
  return { id: f.id, label: f.label, hint: f.hint, mime: f.mime, body, size: `${Math.round(bytes / 1024)} KB`, name: `brandhue-all-${f.file}` };
});

export function serveAll(id: string) {
  const d = allDownloads.find((x) => x.id === id)!;
  return new Response(d.body, { headers: { 'Content-Type': d.mime } });
}
