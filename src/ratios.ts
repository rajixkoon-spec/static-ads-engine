import type { AspectRatioId, RatioSpec } from './types.js';

/**
 * Standard paid social aspect ratios with platform UI safe zones (in pixels).
 * Safe zones protect critical headlines, proof, and CTAs from being obscured
 * by Meta, Instagram, and TikTok chrome (account header, captions, action rail).
 */
export const RATIO_SPECS: Record<AspectRatioId, RatioSpec> = {
  '1:1': {
    id: '1:1',
    label: 'Square Feed',
    width: 1080,
    height: 1080,
    placements: ['Meta Feed', 'Instagram Feed', 'LinkedIn Feed', 'X Feed'],
    safeZone: {
      top: 64,
      right: 64,
      bottom: 64,
      left: 64,
    },
  },
  '4:5': {
    id: '4:5',
    label: 'Vertical Feed (High-CTR)',
    width: 1080,
    height: 1350,
    placements: ['Meta Mobile Feed', 'Instagram Feed', 'Pinterest'],
    safeZone: {
      top: 72,
      right: 64,
      bottom: 84,
      left: 64,
    },
  },
  '9:16': {
    id: '9:16',
    label: 'Stories & Reels',
    width: 1080,
    height: 1920,
    placements: ['Instagram Stories', 'Instagram Reels', 'TikTok', 'YouTube Shorts'],
    safeZone: {
      top: 250, // Protects profile bar / status header
      right: 120, // Protects like/comment/share rail on Reels/TikTok
      bottom: 340, // Protects native CTA button & caption overlay
      left: 72,
    },
  },
};

export const ALL_RATIOS: AspectRatioId[] = ['1:1', '4:5', '9:16'];

export function getRatioSpec(ratio: AspectRatioId): RatioSpec {
  const spec = RATIO_SPECS[ratio];
  if (!spec) {
    throw new Error(`Unsupported aspect ratio "${ratio}". Supported: ${ALL_RATIOS.join(', ')}`);
  }
  return spec;
}

export function parseRatiosArg(input?: string): AspectRatioId[] {
  if (!input || input.trim().toLowerCase() === 'all') {
    return [...ALL_RATIOS];
  }
  const parts = input
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  const valid: AspectRatioId[] = [];
  for (const part of parts) {
    if (part === '1:1' || part === '4:5' || part === '9:16') {
      if (!valid.includes(part)) valid.push(part);
    } else {
      throw new Error(`Invalid ratio "${part}". Allowed values: 1:1, 4:5, 9:16, or all.`);
    }
  }
  if (valid.length === 0) {
    return [...ALL_RATIOS];
  }
  return valid;
}
