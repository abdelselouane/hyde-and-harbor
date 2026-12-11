// Zod schemas for the site's content records. They mirror content/*.js and sanity/schemas/*
// exactly, so the same schema can validate: (1) the content files at build time,
// (2) the admin/CMS forms, (3) the API routes that will write content.
import { z } from 'zod';

export const slug = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and single hyphens only');

const imagePath = z.string().trim().regex(/^\/images\/[\w\-./]+\.(jpe?g|png|webp|avif)$/i, 'Must be a path under /images/');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const pair = z.tuple([z.string().trim().min(1), z.string().trim().min(1)]);

// ---- Insights post ---------------------------------------------------------
export const postBlockSchema = z.union([
  z.tuple([z.literal('p'), z.string().trim().min(1)]),
  z.tuple([z.literal('h2'), z.string().trim().min(1).max(120)]),
  z.tuple([z.literal('img'), imagePath, z.string().trim().max(200)]),
]);

export const postSchema = z.object({
  slug,
  category: z.enum(['Project Tours', 'Rooms', 'Design Notes', 'Materials', 'Cost Guides', 'The Studio', 'Local Guides']),
  image: imagePath,
  title: z.string().trim().min(10, 'Titles under 10 characters will not rank').max(110),
  date: isoDate,
  excerpt: z.string().trim().min(40).max(220, 'Excerpts over ~220 characters get cut off in cards and meta descriptions'),
  keyword: z.string().trim().min(3).max(80),
  blocks: z.array(postBlockSchema).min(1, 'A post needs at least one block'),
});

// ---- Gallery project -------------------------------------------------------
export const projectSchema = z.object({
  slug,
  name: z.string().trim().min(2).max(60),
  neighborhood: z.string().trim().min(2).max(60),
  year: z.string().regex(/^(\d{4})?$/, 'Four-digit year or blank'),
  cover: imagePath,
  photos: z.array(imagePath).min(1).max(12),
  palette: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).length(4, 'Exactly four swatches'),
  materials: z.string().trim().min(5).max(200),
  summary: z.string().trim().min(10).max(160),
  story: z.array(z.string().trim().min(40)).min(1).max(8),
  facts: z.array(pair).max(8),
});

// ---- Service ---------------------------------------------------------------
export const serviceSchema = z.object({
  slug,
  title: z.string().trim().min(3).max(60),
  menu: z.string().trim().min(2).max(20),
  hero: z.string().trim().min(10).max(200),
  image: imagePath,
  priceLine: z.string().trim().min(5).max(200).refine((s) => /from|starting/i.test(s), 'Prices must read as "from" or "starting at"'),
  body: z.array(pair).min(1).max(6),
  faqs: z.array(pair).max(10),
});

// Validate the whole content set at once (used by scripts/check-content.mjs)
export const contentSchema = z.object({
  posts: z.array(postSchema),
  projects: z.array(projectSchema),
  services: z.array(serviceSchema),
});
