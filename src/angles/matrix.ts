import type { AngleFramework, CreativeBrief, CreativeVariant } from '../types.js';

/**
 * Generates a structured direct-response creative testing matrix from a single brief.
 * Each variant targets a distinct psychological buying trigger across TOF / MOF / BOF.
 */
export function generateCreativeMatrix(
  brief: CreativeBrief,
  selectedTemplates?: AngleFramework[],
): CreativeVariant[] {
  const allVariants: CreativeVariant[] = [
    {
      id: `${brief.id}__us-vs-them`,
      templateId: 'us-vs-them',
      frameworkName: 'Us vs. Them Comparison',
      funnelStage: 'MOF',
      hook: `Why ${brief.audience.icp} are switching from ${brief.comparison.competitorLabel}`,
      subheadline: brief.product.oneLiner,
      cta: brief.offer.cta,
      badge: brief.offer.badge ?? 'SIDE-BY-SIDE',
      hypothesis: 'High-contrast comparison tables clarify differentiation in under 3 seconds for problem-aware buyers.',
    },
    {
      id: `${brief.id}__social-proof`,
      templateId: 'social-proof',
      frameworkName: 'Verified Social Proof Card',
      funnelStage: 'BOF',
      hook: `"${brief.proof.testimonial.quote}"`,
      subheadline: `${brief.proof.headlineMetric.value} ${brief.proof.headlineMetric.label} for ${brief.audience.icp}`,
      cta: brief.offer.cta,
      badge: brief.proof.rating
        ? `RATED ${brief.proof.rating.score.toFixed(1)}/5 BY ${brief.proof.rating.count.toUpperCase()}`
        : 'VERIFIED CUSTOMER',
      hypothesis: 'Peer validation plus a concrete outcome reduces skepticism for warm retargeting and high-intent audiences.',
    },
    {
      id: `${brief.id}__pas-hook`,
      templateId: 'pas-hook',
      frameworkName: 'Problem → Agitate → Solve',
      funnelStage: 'TOF',
      hook: brief.offer.headline,
      subheadline: `Stop dealing with ${brief.audience.primaryPain.toLowerCase()}. Start achieving ${brief.audience.desiredOutcome.toLowerCase()}.`,
      cta: brief.offer.cta,
      badge: `FOR ${brief.audience.icp.toUpperCase()}`,
      hypothesis: 'Calling out the exact pain point immediately stops scrolling among cold audiences experiencing the bottleneck.',
    },
    {
      id: `${brief.id}__stat-shock`,
      templateId: 'stat-shock',
      frameworkName: 'Big Metric / Stat Shock',
      funnelStage: 'TOF',
      hook: `${brief.proof.headlineMetric.value} ${brief.proof.headlineMetric.label}`,
      subheadline: brief.offer.headline,
      cta: brief.offer.cta,
      badge: brief.offer.badge ?? 'PROVEN RESULTS',
      hypothesis: 'An oversized, specific data point creates instant curiosity and anchors perceived ROI before the reader sees the price.',
    },
    {
      id: `${brief.id}__feature-callout`,
      templateId: 'feature-callout',
      frameworkName: '4-Pillar Feature Callout',
      funnelStage: 'MOF',
      hook: brief.offer.headline,
      subheadline: brief.product.oneLiner,
      cta: brief.offer.cta,
      badge: brief.offer.badge ?? brief.product.category.toUpperCase(),
      hypothesis: 'Scannable benefit blocks let analytical buyers self-qualify key capabilities without reading a wall of text.',
    },
    {
      id: `${brief.id}__founder-note`,
      templateId: 'founder-note',
      frameworkName: 'Native Founder Note (Ugly Ad)',
      funnelStage: 'TOF',
      hook: brief.founderNote?.title ?? `Why we built ${brief.product.name}`,
      subheadline: brief.product.oneLiner,
      cta: brief.offer.cta,
      badge: 'NATIVE MEMO',
      hypothesis: 'Low-polish, native note-style creatives bypass banner blindness in crowded social feeds.',
    },
  ];

  if (!selectedTemplates || selectedTemplates.length === 0) {
    return allVariants;
  }

  return allVariants.filter((v) => selectedTemplates.includes(v.templateId));
}
