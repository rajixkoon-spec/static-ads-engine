import { contrastRatio } from './contrast.js';
import {
  collectBriefAdCopyText,
  extractNumericClaims,
  verifyNumbersAgainstSource,
} from './number-grounding.js';
import type { CreativeBrief, QaCheckResult, QaReport } from '../types.js';

const STRONG_CTA_VERBS = [
  'get',
  'start',
  'try',
  'claim',
  'build',
  'shop',
  'unlock',
  'save',
  'book',
  'download',
  'switch',
  'join',
  'see',
  'ship',
  'launch',
  'order',
  'grab',
  'discover',
];

function wordCount(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

/**
 * Evaluates a creative brief against direct-response static ad best practices:
 * 1. Visual readability & WCAG contrast (mobile thumb-stop clarity)
 * 2. Copy scannability (short hooks, punchy CTAs, non-bloated quotes)
 * 3. Direct-response fundamentals (quantified proof, risk reversal, clear differentiation)
 */
export function lintBrief(brief: CreativeBrief): QaReport {
  const checks: QaCheckResult[] = [];
  const { colors } = brief.brand;

  // 1. Primary text on canvas background contrast
  const bgTextRatio = contrastRatio(colors.background, colors.text);
  if (bgTextRatio >= 7) {
    checks.push({
      ruleId: 'contrast.canvas-text',
      category: 'contrast',
      severity: 'pass',
      message: `Excellent primary text contrast on canvas (${bgTextRatio}:1, WCAG AAA).`,
      metric: `${bgTextRatio}:1`,
    });
  } else if (bgTextRatio >= 4.5) {
    checks.push({
      ruleId: 'contrast.canvas-text',
      category: 'contrast',
      severity: 'pass',
      message: `Primary text contrast meets mobile readability standard (${bgTextRatio}:1, WCAG AA).`,
      metric: `${bgTextRatio}:1`,
    });
  } else {
    checks.push({
      ruleId: 'contrast.canvas-text',
      category: 'contrast',
      severity: 'fail',
      message: `Primary text contrast on canvas is too low (${bgTextRatio}:1).`,
      recommendation: 'Increase contrast between brand.colors.background and brand.colors.text to at least 4.5:1.',
      metric: `${bgTextRatio}:1`,
    });
  }

  // 2. Surface card text contrast
  const surfaceTextRatio = contrastRatio(colors.surface, colors.text);
  if (surfaceTextRatio >= 4.5) {
    checks.push({
      ruleId: 'contrast.surface-text',
      category: 'contrast',
      severity: 'pass',
      message: `Card surface text contrast is crisp (${surfaceTextRatio}:1).`,
      metric: `${surfaceTextRatio}:1`,
    });
  } else {
    checks.push({
      ruleId: 'contrast.surface-text',
      category: 'contrast',
      severity: 'fail',
      message: `Card text on surface lacks contrast (${surfaceTextRatio}:1).`,
      recommendation: 'Ensure brand.colors.surface and brand.colors.text have >= 4.5:1 contrast.',
      metric: `${surfaceTextRatio}:1`,
    });
  }

  // 3. CTA button contrast (critical for click-through)
  const ctaRatio = contrastRatio(colors.ctaBackground, colors.ctaText);
  if (ctaRatio >= 4.5) {
    checks.push({
      ruleId: 'contrast.cta-button',
      category: 'contrast',
      severity: 'pass',
      message: `CTA button contrast pops cleanly (${ctaRatio}:1).`,
      metric: `${ctaRatio}:1`,
    });
  } else {
    checks.push({
      ruleId: 'contrast.cta-button',
      category: 'contrast',
      severity: 'fail',
      message: `CTA button text is hard to read (${ctaRatio}:1).`,
      recommendation: 'Adjust brand.colors.ctaBackground / ctaText to >= 4.5:1 so the CTA button stands out on mobile.',
      metric: `${ctaRatio}:1`,
    });
  }

  // 4. CTA button visibility against canvas
  const ctaPopRatio = contrastRatio(colors.background, colors.ctaBackground);
  if (ctaPopRatio >= 3) {
    checks.push({
      ruleId: 'contrast.cta-pop',
      category: 'contrast',
      severity: 'pass',
      message: `CTA button stands out distinctly against background (${ctaPopRatio}:1).`,
      metric: `${ctaPopRatio}:1`,
    });
  } else {
    checks.push({
      ruleId: 'contrast.cta-pop',
      category: 'contrast',
      severity: 'warn',
      message: `CTA button blends into background (${ctaPopRatio}:1).`,
      recommendation: 'Use a higher-contrast accent color for ctaBackground (>= 3:1 vs background).',
      metric: `${ctaPopRatio}:1`,
    });
  }

  // 5. Offer headline scannability (3-second mobile test)
  const headlineWords = wordCount(brief.offer.headline);
  if (headlineWords <= 10) {
    checks.push({
      ruleId: 'copy.headline-scannable',
      category: 'copy',
      severity: 'pass',
      message: `Offer headline is punchy and scannable (${headlineWords} words).`,
      metric: `${headlineWords} words`,
    });
  } else if (headlineWords <= 14) {
    checks.push({
      ruleId: 'copy.headline-scannable',
      category: 'copy',
      severity: 'warn',
      message: `Offer headline is slightly long (${headlineWords} words) for a 2-second thumb-stop.`,
      recommendation: 'Trim offer.headline to 10 words or fewer.',
      metric: `${headlineWords} words`,
    });
  } else {
    checks.push({
      ruleId: 'copy.headline-scannable',
      category: 'copy',
      severity: 'fail',
      message: `Offer headline is too dense (${headlineWords} words) for a static ad.`,
      recommendation: 'Rewrite offer.headline to a punchy 5–10 word hook.',
      metric: `${headlineWords} words`,
    });
  }

  // 6. Action-oriented, concise CTA
  const ctaWords = wordCount(brief.offer.cta);
  const firstCtaWord = brief.offer.cta.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  const hasActionVerb = STRONG_CTA_VERBS.includes(firstCtaWord);
  if (ctaWords <= 5 && hasActionVerb) {
    checks.push({
      ruleId: 'copy.cta-actionable',
      category: 'offer',
      severity: 'pass',
      message: `CTA "${brief.offer.cta}" is concise and action-driven.`,
      metric: `${ctaWords} words`,
    });
  } else if (ctaWords <= 6) {
    checks.push({
      ruleId: 'copy.cta-actionable',
      category: 'offer',
      severity: 'warn',
      message: `CTA "${brief.offer.cta}" could start with a stronger direct-response verb.`,
      recommendation: 'Start offer.cta with an action verb like "Start", "Get", "Try", "Claim", or "Save" (2–5 words).',
      metric: `${ctaWords} words`,
    });
  } else {
    checks.push({
      ruleId: 'copy.cta-actionable',
      category: 'offer',
      severity: 'fail',
      message: `CTA is too long (${ctaWords} words) and may wrap awkwardly on buttons.`,
      recommendation: 'Keep offer.cta between 2 and 5 words.',
      metric: `${ctaWords} words`,
    });
  }

  // 7. Quantified headline proof metric
  const hasDigitInMetric = /\d/.test(brief.proof.headlineMetric.value);
  if (hasDigitInMetric) {
    checks.push({
      ruleId: 'proof.quantified-metric',
      category: 'proof',
      severity: 'pass',
      message: `Quantified proof metric present ("${brief.proof.headlineMetric.value} ${brief.proof.headlineMetric.label}").`,
      metric: brief.proof.headlineMetric.value,
    });
  } else {
    checks.push({
      ruleId: 'proof.quantified-metric',
      category: 'proof',
      severity: 'warn',
      message: 'Headline proof metric does not include a concrete number.',
      recommendation: 'Use a specific number (e.g. "3.4x", "42%", "$180/mo", "14 mins") to anchor credibility.',
    });
  }

  // 8. Risk reversal / guarantee
  if (brief.offer.guarantee && brief.offer.guarantee.trim().length > 0) {
    checks.push({
      ruleId: 'offer.risk-reversal',
      category: 'offer',
      severity: 'pass',
      message: `Risk-reversal guarantee included ("${brief.offer.guarantee}").`,
    });
  } else {
    checks.push({
      ruleId: 'offer.risk-reversal',
      category: 'offer',
      severity: 'warn',
      message: 'No risk-reversal or guarantee specified.',
      recommendation: 'Add offer.guarantee (e.g. "30-day money-back guarantee" or "Free tier, no card needed") to reduce click friction.',
    });
  }

  // 9. Testimonial quote brevity (keeps social proof card readable)
  const quoteWords = wordCount(brief.proof.testimonial.quote);
  if (quoteWords <= 28) {
    checks.push({
      ruleId: 'proof.testimonial-length',
      category: 'proof',
      severity: 'pass',
      message: `Testimonial quote fits cleanly on mobile cards (${quoteWords} words).`,
      metric: `${quoteWords} words`,
    });
  } else {
    checks.push({
      ruleId: 'proof.testimonial-length',
      category: 'proof',
      severity: 'warn',
      message: `Testimonial quote is long (${quoteWords} words) and may reduce scannability.`,
      recommendation: 'Trim proof.testimonial.quote to <= 25 words focusing on one concrete result.',
      metric: `${quoteWords} words`,
    });
  }

  // 10. Comparison table completeness
  const rowCount = brief.comparison.rows.length;
  if (rowCount >= 4 && rowCount <= 5) {
    checks.push({
      ruleId: 'layout.comparison-density',
      category: 'layout',
      severity: 'pass',
      message: `Us-vs-Them table has ideal row count (${rowCount} rows) for quick visual scanning.`,
      metric: `${rowCount} rows`,
    });
  } else {
    checks.push({
      ruleId: 'layout.comparison-density',
      category: 'layout',
      severity: 'warn',
      message: `Us-vs-Them table has ${rowCount} rows; 4–5 rows convert best visually.`,
      recommendation: 'Use 4 or 5 high-contrast comparison rows.',
      metric: `${rowCount} rows`,
    });
  }

  // 11. Number-grounding check (catches hallucinated prices, discounts, and unverified metrics)
  if (brief.sourceFacts && brief.sourceFacts.length > 0) {
    const canonicalSource = [
      ...brief.sourceFacts,
      brief.product.price ?? '',
      brief.proof.rating ? `${brief.proof.rating.score} ${brief.proof.rating.count}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const grounding = verifyNumbersAgainstSource(canonicalSource, collectBriefAdCopyText(brief));
    if (grounding.grounded) {
      checks.push({
        ruleId: 'proof.grounded-numbers',
        category: 'proof',
        severity: 'pass',
        message: `All ${grounding.totalAdClaims} numeric claim(s) in ad copy are grounded in sourceFacts.`,
        metric: `${grounding.matchedClaims.length}/${grounding.totalAdClaims} grounded`,
      });
    } else {
      const uniqueUngrounded = Array.from(new Set(grounding.ungroundedClaims.map((c) => c.raw)));
      checks.push({
        ruleId: 'proof.grounded-numbers',
        category: 'proof',
        severity: 'fail',
        message: `Found ungrounded number(s) not present in sourceFacts: ${uniqueUngrounded.join(', ')}.`,
        recommendation:
          'Remove hallucinated prices/stats from ad copy or add verified source data to brief.sourceFacts.',
        metric: `${uniqueUngrounded.length} ungrounded`,
      });
    }
  } else if (brief.product.price) {
    // Even without sourceFacts, verify currency claims in offer/headline match product.price
    const priceClaims = extractNumericClaims(brief.product.price).filter(
      (c) => c.kind === 'currency',
    );
    const offerCopy = [
      brief.offer.headline,
      brief.offer.badge ?? '',
      brief.offer.cta,
      brief.offer.guarantee ?? '',
      brief.product.oneLiner,
    ].join('\n');
    const currencyInOffer = extractNumericClaims(offerCopy).filter((c) => c.kind === 'currency');
    const mismatchedPrices = currencyInOffer.filter(
      (c) => !priceClaims.some((p) => p.value === c.value && p.currencySymbol === c.currencySymbol),
    );

    if (mismatchedPrices.length > 0) {
      const bad = Array.from(new Set(mismatchedPrices.map((c) => c.raw)));
      checks.push({
        ruleId: 'proof.grounded-numbers',
        category: 'proof',
        severity: 'fail',
        message: `Offer copy mentions price(s) ${bad.join(', ')} that do not match product.price (${brief.product.price}).`,
        recommendation: 'Align offer pricing with product.price or declare approved pricing in sourceFacts.',
        metric: `${bad.length} mismatched`,
      });
    }
  }

  const summary = {
    pass: checks.filter((c) => c.severity === 'pass').length,
    warn: checks.filter((c) => c.severity === 'warn').length,
    fail: checks.filter((c) => c.severity === 'fail').length,
  };

  // Weighted Conversion Readiness Score (0-100)
  const rawScore = 100 - summary.fail * 18 - summary.warn * 6;
  const score = Math.max(0, Math.min(100, rawScore));

  const grade: QaReport['grade'] =
    score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';

  return {
    briefId: brief.id,
    score,
    grade,
    passed: summary.fail === 0,
    summary,
    checks,
  };
}
