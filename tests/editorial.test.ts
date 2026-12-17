import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderEditorialAd, type EditorialAdInput } from '../src/renderer/editorial.js';

const FIXTURE_IMAGE = resolve('docs/previews/stat-shock.png');

function readPngDimensions(buf: Buffer): { width: number; height: number } {
  expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('Photo-Backed Editorial & Stepped-UGC Renderer', () => {
  const cases: Array<{ name: string; input: EditorialAdInput }> = [
    {
      name: 'ingredient-bed-hero (9:16)',
      input: {
        skeleton: 'ingredient-bed-hero',
        canvas: { width: 1080, height: 1920 },
        heroImagePath: FIXTURE_IMAGE,
        headlineLines: ['warm caramel, rich cocoa,', 'made to stay all day.'],
        bottomPillText: 'Signature Edition • 100 ML',
        bottomMicroText: 'EAU DE PARFUM',
      },
    },
    {
      name: 'ingredient-stack (9:16)',
      input: {
        skeleton: 'ingredient-stack',
        canvas: { width: 1080, height: 1920 },
        backgroundColor: '#F6F0E8',
        inkColor: '#241610',
        mutedColor: '#4E3D34',
        headlineLines: ['Real Layers.', 'Real Depth.'],
        introLines: ['Three distinct notes inside every bottle.'],
        rows: [
          { imagePath: FIXTURE_IMAGE, title: 'TOP NOTES', subtitle: 'Crisp pear & warm caramel.' },
          { imagePath: FIXTURE_IMAGE, title: 'HEART NOTES', subtitle: 'Velvety rich cocoa & wood.' },
          { imagePath: FIXTURE_IMAGE, title: 'BASE NOTES', subtitle: 'Creamy vanilla & soft amber.' },
        ],
        bottomHeroImagePath: FIXTURE_IMAGE,
      },
    },
    {
      name: 'native-ugc-stepped (4:5)',
      input: {
        skeleton: 'native-ugc-stepped',
        canvas: { width: 1080, height: 1350 },
        heroImagePath: FIXTURE_IMAGE,
        primaryLines: [
          'Thought sweet scents would be too heavy,',
          'but this dries down warm and soft',
          'for 5-6 hours straight.',
        ],
        accentLines: ['100 ML EDP', 'Tested daily'],
      },
    },
    {
      name: 'minimal-hand-editorial (9:16)',
      input: {
        skeleton: 'minimal-hand-editorial',
        canvas: { width: 1080, height: 1920 },
        heroImagePath: FIXTURE_IMAGE,
        headline: 'Sweet, yet grown up.',
        subLines: ['Warm caramel, rich cocoa, and creamy vanilla', 'in 100 ML Eau de Parfum.'],
      },
    },
    {
      name: 'watercolor-reverse-hook (4:5)',
      input: {
        skeleton: 'watercolor-reverse-hook',
        canvas: { width: 1080, height: 1350 },
        heroImagePath: FIXTURE_IMAGE,
        headlineLines: ['Do not buy', 'this bottle...'],
        subLines: ['unless you are ready to be asked', 'what you are wearing.'],
        badgeLines: ['100 ML', 'EDP'],
      },
    },
    {
      name: 'dark-luxury-spotlight (1:1)',
      input: {
        skeleton: 'dark-luxury-spotlight',
        canvas: { width: 1080, height: 1080 },
        heroImagePath: FIXTURE_IMAGE,
        wordmark: 'ATELIER',
        headline: 'Warmth that stays.',
        subLines: ['Layered gourmand notes built for 5-6 hour wear.'],
        pillText: '100 ML • Eau de Parfum',
      },
    },
  ];

  for (const tc of cases) {
    it(`renders ${tc.name} cleanly with exact dimensions`, async () => {
      const { png, svg } = await renderEditorialAd(tc.input);
      expect(readPngDimensions(png)).toEqual({
        width: tc.input.canvas.width,
        height: tc.input.canvas.height,
      });
      expect(svg).toContain('<svg');
      expect(png.byteLength).toBeGreaterThan(20_000);
    });
  }
});
