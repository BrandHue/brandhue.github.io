import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts: src/content/blog/<url-slug>.mdx (or .md)
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(60),
    description: z.string().max(160),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.string(),
    /** Hex codes without "#", used for the color strip and the share image. */
    colors: z.array(z.string().regex(/^[0-9A-Fa-f]{6}$/)).min(3).max(8),
    /** Brand slugs the post talks about. Those brand pages link back to the post. */
    brands: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
