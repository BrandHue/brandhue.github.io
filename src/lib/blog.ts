import { getCollection, type CollectionEntry } from 'astro:content';
import { brands, families, industries, industryLabel, leadFamilies } from './brands';

export type Post = CollectionEntry<'blog'>;

let cache: Promise<Post[]> | undefined;
/** Published posts, newest first. Drafts are visible only in the dev server. */
export const getPosts = () => {
  const load = async () =>
    (await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft)).sort(
      (a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id),
    );
  return import.meta.env.DEV ? load() : (cache ??= load());
};

export const postUrl = (p: Post) => `/blog/${p.id}/`;
export const postOg = (p: Post) => `page-blog-${p.id}`;
export const readingTime = (p: Post) => Math.max(1, Math.round((p.body ?? '').split(/\s+/).length / 220));
export const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Numbers quoted in posts. Computed from brands.json, so articles and brand pages never disagree. */
const total = brands.length;
const lead = brands.map((b) => b.palette[0]);
const count = (test: (s: (typeof lead)[number]) => boolean) => lead.filter(test).length;
const pct = (n: number, of = total) => `${Math.round((n / of) * 100)}%`;
const num = (n: number) => n.toLocaleString('en');
const google = count((s) => s.hex === '4285F4');
const ranked = leadFamilies(brands);
const big = industries.filter((i) => i.brands.length >= 20);
const ledBy = (f: string) => big.filter((i) => { const [a, b] = leadFamilies(i.brands); return a[0] === f && a[1] > (b?.[1] ?? 0); });
const deltas = lead.map((s) => s.pantone.deltaE).sort((a, b) => a - b);

export const stats = {
  total: num(total),
  ranked,
  familyNames: families.map((f) => f.name),
  family: (f: string) => num(count((s) => s.family === f)),
  familyPct: (f: string) => pct(count((s) => s.family === f)),
  hex: (h: string) => num(count((s) => s.hex === h)),
  bluePctWithoutGoogle: pct(count((s) => s.family === 'blue') - google, total - google),
  bigIndustries: big,
  ledBy: (f: string) => ledBy(f).length,
  inIndustry: (name: string, f: string) => {
    const l = industries.find((i) => i.name === name)!.brands;
    return pct(l.filter((b) => b.palette[0].family === f).length, l.length);
  },
  whiteAA: num(count((s) => s.contrast.white >= 4.5)),
  whiteAAPct: pct(count((s) => s.contrast.white >= 4.5)),
  blackAAPct: pct(count((s) => s.contrast.black >= 4.5)),
  blackBetterPct: pct(count((s) => s.contrast.black > s.contrast.white)),
  whiteFail: num(count((s) => s.contrast.white < 4.5)),
  both: num(count((s) => s.contrast.white >= 4.5 && s.contrast.black >= 4.5)),
  neither: num(count((s) => s.contrast.white < 4.5 && s.contrast.black < 4.5)),
  pantoneMedian: deltas[Math.floor(deltas.length / 2)],
  pantoneClosePct: pct(deltas.filter((d) => d <= 2).length),
  label: industryLabel,
  pct,
};
