import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Posts. One Markdown file per post in src/content/writing/.
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().max(80),
    date: z.coerce.date(),
    authors: z.array(z.string()).min(1),
    topic: z.enum(['agents', 'access-control', 'verification', 'environments', 'lab']),
    summary: z.string().max(220),
    note: z.number().int().positive().optional(),
    draft: z.boolean().default(false),
  }),
});

// Research work: papers, tools, datasets. One file per item in src/content/research/.
const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string().max(140),
    date: z.coerce.date(),
    authors: z.array(z.string()).min(1),
    area: z.enum(['agents', 'access-control', 'verification']),
    summary: z.string().max(280),
    venue: z.string().optional(),
    paper: z.string().url().optional(),
    code: z.string().url().optional(),
    draft: z.boolean().default(false),
  }),
});

// Lab members. One file per person in src/content/people/.
const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    order: z.number().default(100),
    link: z.string().url().optional(),
  }),
});

export const collections = { writing, research, people };
