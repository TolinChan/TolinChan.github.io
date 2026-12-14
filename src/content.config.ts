import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    route: z.string().regex(/^\/.+\/$/),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    legacyId: z.number().int().positive().optional(),
    highlight: z.object({
      summary: z.string(),
      linkText: z.string(),
      label: z.string(),
    }).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
