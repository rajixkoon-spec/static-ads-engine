import type { CreativeBrief } from '../types.js';

export type NumericClaimKind = 'currency' | 'percent' | 'multiplier' | 'number';

export interface NumericClaim {
  raw: string;
  value: number;
  kind: NumericClaimKind;
  currencySymbol?: string;
}

export interface NumberGroundingReport {
  grounded: boolean;
  totalAdClaims: number;
  matchedClaims: NumericClaim[];
  ungroundedClaims: NumericClaim[];
  sourceClaimsCount: number;
}

const ASPECT_RATIO_RE = /\b\d{1,2}:\d{1,2}\b/g;
const RATING_DENOM_RE = /\/\s*5(?:\.0)?\b/g;

/**
 * Matches numeric claims such as:
 * - Currency: $49, $49.99, $1,200, €29, £19, $1.5k
 * - Percent: 28%, 4.5%
 * - Multiplier: 3.4x, 10X
 * - Shorthand & formatted numbers: 1,200+, 1.2k, 2.5M, 14, 60
 */
const NUMERIC_TOKEN_RE =
  /(?:([$€£¥])\s*)?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?:\s*([kKmMbB])(?![a-zA-Z])|(%)|([xX])(?![a-zA-Z]))?/g;

const SUFFIX_MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  m: 1_000_000,
  b: 1_000_000_000,
};

/**
 * Extracts normalized numeric claims from arbitrary text while ignoring aspect ratios
 * (e.g. 1:1, 4:5, 9:16) and standard "/5" rating denominators.
 */
export function extractNumericClaims(text: string): NumericClaim[] {
  const sanitized = text.replace(ASPECT_RATIO_RE, ' ').replace(RATING_DENOM_RE, ' ');
  const claims: NumericClaim[] = [];

  for (const match of sanitized.matchAll(NUMERIC_TOKEN_RE)) {
    const [raw, currency, numStr, scaleSuffix, percentSign, multiplierSign] = match;
    const base = Number(numStr.replace(/,/g, ''));
    if (!Number.isFinite(base)) continue;

    const scale = scaleSuffix ? (SUFFIX_MULTIPLIERS[scaleSuffix.toLowerCase()] ?? 1) : 1;
    const value = Number((base * scale).toFixed(4));

    let kind: NumericClaimKind = 'number';
    if (currency) {
      kind = 'currency';
    } else if (percentSign) {
      kind = 'percent';
    } else if (multiplierSign) {
      kind = 'multiplier';
    }

    claims.push({
      raw: raw.trim(),
      value,
      kind,
      ...(currency ? { currencySymbol: currency } : {}),
    });
  }

  return claims;
}

function isClaimGrounded(claim: NumericClaim, sourceClaims: NumericClaim[]): boolean {
  return sourceClaims.some((src) => {
    if (src.value !== claim.value) return false;

    // Strict kind guard: a plain "20" in "20 minutes" must NOT ground a hallucinated "$20" or "20%".
    if (claim.kind === 'currency') {
      return src.kind === 'currency' && src.currencySymbol === claim.currencySymbol;
    }
    if (claim.kind === 'percent') {
      return src.kind === 'percent';
    }
    if (claim.kind === 'multiplier') {
      return src.kind === 'multiplier' || src.kind === 'number';
    }
    // A plain number in ad copy can match any source claim with the same normalized value.
    return true;
  });
}

/**
 * Collects all text fields from a CreativeBrief that act as canonical source truth.
 */
export function collectBriefSourceText(brief: CreativeBrief): string {
  const parts: string[] = [
    brief.brand.name,
    brief.brand.tagline ?? '',
    brief.product.name,
    brief.product.category,
    brief.product.oneLiner,
    brief.product.price ?? '',
    brief.audience.icp,
    brief.audience.primaryPain,
    brief.audience.desiredOutcome,
    brief.offer.headline,
    brief.offer.badge ?? '',
    brief.offer.cta,
    brief.offer.guarantee ?? '',
    brief.proof.headlineMetric.value,
    brief.proof.headlineMetric.label,
    brief.proof.rating ? `${brief.proof.rating.score} ${brief.proof.rating.count}` : '',
    brief.proof.testimonial.quote,
    ...brief.proof.trustBadges,
    ...brief.comparison.rows.flatMap((r) => [r.feature, r.us, r.them]),
    ...brief.benefits.flatMap((b) => [b.title, b.detail]),
    ...(brief.founderNote ? [brief.founderNote.title, ...brief.founderNote.paragraphs] : []),
    ...(brief.sourceFacts ?? []),
  ];

  return parts.filter(Boolean).join('\n');
}

/**
 * Collects customer-facing ad copy fields from a brief so they can be checked
 * against `brief.sourceFacts` (plus canonical `product.price` and `proof.rating`).
 */
export function collectBriefAdCopyText(brief: CreativeBrief): string {
  const parts: string[] = [
    brief.product.oneLiner,
    brief.audience.primaryPain,
    brief.audience.desiredOutcome,
    brief.offer.headline,
    brief.offer.badge ?? '',
    brief.offer.cta,
    brief.offer.guarantee ?? '',
    brief.proof.headlineMetric.value,
    brief.proof.headlineMetric.label,
    brief.proof.testimonial.quote,
    ...brief.proof.trustBadges,
    ...brief.comparison.rows.flatMap((r) => [r.us, r.them]),
    ...brief.benefits.flatMap((b) => [b.title, b.detail]),
    ...(brief.founderNote ? [brief.founderNote.title, ...brief.founderNote.paragraphs] : []),
  ];

  return parts.filter(Boolean).join('\n');
}

/**
 * Verifies that every numeric claim in `adText` is grounded in `sourceText`.
 * Prevents LLM-hallucinated prices, discount percentages, and fabricated proof stats.
 */
export function verifyNumbersAgainstSource(
  sourceText: string,
  adText: string,
): NumberGroundingReport {
  const sourceClaims = extractNumericClaims(sourceText);
  const adClaims = extractNumericClaims(adText);

  const matchedClaims: NumericClaim[] = [];
  const ungroundedClaims: NumericClaim[] = [];

  for (const claim of adClaims) {
    if (isClaimGrounded(claim, sourceClaims)) {
      matchedClaims.push(claim);
    } else {
      ungroundedClaims.push(claim);
    }
  }

  return {
    grounded: ungroundedClaims.length === 0,
    totalAdClaims: adClaims.length,
    matchedClaims,
    ungroundedClaims,
    sourceClaimsCount: sourceClaims.length,
  };
}

/**
 * Convenience wrapper to verify candidate ad copy (e.g. LLM-generated hooks/variants)
 * against a CreativeBrief.
 */
export function verifyAdNumbersAgainstBrief(
  brief: CreativeBrief,
  adText: string,
): NumberGroundingReport {
  return verifyNumbersAgainstSource(collectBriefSourceText(brief), adText);
}
