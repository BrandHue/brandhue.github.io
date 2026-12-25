# BrandHue

Brand color palettes with HEX, RGB, HSL, CMYK and nearest-Pantone codes, WCAG contrast, logos and
CSS / SCSS / LESS / Stylus / Tailwind / JSON / Figma-token exports. Visitors can save palettes and export them together. Static Astro site for https://brandhue.xyz (GitHub Pages, custom domain).

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev -- --port 3000 --host 127.0.0.1` | Dev server (port 4321 is blocked on some Windows setups) |
| `npm run build` | Production build to `dist/` (~5 min: renders an OG image and a Pinterest image per brand) |
| `npm run data` | Rebuild `src/data/brands.json` from `scripts/sources/` (~20 s) |

## Where things live

- `scripts/build-data.mjs`: data pipeline. Sources in `scripts/sources/`: Simple Icons (CC0), curated palettes
  (`curated.json`), Pantone approximations, color names.
- `scripts/sources/profiles.tsv`: industry and one-line description of every brand (slug, industry, about).
- `scripts/sources/notes.json`: sourced facts about colors and logos of well-known brands.
- `src/data/brands.json`: generated data, committed.
- `src/data/brand-ids.json`: permanent brand numbers behind the codes in share links (`src/lib/codes.ts`). `npm run data` appends new
  brands; never reorder or delete lines, or old links will open other brands.
- `src/logos/<slug>.svg`: full-colour logo overrides (see `SOURCES.md`); otherwise logos come from `simple-icons`.
- `src/pages/`: pages and endpoints (`/logos/<slug>.svg`, `/og/<slug>.png`, `/palettes/<slug>-color-palette.png`, `/sitemap.xml`, `/rss.xml`, `/search.json`).
- `src/content/blog/`: blog posts (Markdown or MDX). `src/lib/blog.ts` holds the numbers quoted in posts, `src/components/blog/` the blocks they can use.
- `src/lib/formats.ts`: every export format (ASE, CSS, SCSS, LESS, Stylus, Tailwind, Figma tokens, JSON, CSV). Used by brand pages,
  the Saved page and the all-brands files, so a new format goes into `FORMATS`, plus a file in `src/pages/downloads/`.
- `src/lib/collection.ts`, `src/components/Tray.astro`, `src/pages/saved.astro`: palettes and single colors the visitor saved (localStorage, shared as
  `/saved/#b=<codes>&c=HEX<code>`). Any `<button class="pick" data-pick="slug" aria-pressed="false">` becomes a save button;
  `data-pick-color="HEX.slug"` does the same for one color.
- `src/pages/downloads/`: the `/downloads/` page and all brands in one file per format, generated at build time.
- `src/lib/api.ts`, `src/pages/api/`, `src/pages/llms.txt.ts`: open data for scripts and AI agents. `/api/brands/<slug>.json` (one brand),
  `/api/letters/<letter>.json` and `/api/brands.json` (short lists), `/llms.txt` (how to use them). Other people's code depends on these
  addresses and field names: add fields, do not rename or remove them.
- `mcp/`: the `brandhue-mcp` npm package, an MCP server that reads these JSON files. Separate from the site: own `package.json`,
  tests with `npm test`, release with `npm publish` from that folder after raising `version`.
  Its page on the site is `src/pages/mcp.astro`.
- `src/lib/og.ts`: Open Graph and Pinterest (1000×1500) image renderer (satori + resvg).
- `.github/workflows/deploy.yml`: GitHub Pages deploy on push to `main`.

## Adding or fixing a brand

Edit `scripts/sources/curated.json` (colors; a `title` for brands not in Simple Icons), optionally add
`src/logos/<slug>.svg`, add a line to `profiles.tsv`, then run `npm run data`.

## Writing a blog post

Create `src/content/blog/<url-slug>.mdx`. The file name becomes the address: `/blog/<url-slug>/`.

```mdx
---
title: Up to 60 characters
description: Up to 160 characters, shown in search results
date: 2026-12-23
topic: Guide
colors: ['0047FF', 'E10600', 'FFD400']   # 3 to 8 HEX codes for the color strip and share image
brands: [spotify, ups]                   # optional: brand slugs; their pages will link to the post
draft: true                              # optional: visible in `npm run dev` only
---

Text in Markdown.

<Brand slug="ups" />
<Codes slug="starbucks" />
<Photo id="ups" />
<ContrastTable brands={['spotify', 'slack']} />
```

The blog list, home page, RSS feed, sitemap, share image and structured data update by themselves.

Photos: put the file in `src/images/blog/<id>.jpg` and describe it (alt, caption, author, license, source) in
`src/lib/photos.ts`. Use only free licenses; the credit line under the photo is generated from these fields.
