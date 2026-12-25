// What the visitor saved: brand palettes and single colors. Kept in localStorage, shown on /saved/,
// shared as /saved/#b=<brand codes>&c=HEX<code>.HEX (the code says which brand a color came from). Browser only.
import { decodeIds, encodeId } from './codes';
import { FORMATS, type ExportBrand } from './formats';
import { toast } from './toast';

/** colors: "1DB954.spotify", or "1DB954" when it has no brand. Unique by hex. */
export type Saved = { brands: string[]; colors: string[] };
export type ResolvedColor = { hex: string; from?: ExportBrand };
export type Resolved = { brands: ExportBrand[]; colors: ResolvedColor[] };

const KEYS = { brands: 'brandhue:collection', colors: 'brandhue:colors' } as const;
const EVENT = 'saved:change';
export const hexOf = (entry: string) => entry.split('.')[0];

const strings = (list: unknown) => (Array.isArray(list) ? list.filter((s): s is string => typeof s === 'string') : []);
function clean(brands: unknown, colors: unknown): Saved {
  const byHex = new Map<string, string>();
  for (const c of strings(colors)) if (/^[0-9A-F]{6}(\.[a-z0-9_]+)?$/.test(c) && !byHex.has(hexOf(c))) byHex.set(hexOf(c), c);
  return { brands: [...new Set(strings(brands).filter((s) => /^[a-z0-9_]+$/.test(s)))], colors: [...byHex.values()] };
}
function read(): Saved {
  const get = (key: string) => { try { return JSON.parse(localStorage.getItem(key) ?? '[]'); } catch { return []; } };
  return clean(get(KEYS.brands), get(KEYS.colors));
}
let state = read();
let stored = true;
let before: Saved | null = null; // the list before the last removal, for Undo

const changed = () => document.dispatchEvent(new Event(EVENT));
function save(next: Saved) {
  state = next;
  try {
    localStorage.setItem(KEYS.brands, JSON.stringify(state.brands));
    localStorage.setItem(KEYS.colors, JSON.stringify(state.colors));
  } catch { stored = false; /* storage blocked: keep the list for this visit */ }
  changed();
}
/** Another tab may have changed the list while this one was in the background. */
const sync = () => { if (stored) state = read(); };

export const saved = () => state;
export const count = (s: Saved) => s.brands.length + s.colors.length;
export const canUndo = () => before !== null;

export function toggleBrand(slug: string) {
  sync();
  const on = state.brands.includes(slug);
  before = on ? state : null;
  save({ ...state, brands: on ? state.brands.filter((s) => s !== slug) : [...state.brands, slug] });
}
export function toggleColor(entry: string) {
  sync();
  const hex = hexOf(entry);
  const on = state.colors.some((c) => hexOf(c) === hex);
  before = on ? state : null;
  save({ ...state, colors: on ? state.colors.filter((c) => hexOf(c) !== hex) : [...state.colors, entry] });
}
export function add(more: Saved) {
  sync();
  before = null;
  save(clean([...state.brands, ...more.brands], [...state.colors, ...more.colors]));
}
export function clear() { sync(); before = state; save({ brands: [], colors: [] }); }
export function undo() { if (!before) return; const back = before; before = null; save(back); }
export function dropUndo() { before = null; changed(); }
export const onChange = (fn: () => void) => document.addEventListener(EVENT, fn);
addEventListener('storage', (e) => {
  if (e.key !== null && !Object.values<string>(KEYS).includes(e.key)) return;
  state = read();
  changed();
});

/** Sync every save button inside root: data-pick="slug" for a palette, data-pick-color="HEX.slug" for a color. */
export function paint(root: ParentNode = document) {
  const brands = new Set(state.brands);
  const colors = new Set(state.colors.map(hexOf));
  root.querySelectorAll<HTMLElement>('[data-pick], [data-pick-color]').forEach((b) => {
    const on = String(b.dataset.pick ? brands.has(b.dataset.pick) : colors.has(hexOf(b.dataset.pickColor!)));
    if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
  });
}

const plural = (n: number, one: string) => `${n.toLocaleString('en')} ${n === 1 ? one : `${one}s`}`;
export const countLabel = (brands: number, colors: number) =>
  [brands && plural(brands, 'palette'), colors && plural(colors, 'color')].filter(Boolean).join(' · ');

export async function copyText(value: string, message: string) {
  try { await navigator.clipboard.writeText(value); toast(message); } catch { toast('Copy failed. Try again.'); }
}

type Row = [slug: string, title: string, industry: string, hexes: string[], aliases: string[], id: number];
type Entry = ExportBrand & { id: number };
let index: Promise<Map<string, Entry>> | undefined;
function loadIndex() {
  index ??= fetch('/search.json')
    .then((r) => { if (!r.ok) throw new Error(`search.json: ${r.status}`); return r.json() as Promise<Row[]>; })
    .then((rows) => new Map(rows.map(([slug, title, industry, hexes, , id]) => [slug, { slug, title, industry, hexes, id }])));
  index.catch(() => (index = undefined)); // let the next call try again
  return index;
}
/** Full data for a saved list, in order. Unknown brands are skipped; colors do not need their brand to exist. */
export async function resolve(s: Saved): Promise<Resolved> {
  if (!count(s)) return { brands: [], colors: [] };
  const map = await loadIndex();
  return {
    brands: s.brands.flatMap((slug) => map.get(slug) ?? []),
    colors: s.colors.map((c) => ({ hex: hexOf(c), from: map.get(c.split('.')[1]) })),
  };
}
/** Copies a link to the list. Brands are written as short permanent codes, so 100 of them take 200 characters. */
export async function copyLink(s: Saved) {
  let map: Map<string, Entry>;
  try { map = await loadIndex(); } catch { toast('Copy failed. Check your connection.'); return; }
  const code = (slug: string) => { const b = map.get(slug); return b ? encodeId(b.id) : ''; };
  const b = s.brands.map(code).join('');
  const c = s.colors.map((x) => hexOf(x) + code(x.split('.')[1])).join('.');
  await copyText(`${location.origin}/saved/#${[b && `b=${b}`, c && `c=${c}`].filter(Boolean).join('&')}`, 'Link copied');
}
export const isShareLink = () => /^#[bc]=./.test(location.hash);
/** The list from a share link. Codes of brands that no longer exist are skipped. */
export async function fromLink(): Promise<Saved> {
  const p = new URLSearchParams(location.hash.slice(1));
  const slugs = new Map([...(await loadIndex()).values()].map((b) => [b.id, b.slug]));
  const names = (run: string) => decodeIds(run).flatMap((id) => slugs.get(id) ?? []);
  const colors = (p.get('c') ?? '').split('.').map((x) => [x.slice(0, 6).toUpperCase(), ...names(x.slice(6)).slice(0, 1)].join('.'));
  return clean(names(p.get('b') ?? ''), colors);
}

/** Single colors go into the files as one more group, named by hex so the names never shift. */
export const forExport = ({ brands, colors }: Resolved): ExportBrand[] =>
  colors.length
    ? [...brands, { slug: 'saved', title: 'Saved colors', industry: '', hexes: colors.map((c) => c.hex), names: colors.map((c) => c.hex.toLowerCase()) }]
    : brands;

export async function download(formatId: string, s: Saved) {
  const format = FORMATS.find((f) => f.id === formatId)!;
  let data: Resolved;
  try { data = await resolve(s); } catch { toast('Download failed. Check your connection.'); return; }
  const items = forExport(data);
  if (!items.length) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([format.render(items)], { type: format.mime }));
  a.download = `brandhue-${items.length === 1 ? items[0].slug : 'saved'}-${format.file}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`${format.label}: ${countLabel(data.brands.length, data.colors.length)}`);
}
