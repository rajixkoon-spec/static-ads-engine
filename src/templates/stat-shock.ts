import {
  brandHeader,
  checkIcon,
  ctaBlock,
  el,
  type AdTemplate,
  type TemplateRenderContext,
} from './types.js';

export const statShockTemplate: AdTemplate = {
  id: 'stat-shock',
  name: 'Big Metric / Stat Shock',
  funnelStage: 'TOF',
  bestFor: 'Stopping thumbs fast with a concrete, undeniable numerical proof anchor',
  description: 'Oversized hero metric with crisp proof subheadline, trust badges, and high-contrast CTA.',
  render({ brief, variant, ratio }: TemplateRenderContext) {
    const { colors } = brief.brand;
    const isSquare = ratio.id === '1:1';
    const isTall = ratio.id === '9:16';

    return el(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: ratio.width,
        height: ratio.height,
        backgroundColor: colors.background,
        color: colors.text,
        fontFamily: 'Plus Jakarta Sans',
        paddingTop: ratio.safeZone.top,
        paddingRight: ratio.safeZone.right,
        paddingBottom: ratio.safeZone.bottom,
        paddingLeft: ratio.safeZone.left,
      },
      brandHeader(brief, variant.badge),

      // Oversized Hero Stat Card
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isSquare ? 20 : 28,
          width: '100%',
          padding: isSquare ? '48px 40px' : isTall ? '84px 44px' : '64px 44px',
          borderRadius: 32,
          backgroundColor: colors.surface,
          border: `2px solid ${colors.primary}66`,
          textAlign: 'center',
        },
        el(
          'div',
          {
            display: 'flex',
            fontSize: isSquare ? 154 : isTall ? 188 : 172,
            fontWeight: 800,
            lineHeight: 0.95,
            letterSpacing: '-0.05em',
            color: colors.accent,
          },
          brief.proof.headlineMetric.value,
        ),
        el(
          'div',
          {
            display: 'flex',
            fontSize: isSquare ? 40 : 48,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: colors.text,
            textAlign: 'center',
          },
          brief.proof.headlineMetric.label,
        ),
        el('div', {
          display: 'flex',
          width: 110,
          height: 5,
          borderRadius: 999,
          backgroundColor: colors.primary,
        }),
        el(
          'div',
          {
            display: 'flex',
            fontSize: isSquare ? 26 : 30,
            fontWeight: 500,
            lineHeight: 1.35,
            color: colors.mutedText,
            textAlign: 'center',
          },
          brief.offer.headline,
        ),
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 14,
            marginTop: 8,
          },
          ...brief.proof.trustBadges.slice(0, 3).map((badge) =>
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                padding: '10px 16px',
                borderRadius: 999,
                backgroundColor: colors.background,
                fontSize: 19,
                fontWeight: 600,
                color: colors.text,
              },
              checkIcon(colors.accent, 19),
              el('span', { display: 'flex' }, badge),
            ),
          ),
        ),
      ),

      ctaBlock(brief, variant.cta, isSquare),
    );
  },
};
