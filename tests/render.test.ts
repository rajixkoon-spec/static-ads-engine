import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateCreativeMatrix } from '../src/angles/matrix.js';
import { renderStaticAd } from '../src/renderer/render.js';
import { loadBriefFromFile } from '../src/schema.js';

function readPngDimensions(buf: Buffer): { width: number; height: number } {
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A, IHDR width at bytes 16..19, height at 20..23
  expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('PNG Static Ad Renderer', () => {
  it('renders crisp PNGs with exact pixel dimensions for 1:1, 4:5, and 9:16', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const [usVsThem] = generateCreativeMatrix(brief, ['us-vs-them']);

    const square = await renderStaticAd(brief, usVsThem, '1:1');
    expect(readPngDimensions(square.pngBuffer)).toEqual({ width: 1080, height: 1080 });

    const feed = await renderStaticAd(brief, usVsThem, '4:5');
    expect(readPngDimensions(feed.pngBuffer)).toEqual({ width: 1080, height: 1350 });

    const story = await renderStaticAd(brief, usVsThem, '9:16');
    expect(readPngDimensions(story.pngBuffer)).toEqual({ width: 1080, height: 1920 });
  });

  it('renders all 6 templates cleanly without Satori layout errors', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const variants = generateCreativeMatrix(brief);

    for (const variant of variants) {
      const rendered = await renderStaticAd(brief, variant, '4:5');
      expect(readPngDimensions(rendered.pngBuffer)).toEqual({ width: 1080, height: 1350 });
      expect(rendered.pngBuffer.byteLength).toBeGreaterThan(15_000);
    }
  });
});
