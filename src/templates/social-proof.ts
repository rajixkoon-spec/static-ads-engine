import {
  brandHeader,
  ctaBlock,
  el,
  starIcon,
  type AdTemplate,
  type TemplateRenderContext,
} from './types.js';

export const socialProofTemplate: AdTemplate = {
  id: 'social-proof',
  name: 'Verified Social Proof Card',
  funnelStage: 'BOF',
  bestFor: 'Retargeting warm visitors & building immediate trust with peer outcomes',
  description: '5-star customer testimonial spotlight paired with quantified ROI metric and CTA.',
  render({ brief, variant, ratio }: TemplateRenderContext) {
    const { colors } = brief.brand;
    const isSquare = ratio.id === '1:1';
    const isTall = ratio.id === '9:16';
    const { testimonial, rating, headlineMetric } = brief.proof;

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

      // Center Quote + Outcome Spotlight
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: isSquare ? 24 : 32,
          width: '100%',
        },
        // Quote card
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            gap: isSquare ? 24 : 30,
            width: '100%',
            padding: isSquare ? '40px 42px' : isTall ? '56px 48px' : '48px 46px',
            borderRadius: 28,
            backgroundColor: colors.surface,
            border: `2px solid ${colors.primary}66`,
          },
          // 5 stars + rating label
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            },
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                gap: 6,
              },
              starIcon('#FACC15', 32),
              starIcon('#FACC15', 32),
              starIcon('#FACC15', 32),
              starIcon('#FACC15', 32),
              starIcon('#FACC15', 32),
            ),
            rating
              ? el(
                  'div',
                  {
                    display: 'flex',
                    fontSize: 22,
                    fontWeight: 700,
                    color: colors.accent,
                  },
                  `${rating.score.toFixed(1)} / 5.0 (${rating.count})`,
                )
              : null,
          ),

          // Main quote
          el(
            'div',
            {
              display: 'flex',
              fontSize: isSquare ? 40 : isTall ? 48 : 44,
              fontWeight: 700,
              lineHeight: 1.24,
              letterSpacing: '-0.02em',
              color: colors.text,
            },
            `"${testimonial.quote}"`,
          ),

          // Author row
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 18,
              paddingTop: 12,
              borderTop: `1px solid ${colors.background}`,
            },
            el(
              'div',
              {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 58,
                height: 58,
                borderRadius: 999,
                backgroundColor: colors.primary,
                color: '#FFFFFF',
                fontSize: 24,
                fontWeight: 800,
              },
              testimonial.author
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? '')
                .join(''),
            ),
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              },
              el(
                'div',
                {
                  display: 'flex',
                  fontSize: 25,
                  fontWeight: 800,
                  color: colors.text,
                },
                testimonial.author,
              ),
              testimonial.role
                ? el(
                    'div',
                    {
                      display: 'flex',
                      fontSize: 20,
                      fontWeight: 500,
                      color: colors.mutedText,
                    },
                    testimonial.role,
                  )
                : null,
            ),
          ),
        ),

        // Metric proof bar
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '24px 32px',
            borderRadius: 20,
            backgroundColor: `${colors.primary}20`,
            border: `2px solid ${colors.primary}55`,
          },
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'baseline',
              gap: 14,
            },
            el(
              'div',
              {
                display: 'flex',
                fontSize: 44,
                fontWeight: 800,
                color: colors.accent,
                letterSpacing: '-0.03em',
              },
              headlineMetric.value,
            ),
            el(
              'div',
              {
                display: 'flex',
                fontSize: 24,
                fontWeight: 600,
                color: colors.text,
              },
              headlineMetric.label,
            ),
          ),
        ),
      ),

      ctaBlock(brief, variant.cta, isSquare),
    );
  },
};
