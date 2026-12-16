import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/qa/contrast.js';
import { lintBrief } from '../src/qa/linter.js';
import { loadBriefFromFile } from '../src/schema.js';

describe('WCAG Contrast Utilities', () => {
  it('computes exact 21:1 contrast for black vs white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBe(21);
  });

  it('computes 1:1 contrast for identical colors', () => {
    expect(contrastRatio('#6366F1', '#6366F1')).toBe(1);
  });

  it('handles 3-char hex shorthand', () => {
    expect(contrastRatio('#000', '#fff')).toBe(21);
  });
});

describe('Conversion Readiness QA Linter', () => {
  it('gives the example brief a passing Grade A score', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const report = lintBrief(brief);

    expect(report.passed).toBe(true);
    expect(report.summary.fail).toBe(0);
    expect(report.score).toBeGreaterThanOrEqual(90);
    expect(report.grade).toBe('A');
  });

  it('flags low contrast and overly dense headlines as fail', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const badBrief = {
      ...brief,
      brand: {
        ...brief.brand,
        colors: {
          ...brief.brand.colors,
          background: '#111111',
          text: '#222222',
          ctaBackground: '#22C55E',
          ctaText: '#34D399',
        },
      },
      offer: {
        ...brief.offer,
        headline:
          'This headline is way too long and verbose for anyone scrolling through Instagram or TikTok feeds on a mobile phone screen',
      },
    };

    const report = lintBrief(badBrief);
    expect(report.passed).toBe(false);
    expect(report.summary.fail).toBeGreaterThanOrEqual(3);
    expect(report.score).toBeLessThan(70);
  });
});
