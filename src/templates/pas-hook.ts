import {
  brandHeader,
  checkIcon,
  crossIcon,
  ctaBlock,
  el,
  type AdTemplate,
  type TemplateRenderContext,
} from './types.js';

export const pasHookTemplate: AdTemplate = {
  id: 'pas-hook',
  name: 'Problem → Agitate → Solve',
  funnelStage: 'TOF',
  bestFor: 'Cold prospecting audiences feeling a specific, urgent workflow pain',
  description: 'Direct-response scroll-stopper contrasting current pain against the unlocked outcome.',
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

      // Hero Headline
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: isSquare ? 24 : 32,
          width: '100%',
        },
        el(
          'div',
          {
            display: 'flex',
            fontSize: isSquare ? 56 : isTall ? 68 : 62,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: colors.text,
          },
          variant.hook,
        ),

        // Pain vs Solution Cards
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            gap: isSquare ? 18 : 24,
            width: '100%',
          },
          // Pain box
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              width: '100%',
              padding: isSquare ? '26px 30px' : '34px 36px',
              borderRadius: 22,
              backgroundColor: colors.surface,
              border: '2px solid #EF444466',
            },
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: '#F87171',
              },
              crossIcon('#F87171', 24),
              el('span', { display: 'flex' }, 'THE OLD WAY (BOTTLENECK)'),
            ),
            el(
              'div',
              {
                display: 'flex',
                fontSize: isSquare ? 26 : 30,
                fontWeight: 600,
                lineHeight: 1.32,
                color: colors.mutedText,
              },
              brief.audience.primaryPain,
            ),
          ),

          // Solution box
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              width: '100%',
              padding: isSquare ? '26px 30px' : '34px 36px',
              borderRadius: 22,
              backgroundColor: `${colors.primary}26`,
              border: `2px solid ${colors.accent}`,
            },
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: colors.accent,
              },
              checkIcon(colors.accent, 24),
              el('span', { display: 'flex' }, `WITH ${brief.product.name.toUpperCase()}`),
            ),
            el(
              'div',
              {
                display: 'flex',
                fontSize: isSquare ? 28 : 32,
                fontWeight: 700,
                lineHeight: 1.3,
                color: colors.text,
              },
              brief.audience.desiredOutcome,
            ),
          ),
        ),

        // Trust badges row
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 14,
            width: '100%',
          },
          ...brief.proof.trustBadges.slice(0, 3).map((badge) =>
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                padding: '10px 18px',
                borderRadius: 12,
                backgroundColor: colors.surface,
                fontSize: 20,
                fontWeight: 600,
                color: colors.text,
              },
              checkIcon(colors.accent, 20),
              el('span', { display: 'flex' }, badge),
            ),
          ),
        ),
      ),

      ctaBlock(brief, variant.cta, isSquare),
    );
  },
};
