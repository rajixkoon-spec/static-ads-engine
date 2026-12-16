import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import YAML from 'yaml';
import { z } from 'zod';
import type { CreativeBrief } from './types.js';

const hexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Expected a valid hex color like #0F172A');

export const CreativeBriefSchema = z.object({
  id: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Brief id should be kebab-case (e.g. focusflow-q4)'),
  brand: z.object({
    name: z.string().min(1),
    tagline: z.string().optional(),
    colors: z.object({
      background: hexColorSchema.default('#0B1020'),
      surface: hexColorSchema.default('#131B33'),
      text: hexColorSchema.default('#F8FAFC'),
      mutedText: hexColorSchema.default('#94A3B8'),
      primary: hexColorSchema.default('#6366F1'),
      accent: hexColorSchema.default('#22C55E'),
      ctaBackground: hexColorSchema.default('#22C55E'),
      ctaText: hexColorSchema.default('#052E16'),
    }),
  }),
  product: z.object({
    name: z.string().min(1),
    category: z.string().min(1),
    oneLiner: z.string().min(5),
    price: z.string().optional(),
    image: z.string().optional(),
  }),
  audience: z.object({
    icp: z.string().min(3),
    primaryPain: z.string().min(5),
    desiredOutcome: z.string().min(5),
  }),
  offer: z.object({
    headline: z.string().min(4),
    badge: z.string().optional(),
    cta: z.string().min(2),
    guarantee: z.string().optional(),
  }),
  proof: z.object({
    headlineMetric: z.object({
      value: z.string().min(1),
      label: z.string().min(2),
    }),
    rating: z
      .object({
        score: z.number().min(1).max(5),
        count: z.string().min(1),
      })
      .optional(),
    testimonial: z.object({
      quote: z.string().min(10),
      author: z.string().min(2),
      role: z.string().optional(),
    }),
    trustBadges: z.array(z.string().min(2)).min(1).max(5).default(['Free Trial', 'Cancel Anytime']),
  }),
  comparison: z.object({
    competitorLabel: z.string().min(2),
    rows: z
      .array(
        z.object({
          feature: z.string().min(2),
          us: z.string().min(1),
          them: z.string().min(1),
        }),
      )
      .min(3)
      .max(6),
  }),
  benefits: z
    .array(
      z.object({
        title: z.string().min(2),
        detail: z.string().min(4),
      }),
    )
    .min(3)
    .max(4),
  founderNote: z
    .object({
      dateLabel: z.string().optional(),
      title: z.string().min(4),
      paragraphs: z.array(z.string().min(5)).min(2).max(5),
      signature: z.string().min(2),
    })
    .optional(),
  sourceFacts: z.array(z.string().min(1)).optional(),
});

export function parseBriefContent(raw: string, format: 'yaml' | 'json' = 'yaml'): CreativeBrief {
  const parsed = format === 'json' ? JSON.parse(raw) : YAML.parse(raw);
  return CreativeBriefSchema.parse(parsed);
}

export async function loadBriefFromFile(filePath: string): Promise<CreativeBrief> {
  const raw = await readFile(filePath, 'utf-8');
  const ext = extname(filePath).toLowerCase();
  const format = ext === '.json' ? 'json' : 'yaml';
  return parseBriefContent(raw, format);
}
