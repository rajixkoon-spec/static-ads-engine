import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lintBrief } from '../src/qa/linter.js';
import {
  extractNumericClaims,
  verifyAdNumbersAgainstBrief,
  verifyNumbersAgainstSource,
} from '../src/qa/number-grounding.js';
import { loadBriefFromFile } from '../src/schema.js';

describe('Number-Grounding QA Check', () => {
  it('catches hallucinated prices and discount percentages not present in source text', () => {
    const source = 'PulseKit costs $49/mo with a 14-day free trial and cuts CPA by 28%.';
    const adCopy = 'Get PulseKit for only $19/mo — save 50% today!';

    const report = verifyNumbersAgainstSource(source, adCopy);
    expect(report.grounded).toBe(false);
    expect(report.ungroundedClaims.map((c) => c.raw)).toEqual(['$19', '50%']);
  });

  it('prevents plain numbers from falsely grounding currency or percentage claims', () => {
    const source = 'Delivered in 20 days with 50 templates included.';
    const adCopy = 'Only $20 today — 50% OFF!';

    const report = verifyNumbersAgainstSource(source, adCopy);
    expect(report.grounded).toBe(false);
    expect(report.ungroundedClaims.map((c) => c.raw)).toEqual(['$20', '50%']);
  });

  it('normalizes equivalent number formats ($49/mo -> $49, 1,200+ -> 1.2k)', () => {
    const source = 'Trusted by 1,200+ marketers at $49/mo for 3.4x faster creative testing.';
    const adCopy = 'Join 1.2k marketers — start at $49 for 3.4x faster testing.';

    const report = verifyNumbersAgainstSource(source, adCopy);
    expect(report.grounded).toBe(true);
    expect(report.ungroundedClaims).toHaveLength(0);
    expect(report.matchedClaims).toHaveLength(3);
  });

  it('ignores aspect ratios (1:1, 4:5, 9:16) and /5 rating denominators', () => {
    const claims = extractNumericClaims('Rated 4.9/5 across 1:1, 4:5, and 9:16 placements.');
    expect(claims.map((c) => c.raw)).toEqual(['4.9']);
  });

  it('verifies candidate ad copy cleanly against a loaded CreativeBrief', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));

    const valid = verifyAdNumbersAgainstBrief(
      brief,
      'Ship 18 static ads in 60 seconds — $49/mo after your 14-day trial. Rated 4.9/5 by 1.2k marketers.',
    );
    expect(valid.grounded).toBe(true);

    const hallucinated = verifyAdNumbersAgainstBrief(
      brief,
      'Launch 18 static ads for just $9/mo — 70% off this week only!',
    );
    expect(hallucinated.grounded).toBe(false);
    expect(hallucinated.ungroundedClaims.map((c) => c.raw)).toEqual(['$9', '70%']);
  });

  it('fails lintBrief when ad copy contains a number missing from sourceFacts', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const badBrief = {
      ...brief,
      offer: {
        ...brief.offer,
        headline: 'Save 80% — Ship Static Ads for $9/mo',
      },
    };

    const report = lintBrief(badBrief);
    expect(report.passed).toBe(false);
    const groundingCheck = report.checks.find((c) => c.ruleId === 'proof.grounded-numbers');
    expect(groundingCheck?.severity).toBe('fail');
    expect(groundingCheck?.message).toContain('80%');
    expect(groundingCheck?.message).toContain('$9');
  });

  it('fails lintBrief even without sourceFacts when offer price contradicts product.price', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const noFactsBrief = {
      ...brief,
      sourceFacts: undefined,
      offer: {
        ...brief.offer,
        headline: 'Get PulseKit Today for Just $19/mo',
      },
    };

    const report = lintBrief(noFactsBrief);
    expect(report.passed).toBe(false);
    const groundingCheck = report.checks.find((c) => c.ruleId === 'proof.grounded-numbers');
    expect(groundingCheck?.severity).toBe('fail');
    expect(groundingCheck?.message).toContain('$19');
  });
});
