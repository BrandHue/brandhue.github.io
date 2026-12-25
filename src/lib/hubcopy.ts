import { brands, industries, families, FAMILIES, industryLabel, leadFamilies, slugify, type Brand, type Swatch } from './brands';

// ---------- hand-written copy ----------

/** What each color family tends to signal in branding. Written by hand, kept general. */
export const COLOR_COPY: Record<string, { signal: string; pairing: string }> = {
  red: {
    signal:
      'Red is the color of urgency and appetite. It is the most visible hue at a distance, which is why it dominates food, retail sale signs, streaming and media brands that want to be noticed in a crowded feed. It reads as energetic, bold and sometimes aggressive, so brands that use it usually pair it with plenty of white space.',
    pairing: 'Red pairs most often with white and black. Bright reds rarely pass contrast for small text on white, so many brands keep red for logos, buttons and backgrounds and set body text in black.',
  },
  orange: {
    signal:
      'Orange sits between the urgency of red and the optimism of yellow. It reads as friendly, affordable and playful, which suits e-commerce, delivery, consumer apps and developer tools that want to look approachable rather than corporate. It is also one of the easiest colors to own, since fewer large brands lead with it than with blue or red.',
    pairing: 'Orange is usually paired with dark navy or black for contrast, and with white backgrounds. Most saturated oranges need black text on top; white text only works on the darker, burnt shades.',
  },
  yellow: {
    signal:
      'Yellow is the brightest color in the spectrum and the first one the eye notices. Brands use it for warmth, optimism and low prices, and it is common in food, transport and tools that want to feel cheerful. On its own it can look cheap or hard to read, so it nearly always appears next to black or a dark brand color.',
    pairing: 'Yellow almost always pairs with black: it is the classic high-contrast combination used on warning signs and taxis. White text on yellow fails contrast checks in nearly every case.',
  },
  green: {
    signal:
      'Green signals growth, health, money and permission ("go"). That makes it a natural fit for finance, sustainability, food and messaging apps, and for products that want to say "this is safe" or "this works". Bright greens feel modern and digital, while deep greens feel established and premium.',
    pairing: 'Green palettes often add a dark neutral (near-black or deep navy) and white. Mid-tone greens are too light for text on white, so they work best as fills with dark text on top.',
  },
  teal: {
    signal:
      'Teal and cyan blend the trust of blue with the freshness of green. They read as clean, technical and calm, and appear across health, cloud, analytics and SaaS brands that want to stand apart from the sea of plain blue while keeping its reliability.',
    pairing: 'Teal is typically paired with dark navy or charcoal and lots of white. Light cyans need black text; the deeper teals can carry white text at large sizes.',
  },
  blue: {
    signal:
      'Blue is the most common brand color by a wide margin. It signals trust, stability and competence, which is why banks, social networks, enterprise software and cloud providers choose it. The drawback is that it rarely differentiates: brands that pick blue usually rely on a specific shade, a second color or a strong logo shape to stand out.',
    pairing: 'Blue palettes commonly add white, a dark navy and one warm accent such as orange or yellow. Most mid and dark blues pass contrast for white text, which makes blue a practical choice for buttons and headers.',
  },
  purple: {
    signal:
      'Purple suggests creativity, imagination and a touch of luxury. It is popular with design tools, streaming and gaming platforms, payments start-ups and AI products that want to look inventive rather than conservative. Because few legacy brands use it, purple is an easy way to look new.',
    pairing: 'Purple often appears with white, near-black and a bright accent such as pink, teal or yellow. Deep purples carry white text well; lavender shades need black text.',
  },
  pink: {
    signal:
      'Pink reads as playful, warm and bold. Hot pinks and magentas are used by telecom, dating, fashion and social apps that want a confident, youthful look, while soft pinks suggest care and calm. It is one of the least crowded families, so it stands out in almost any industry.',
    pairing: 'Pink is usually paired with black or deep purple and white. Magentas can carry white text at large sizes; pastel pinks need dark text.',
  },
  brown: {
    signal:
      'Brown is rare as a lead brand color. When it appears it signals craft, earthiness and reliability: coffee, chocolate, outdoor and logistics brands use it to look grounded and dependable rather than flashy.',
    pairing: 'Brown pairs with cream, gold or orange accents and white. Most browns are dark enough to carry white text.',
  },
  black: {
    signal:
      'Black is the color of authority, luxury and minimalism. Fashion houses, premium tech, media and many developer tools lead with black because it lets the logo shape and typography do the work. A black palette is also the most flexible: it works on any background and prints cleanly.',
    pairing: 'Black is combined with white and, often, a single accent color that carries the brand personality. Black text on white is the highest possible contrast (21:1).',
  },
  gray: {
    signal:
      'Gray suggests neutrality, precision and engineering. It is common in hardware, industrial and enterprise brands, and as the secondary color in palettes that want to look calm and technical. On its own it can feel muted, so brands usually add a stronger accent.',
    pairing: 'Grays are paired with white, black and one saturated accent. Light grays fail contrast for text on white; dark grays work well for body copy.',
  },
  white: {
    signal:
      'White is almost never a brand\u2019s only color, but it appears in a large share of palettes as the background or the color of the logo on a colored field. It signals simplicity, cleanliness and space, and it is what gives the lead color room to work.',
    pairing: 'White pairs with every other family. It is the default text color on dark brand colors and the default background for light ones.',
  },
};

/** One or two sentences per industry, written by hand. */
export const INDUSTRY_COPY: Record<string, string> = {
  'Developer Tools': 'Developer tools are built for engineers, so their branding leans on clarity and terminal-friendly contrast. Many open-source projects choose a single bold color that still works as a small monochrome icon in docs and READMEs.',
  'Web Development': 'Web frameworks, libraries and site builders compete for developer attention in a very crowded space. Their colors need to be recognizable as favicons, npm badges and conference stickers.',
  'Data & Analytics': 'Analytics and data platforms sell trust in numbers. Their palettes tend to be calm and technical, leaving the brighter colors for the charts inside the product.',
  'Cloud & Hosting': 'Cloud and hosting companies sell reliability and uptime. Their branding usually signals stability first and personality second.',
  Software: 'General software and SaaS brands range from enterprise suites to small utilities, and their palettes reflect that spread, from conservative blues to bright product colors.',
  Gaming: 'Game studios, platforms and stores use color to signal energy and genre. Gaming has more saturated and dark palettes than most industries, built to look good on screens in dim rooms.',
  Entertainment: 'Streaming services, studios and entertainment brands compete for attention on small app icons and thumbnails, which pushes them toward bold, instantly recognizable colors.',
  Electronics: 'Consumer electronics and hardware makers balance premium and technical. Many lead with black or gray so the product itself takes center stage.',
  Cybersecurity: 'Security vendors sell protection and trust. Their colors often borrow from alerts and shields: deep blues, reds and dark backgrounds.',
  Finance: 'Banks, payment companies and fintech apps need to look trustworthy above all, which is why blue has dominated finance for decades. Newer fintechs use brighter greens, purples and black to look modern.',
  Design: 'Design tools and creative platforms are judged on taste, so their palettes are more adventurous than average, with more purple, pink and multi-color logos.',
  AI: 'AI companies are the newest industry here and their branding is still settling. Many choose black or near-black with a single accent, a minimal look borrowed from research labs.',
  'Social Media': 'Social networks live on home screens, so their colors have to stand out among dozens of other app icons and stay readable at tiny sizes in share buttons.',
  Education: 'Schools, universities and learning apps balance tradition and friendliness: traditional institutions favor deep blues and reds, while learning apps pick brighter, playful colors.',
  'Operating Systems': 'Operating systems and Linux distributions use color to build community identity. Their logos appear on boot screens, stickers and terminals, so most use one strong color.',
  Productivity: 'Productivity and collaboration tools sit open all day on people\u2019s screens. Their palettes aim to feel calm and focused, with one clear accent for actions.',
  'Science & Maps': 'Scientific, research and mapping brands lean on clarity and precision, with palettes that often echo map or data-visualization colors.',
  Automotive: 'Car makers have some of the oldest and most recognizable marks. Many lead with silver, black or a deep heritage color, and use bright accents for sports or electric lines.',
  Music: 'Music streaming, instruments and audio brands use color to express energy and genre, from bright streaming greens to dark, moody studio palettes.',
  Crypto: 'Crypto and blockchain projects use color to look either trustworthy and institutional or bold and futuristic. Orange, purple and black are especially common.',
  Travel: 'Airlines, booking sites and travel brands lean on sky and sea blues, with warm reds and oranges for budget carriers that want to look energetic.',
  Communication: 'Messaging, email and calling apps rely on color to be found instantly on a phone. Green and blue dominate, both suggesting connection and reliability.',
  'Photo & Video': 'Photography, video and camera brands use color sparingly so the images stay in focus. Black and red are common, the latter borrowed from the record light.',
  'E-commerce': 'Online marketplaces and shops use color to drive action: warm oranges and reds for urgency and deals, blues for trust at checkout.',
  Retail: 'Retailers need colors that work on storefronts, bags and receipts as well as screens. Bold reds, blues and yellows dominate.',
  'Programming Languages': 'Programming languages build identity mostly through logos on docs, conference talks and editor icons. Many are recognized by a single signature color.',
  'Standards & Formats': 'File formats, protocols and technical standards are usually represented by simple marks that must stay legible at icon size, so one plain color is the norm.',
  'Jobs & Freelance': 'Job boards and freelance marketplaces sell trust and opportunity. Blue and green dominate, signaling reliability and growth.',
  Media: 'News outlets, publishers and media companies use color to signal authority. Classic mastheads favor black and deep red; digital-first media use brighter colors.',
  'Food & Beverage': 'Food and drink brands use color to trigger appetite and recognition on a shelf. Red and yellow are the classic fast-food pair; green signals fresh or healthy options.',
  'Engineering & Industry': 'Industrial and engineering companies favor strong, sober colors that work on machinery, safety gear and signage: blues, reds, yellows and grays.',
  Marketing: 'Marketing and advertising platforms want to look both data-driven and creative, so their palettes mix trustworthy blues with bright accents.',
  Transportation: 'Ride-hailing, rail, bus and mobility brands need colors that stay visible on vehicles and signage in every light.',
  Telecommunications: 'Telecom operators compete on bold, ownable colors: magentas, reds and oranges are common because a single color can become the brand in a crowded market.',
  'Smart Home': 'Smart home and IoT brands aim to look friendly and safe in the living room. Their palettes are often softer than general electronics.',
  Sports: 'Sports leagues, clubs and sportswear brands use color for team identity and energy. Saturated reds, blues and black dominate.',
  Organizations: 'Non-profits, foundations and public organizations need to look credible and neutral, so most use one sober lead color.',
  Fashion: 'Fashion houses lean on black, white and minimal palettes that let the products and photography carry the color.',
  Technology: 'Large technology companies span many products, so their palettes are built to work across hardware, software and services, often with several brand colors.',
  Other: 'Brands that do not fit any other category, from niche communities to one-off services.',
  Health: 'Health, medical and wellness brands favor calm blues, greens and teals that suggest care, cleanliness and trust.',
  'Home & Real Estate': 'Home, furniture and real-estate brands use warm, welcoming colors alongside trustworthy blues.',
  Logistics: 'Shipping and logistics companies use bold colors that stay visible on trucks, parcels and uniforms around the world: think purple-and-orange, brown-and-gold and yellow-and-red.',
};

// ---------- data helpers ----------

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const total = brands.length;
const leadCount = (list: Brand[], fam: string) => list.filter((b) => b.palette[0].family === fam).length;
const siteShare = Object.fromEntries(FAMILIES.map((f) => [f, leadCount(brands, f) / total]));
const notable = (b: Brand) => (b.curated ? 2 : 0) + (b.note ? 1 : 0) + (b.guidelines ? 0.5 : 0);
export const byFame = (list: Brand[]) => [...list].sort((a, b) => notable(b) - notable(a) || a.title.localeCompare(b.title));
const andList = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

export type Bar = { label: string; value: number; color: string; href?: string; note?: string };
const FAMILY_HEX: Record<string, string> = {
  red: 'E10600', orange: 'FF7A00', yellow: 'FFD400', green: '00A651', teal: '00A3A3', blue: '0047FF',
  purple: '7A2BFF', pink: 'FF3EA5', brown: '7A4A1E', black: '0D0D0D', gray: '8C8C8C', white: 'FFFFFF',
};
export const familyHex = (f: string) => FAMILY_HEX[f];

// ---------- color pages ----------

export function colorFacts(fam: string) {
  const f = families.find((x) => x.name === fam)!;
  const leading = f.brands.filter((b) => b.palette[0].family === fam);
  const swatches: Swatch[] = f.brands.flatMap((b) => b.palette.filter((p) => p.family === fam));
  const rank = [...FAMILIES].sort((a, b) => siteShare[b] - siteShare[a]).indexOf(fam as any) + 1;

  const light = swatches.filter((s) => s.hsl[2] > 65).length;
  const dark = swatches.filter((s) => s.hsl[2] < 35).length;
  const vivid = swatches.filter((s) => s.hsl[1] >= 70).length;

  const hexCount = new Map<string, number>();
  for (const s of swatches) hexCount.set(s.hex, (hexCount.get(s.hex) ?? 0) + 1);
  const [topHex, topHexN] = [...hexCount].sort((a, b) => b[1] - a[1])[0];

  const inds = industries
    .filter((i) => i.name !== 'Other' && i.brands.length >= 10)
    .map((i) => ({ i, n: leadCount(i.brands, fam), share: leadCount(i.brands, fam) / i.brands.length }))
    .filter((x) => x.n > 0);
  const topInds = [...inds].sort((a, b) => b.n - a.n).slice(0, 6);
  const overIndex = [...inds].filter((x) => x.n >= 3).sort((a, b) => b.share - a.share)[0];

  const partners = new Map<string, number>();
  const multi = f.brands.filter((b) => b.palette.length > 1);
  for (const b of multi) for (const fm of new Set(b.palette.map((p) => p.family))) if (fm !== fam) partners.set(fm, (partners.get(fm) ?? 0) + 1);
  const topPartners = [...partners].sort((a, b) => b[1] - a[1]).slice(0, 3);

  const leadSw = leading.map((b) => b.palette[0]);
  const whiteOk = leadSw.filter((s) => s.contrast.white >= 4.5).length;
  const blackOk = leadSw.filter((s) => s.contrast.black >= 4.5).length;
  const examples = byFame(leading).slice(0, 8);

  return { f, leading, swatches, rank, light, dark, vivid, topHex, topHexN, topInds, overIndex, multi, topPartners, whiteOk, blackOk, examples, leadSw };
}

export function colorCopy(fam: string) {
  const x = colorFacts(fam);
  const Name = fam[0].toUpperCase() + fam.slice(1);
  const nLead = x.leading.length;
  const paragraphs: { h: string; p: string[] }[] = [];

  paragraphs.push({
    h: `What ${fam} means in branding`,
    p: [
      COLOR_COPY[fam].signal,
      `On BrandHue, ${x.f.brands.length.toLocaleString('en')} brands have ${fam} somewhere in their palette and ${nLead.toLocaleString('en')} use it as their lead color (${pct(nLead, total)}% of all ${total.toLocaleString('en')} brands), which makes ${fam} the ${['', 'most', '2nd most', '3rd most'][x.rank] ?? `${x.rank}th most`} common lead color on the site.`,
    ],
  });

  const sw = x.swatches.length;
  paragraphs.push({
    h: `Shades of ${fam} brands use`,
    p: [
      `Of the ${sw.toLocaleString('en')} ${fam} swatches in these palettes, ${pct(x.dark, sw)}% are dark (lightness under 35%), ${pct(x.light, sw)}% are light (over 65%) and the rest sit in the middle. ${pct(x.vivid, sw)}% are vivid, with saturation of 70% or more${fam === 'gray' || fam === 'black' || fam === 'white' ? ', which is expected to be low for a neutral' : ''}. The single most used ${fam} is #${x.topHex}, shared by ${x.topHexN} brands${x.topHexN > 1 ? '' : ''}.`,
    ],
  });

  if (x.topInds.length) {
    const lines = x.topInds.slice(0, 4).map((t) => `${t.i.name.toLowerCase() === 'ai' ? 'AI' : t.i.name} (${t.n} brands, ${Math.round(t.share * 100)}% of the industry)`);
    const oi = x.overIndex;
    const ratio = oi ? oi.share / siteShare[fam] : 0;
    paragraphs.push({
      h: `Industries that use ${fam} the most`,
      p: [
        `By number of brands, ${fam} leads most often in ${andList(lines)}.` +
          (oi && ratio >= 1.3
            ? ` Relative to its size, ${oi.i.name === 'AI' ? 'AI' : oi.i.name.toLowerCase()} is where ${fam} is most over-represented: ${Math.round(oi.share * 100)}% of its brands lead with ${fam}, ${ratio.toFixed(1)} times the site-wide rate.`
            : ''),
      ],
    });
  }

  if (x.examples.length) {
    paragraphs.push({
      h: `Famous ${fam} brands`,
      p: [
        `Well-known brands that lead with ${fam} include ${andList(x.examples.slice(0, 6).map((b) => `${b.title} (#${b.palette[0].hex})`))}.`,
      ],
    });
  }

  const partnerText = x.topPartners.length
    ? `Among the ${x.multi.length.toLocaleString('en')} multi-color palettes that include ${fam}, the most common companions are ${andList(x.topPartners.map(([p, n]) => `${p} (${pct(n, x.multi.length)}%)`))}.`
    : '';
  paragraphs.push({
    h: `Pairing and text contrast`,
    p: [
      `${partnerText} ${COLOR_COPY[fam].pairing}`.trim(),
      `By the numbers: ${pct(x.whiteOk, nLead)}% of lead ${fam} colors pass WCAG AA (4.5:1) with white text and ${pct(x.blackOk, nLead)}% pass with black text.`,
    ],
  });

  const faq = [
    {
      q: `What brands use ${fam} as their main color?`,
      a: `${nLead.toLocaleString('en')} brands on BrandHue lead with ${fam}${x.examples.length ? `, including ${andList(x.examples.slice(0, 5).map((b) => b.title))}` : ''}.`,
    },
    { q: `What is the most common ${fam} HEX code in brand palettes?`, a: `#${x.topHex}, used by ${x.topHexN} brand${x.topHexN > 1 ? 's' : ''} on BrandHue.` },
    {
      q: `Should I use white or black text on a ${fam} brand color?`,
      a: `${pct(x.whiteOk, nLead)}% of lead ${fam} brand colors reach 4.5:1 with white text and ${pct(x.blackOk, nLead)}% with black text. ${x.whiteOk >= x.blackOk ? 'White is the safer default' : 'Black is the safer default'}, but check the exact shade on its brand page.`,
    },
  ];

  const bars: Bar[] = x.topInds.map((t) => ({
    label: t.i.name,
    value: Math.round(t.share * 100),
    color: familyHex(fam),
    href: `/industries/${t.i.slug}/`,
    note: `${t.n} brands`,
  }));
  return { Name, paragraphs, faq, bars, barsTitle: `Share of each industry's brands that lead with ${fam}` };
}

// ---------- industry pages ----------

const famVector = (list: Brand[]) => FAMILIES.map((f) => leadCount(list, f) / list.length);
const cosine = (a: number[], b: number[]) => {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  return dot / (Math.hypot(...a) * Math.hypot(...b));
};

export function industryCopy(name: string) {
  const ind = industries.find((i) => i.name === name)!;
  // Same order as the page's brand grid, so tie-breaks match the hero line.
  const list = [...ind.brands].sort((a, b) => Number(b.curated) - Number(a.curated) || a.title.localeCompare(b.title));
  const n = list.length;
  const label = industryLabel(name);
  const counts = leadFamilies(list).map(([f, c]) => ({ f, n: c }));
  const [first, second, third] = counts;
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const tied = counts.filter((c) => c.n === first.n).map((c) => c.f);
  const share = (f: string) => {
    const c = leadCount(list, f);
    return c ? `only ${pct(c, n)}% of ${label} brands lead with it` : `none of the ${n} ${label} brands lead with it`;
  };
  const vivid = list.filter((b) => b.palette[0].hsl[1] >= 70).length;
  const light = list.filter((b) => b.palette[0].hsl[2] > 65).length;
  const hexes = new Map<string, Brand[]>();
  for (const b of list) hexes.set(b.palette[0].hex, [...(hexes.get(b.palette[0].hex) ?? []), b]);
  const [repHex, repBrands] = [...hexes].sort((a, b) => b[1].length - a[1].length)[0];

  const over = counts
    .filter((c) => c.n >= 3)
    .map((c) => ({ ...c, ratio: c.n / n / siteShare[c.f] }))
    .sort((a, b) => b.ratio - a.ratio)[0];
  const under = FAMILIES.map((f) => ({ f, ratio: leadCount(list, f) / n / siteShare[f] }))
    .filter((x) => siteShare[x.f] > 0.05)
    .sort((a, b) => a.ratio - b.ratio)[0];

  const multi = list.filter((b) => b.palette.length > 1).length;
  const dark = list.filter((b) => b.palette[0].hsl[2] < 35).length;
  const onWhite = list.filter((b) => b.palette[0].contrast.white >= 4.5).length;

  const v = famVector(list);
  const others = industries.filter((i) => i.name !== name && i.name !== 'Other' && i.brands.length >= 10).map((i) => ({ i, sim: cosine(v, famVector(i.brands)) }));
  const closest = others.sort((a, b) => b.sim - a.sim)[0];

  const examples = byFame(list).slice(0, 8);
  const paragraphs: { h: string; p: string[] }[] = [];

  paragraphs.push({
    h: `${name} brand colors at a glance`,
    p: [
      INDUSTRY_COPY[name] ?? '',
      (tied.length > 1
        ? `BrandHue lists ${n} ${label} brands. No single color dominates: ${andList(tied)} are tied at ${pct(first.n, n)}% each.`
        : `BrandHue lists ${n} ${label} brands. ${cap(first.f)} is the most common lead color (${pct(first.n, n)}%)` +
          (second ? `, followed by ${second.f} (${pct(second.n, n)}%)${third ? ` and ${third.f} (${pct(third.n, n)}%)` : ''}` : '') +
          `. Across all ${total.toLocaleString('en')} brands on the site, ${first.f} leads ${Math.round(siteShare[first.f] * 100)}% of palettes.`),
    ].filter(Boolean),
  });

  const contrastLines: string[] = [];
  if (over && over.ratio >= 1.3) contrastLines.push(`${over.f[0].toUpperCase() + over.f.slice(1)} is ${over.ratio.toFixed(1)} times more common here than on the site as a whole.`);
  if (under && under.ratio < 0.6) contrastLines.push(`${cap(under.f)} is under-used: ${share(under.f)}, against ${Math.round(siteShare[under.f] * 100)}% overall, so it is an easy way to stand out.`);
  contrastLines.push(`${pct(multi, n)}% of these brands use more than one color. ${pct(dark, n)}% have a dark lead color (lightness under 35%), ${pct(light, n)}% a light one (over 65%), and ${pct(vivid, n)}% a vivid, highly saturated one.`);
  if (repBrands.length > 1) contrastLines.push(`The most repeated exact shade is #${repHex}, shared by ${repBrands.length > 4 ? `${repBrands.slice(0, 4).map((b) => b.title).join(', ')} and ${repBrands.length - 4} more` : andList(repBrands.map((b) => b.title))}.`);
  if (closest) contrastLines.push(`By color mix, the most similar industry is ${closest.i.name === 'AI' ? 'AI' : closest.i.name.toLowerCase()}.`);
  paragraphs.push({ h: `How ${label} colors compare`, p: [contrastLines.join(' ')] });

  if (examples.length) {
    paragraphs.push({
      h: `Notable ${label} brands`,
      p: [
        andList(examples.slice(0, 6).map((b) => `${b.title} leads with #${b.palette[0].hex}`)) + '.',
      ],
    });
  }

  paragraphs.push({
    h: `Text and accessibility`,
    p: [
      `${pct(onWhite, n)}% of lead colors in ${label} are dark enough for text on a white page (WCAG AA, 4.5:1). The rest work as backgrounds or accents with black or white text on top; each brand page shows which one passes.`,
    ],
  });

  const faq = [
    {
      q: `What is the most popular color in ${label} branding?`,
      a: `${first.f[0].toUpperCase() + first.f.slice(1)}: ${first.n} of ${n} ${label} brands on BrandHue (${pct(first.n, n)}%) use it as their lead color.`,
    },
    {
      q: `Which ${label} brands use ${first.f}?`,
      a: andList(byFame(list.filter((b) => b.palette[0].family === first.f)).slice(0, 5).map((b) => `${b.title} (#${b.palette[0].hex})`)) + '.',
    },
    {
      q: `What color should a new ${label} brand choose?`,
      a: under && under.ratio < 0.6
        ? `To stand out, consider ${under.f}: ${share(under.f)}. To fit in, ${first.f} is the industry default.`
        : `${first.f[0].toUpperCase() + first.f.slice(1)} is the industry default. A less common family such as ${counts.at(-1)!.f} helps a new brand stand out.`,
    },
  ];

  const bars: Bar[] = counts.slice(0, 8).map((c) => ({
    label: c.f[0].toUpperCase() + c.f.slice(1),
    value: pct(c.n, n),
    color: familyHex(c.f),
    href: `/colors/${c.f}/`,
    note: `${Math.round(siteShare[c.f] * 100)}% site-wide`,
  }));
  return { paragraphs, faq, bars, barsTitle: `Lead colors of ${label} brands` };
}

export const faqJsonLd = (faq: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export { slugify };
