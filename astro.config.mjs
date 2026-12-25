// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://brandhue.xyz',
  trailingSlash: 'always',
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
