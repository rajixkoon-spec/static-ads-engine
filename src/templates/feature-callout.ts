import {
  brandHeader,
  ctaBlock,
  el,
  type AdTemplate,
  type TemplateRenderContext,
} from './types.js';

export const featureCalloutTemplate: AdTemplate = {
  id: 'feature-callout',
  name: '4-Pillar Feature Callout',
  funnelStage: 'MOF',
  bestFor: 'Educating analytical buyers on 3–4 clear functional advantages',
  description: 'Structured 2x2 benefit grid with numbered callouts, offer headline, and CTA.',
  render({ brief, variant, ratio }: TemplateRenderContext) {
    const { colors } = brief.brand;
    const isSquare = ratio.id === '1:1';
    const isTall = ratio.id === '9:16';
    const benefits = brief.benefits.slice(0, 4);

    // Pair into rows of 2 for Satori flexbox layout (Satori does not support CSS grid)
    const rows: Array<typeof benefits> = [];
    for (let i = 0; i < benefits.length; i += 2) {
      rows.push(benefits.slice(i, i + 2));
    }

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
      // Top section
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: isSquare ? 20 : 28,
          width: '100%',
        },
        brandHeader(brief, variant.badge),
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          },
          el(
            'div',
            {
              display: 'flex',
              fontSize: isSquare ? 50 : isTall ? 60 : 54,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              color: colors.text,
            },
            variant.hook,
          ),
          el(
            'div',
            {
              display: 'flex',
              fontSize: isSquare ? 23 : 26,
              fontWeight: 500,
              lineHeight: 1.35,
              color: colors.mutedText,
            },
            variant.subheadline,
          ),
        ),
      ),

      // 2x2 Benefit Grid
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: isSquare ? 18 : 22,
          width: '100%',
        },
        ...rows.map((pair, rowIndex) =>
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              gap: isSquare ? 18 : 22,
              width: '100%',
            },
            ...pair.map((item, colIndex) => {
              const num = `0${rowIndex * 2 + colIndex + 1}`;
              return el(
                'div',
                {
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                  flex: 1,
                  padding: isSquare ? '24px 26px' : isTall ? '36px 28px' : '30px 28px',
                  borderRadius: 22,
                  backgroundColor: colors.surface,
                  border: `2px solid ${colors.primary}44`,
                },
                el(
                  'div',
                  {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: `${colors.primary}2A`,
                    color: colors.accent,
                    fontSize: 20,
                    fontWeight: 800,
                  },
                  num,
                ),
                el(
                  'div',
                  {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  },
                  el(
                    'div',
                    {
                      display: 'flex',
                      fontSize: isSquare ? 25 : 27,
                      fontWeight: 800,
                      lineHeight: 1.2,
                      color: colors.text,
                    },
                    item.title,
                  ),
                  el(
                    'div',
                    {
                      display: 'flex',
                      fontSize: isSquare ? 19 : 21,
                      fontWeight: 500,
                      lineHeight: 1.38,
                      color: colors.mutedText,
                    },
                    item.detail,
                  ),
                ),
              );
            }),
          ),
        ),
      ),

      ctaBlock(brief, variant.cta, isSquare),
    );
  },
};
