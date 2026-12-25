// Text for the home page. Figures are computed from the brand data so they stay true after `npm run data`.
import { brands, industries, families, industryLabel } from './brands';
import { familyHex, type Bar } from './hubcopy';

const n0 = (n: number) => n.toLocaleString('en');
const pct = (a: number, b: number) => Math.round((a / b) * 100);

export function homeCopy() {
  const total = brands.length;
  const lead = new Map<string, number>();
  for (const b of brands) lead.set(b.palette[0].family, (lead.get(b.palette[0].family) ?? 0) + 1);
  const ranked = [...lead].sort((a, b) => b[1] - a[1]);
  const [first, second, third] = ranked;
  const rarest = ranked.at(-1)!;
  const curated = brands.filter((b) => b.curated).length;
  const sourced = brands.filter((b) => b.source || b.guidelines).length;
  const guidelines = brands.filter((b) => b.guidelines).length;
  const close = brands.filter((b) => b.palette[0].pantone.deltaE < 2).length;
  const big = industries.filter((i) => i.brands.length >= 20);
  const topIn = (fam: string) =>
    big.map((i) => [i, pct(i.brands.filter((b) => b.palette[0].family === fam).length, i.brands.length)] as const).sort((a, b) => b[1] - a[1])[0];
  const [blueInd, bluePct] = topIn(first[0]);
  const [redInd, redPct] = topIn('red');

  const sections = [
    {
      h: 'What BrandHue is',
      p: [
        `BrandHue is a free reference of brand colors. It lists the palettes of ${n0(total)} brands, from household names like Coca-Cola, Google and IKEA to developer tools, airlines, banks and open-source projects, sorted into ${industries.length} industries and ${families.length} color families.`,
        `Every brand page gives each color in HEX, RGB, HSL and CMYK, the nearest Pantone match, WCAG contrast results against white and black, the logo as SVG and PNG where one is available, and ready-to-paste snippets for CSS, SCSS, Tailwind, JSON and Figma tokens. For the best-known brands it also suggests matching colors, explains how the color behaves in print and compares it with rivals.`,
      ],
    },
    {
      h: 'Where the colors come from',
      p: [
        `Most hex values come from Simple Icons, an open (CC0) collection of brand icons in which each color is taken from the brand's own guidelines or website. ${n0(sourced)} brands link to the page their color was taken from, ${n0(guidelines)} of them to official brand guidelines. ${curated} brands with well-known multi-color identities, such as Google, Microsoft and McDonald's, have full palettes added by hand.`,
        `Pantone codes are never official here. BrandHue calculates the closest of 907 Pantone approximations with the CIEDE2000 formula and prints the distance (ΔE) next to it: under 2 is hard to see, above 5 is a clear difference. ${pct(close, total)}% of lead colors have a Pantone match within ΔE 2. For print, always check the brand's own guidelines.`,
      ],
    },
    {
      h: 'What the data shows',
      p: [
        `${cap(first[0])} is the most common lead color by far: ${n0(first[1])} brands (${pct(first[1], total)}%) open with it, ahead of ${second[0]} (${pct(second[1], total)}%) and ${third[0]} (${pct(third[1], total)}%). It peaks in ${industryLabel(blueInd.name)}, where ${bluePct}% of brands lead with ${first[0]}, while red is strongest in ${industryLabel(redInd.name)} at ${redPct}%. ${cap(rarest[0])} is the rarest choice, with only ${rarest[1]} brands.`,
        `The lead color is what people remember: it is the color of the logo, the app icon and the storefront. In a crowded field, the brands that stand out are often the ones that picked the color nobody else in their industry uses, which is why each brand page shows how common its color is among its rivals. The color and industry pages show these patterns in detail.`,
      ],
    },
    {
      h: 'How to use it',
      p: [
        `Search by brand name, alias or hex code, or browse by color and industry. Click any code to copy it. Before using a brand color for text, check its contrast ratio: many bright brand colors pass only for large headings. Logos are trademarks of their owners, so follow each brand's guidelines when you use them.`,
      ],
    },
  ];

  const bars: Bar[] = ranked.map(([f, n]) => ({ label: f, value: pct(n, total), color: familyHex(f), href: `/colors/${f}/`, note: `${n0(n)} brands` }));

  const faq = [
    {
      q: 'Are these the official brand colors?',
      a: `They are the colors published by each brand, as collected by Simple Icons or checked by hand, and ${n0(sourced)} brands link to their source. Brands change their colors over time, so for official work use the brand's current guidelines. Pantone codes are calculated approximations, not official values.`,
    },
    {
      q: 'What is the most common brand color?',
      a: `${cap(first[0])}. ${pct(first[1], total)}% of the ${n0(total)} brands on BrandHue lead with ${first[0]}, followed by ${second[0]} at ${pct(second[1], total)}% and ${third[0]} at ${pct(third[1], total)}%.`,
    },
    {
      q: 'Is BrandHue free to use?',
      a: 'Yes. All color codes, exports and palette images are free to copy and use. The logos stay trademarks of their owners and should be used according to their brand guidelines.',
    },
    {
      q: 'How accurate are the Pantone matches?',
      a: `Each match is the nearest of 907 Pantone approximations, measured with CIEDE2000. The ΔE value shown beside it tells you how close it is; ${pct(close, total)}% of lead colors are within ΔE 2, which most people cannot tell apart.`,
    },
  ];
  return { sections, bars, faq };
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
