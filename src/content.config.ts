import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['线路', '品牌', '办公', '地区', '技术']),
    tags: z.array(z.string()).default([]),
    heroImage: z.string(),
    heroAlt: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    primaryKeyword: z.string(),
    primaryIntent: z.string(),
    answerFirst: z.string(),
    brandIds: z.array(z.string()).default([]),
    regionIds: z.array(z.string()).default([]),
    relatedTools: z.array(z.string()).default([]),
    commercialDisclosure: z.boolean().default(false),
    featured: z.boolean().default(false),
    reviewStatus: z.enum(['draft', 'researching', 'fact_checked', 'pending_human_review', 'approved', 'published', 'needs_update', 'archived']).default('pending_human_review'),
    faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    sources: z.array(z.string()).default([]),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    route: z.string(),
    cluster: z.string(),
    updatedAt: z.string(),
    summary: z.string(),
    faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    sources: z.array(z.string()).default([]),
  }),
});

export const collections = { articles, guides };
