import {
  brandHeader,
  checkIcon,
  crossIcon,
  ctaBlock,
  el,
  type AdTemplate,
  type TemplateRenderContext,
} from './types.js';

export const usVsThemTemplate: AdTemplate = {
  id: 'us-vs-them',
  name: 'Us vs. Them Comparison',
  funnelStage: 'MOF',
  bestFor: 'Differentiation & switching problem-aware buyers from status-quo alternatives',
  description: 'High-contrast 2-column comparison table contrasting your product against legacy options.',
  render({ brief, variant, ratio }: TemplateRenderContext) {
    const { colors } = brief.brand;
    const isSquare = ratio.id === '1:1';
    const isTall = ratio.id === '9:16';
    const rows = brief.comparison.rows.slice(0, isSquare ? 4 : 5);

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
      // Top section: brand header + headline
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: isSquare ? 22 : 28,
          width: '100%',
        },
        brandHeader(brief, variant.badge),
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          },
          el(
            'div',
            {
              display: 'flex',
              fontSize: isSquare ? 48 : isTall ? 56 : 52,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: colors.text,
            },
            variant.hook,
          ),
          !isSquare
            ? el(
                'div',
                {
                  display: 'flex',
                  fontSize: 25,
                  fontWeight: 500,
                  lineHeight: 1.35,
                  color: colors.mutedText,
                },
                variant.subheadline,
              )
            : null,
        ),
      ),

      // Middle: Comparison Card
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          borderRadius: 24,
          backgroundColor: colors.surface,
          border: `2px solid ${colors.primary}55`,
          overflow: 'hidden',
        },
        // Table Header
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'row',
            width: '100%',
            padding: isSquare ? '20px 24px' : '24px 28px',
            borderBottom: `2px solid ${colors.background}`,
            backgroundColor: `${colors.primary}22`,
          },
          el(
            'div',
            {
              display: 'flex',
              width: '34%',
              fontSize: 20,
              fontWeight: 700,
              color: colors.mutedText,
            },
            'CRITERIA',
          ),
          el(
            'div',
            {
              display: 'flex',
              width: '34%',
              fontSize: 22,
              fontWeight: 800,
              color: colors.accent,
            },
            brief.product.name,
          ),
          el(
            'div',
            {
              display: 'flex',
              width: '32%',
              fontSize: 20,
              fontWeight: 700,
              color: colors.mutedText,
            },
            brief.comparison.competitorLabel,
          ),
        ),
        // Table Rows
        ...rows.map((row, index) =>
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              width: '100%',
              padding: isSquare ? '20px 24px' : isTall ? '30px 28px' : '24px 28px',
              borderBottom: index < rows.length - 1 ? `1px solid ${colors.background}` : 'none',
            },
            el(
              'div',
              {
                display: 'flex',
                width: '34%',
                paddingRight: 14,
                fontSize: isSquare ? 21 : 23,
                fontWeight: 700,
                color: colors.text,
              },
              row.feature,
            ),
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                width: '34%',
                paddingRight: 12,
                fontSize: isSquare ? 20 : 22,
                fontWeight: 700,
                color: colors.text,
              },
              checkIcon(colors.accent, 24),
              el('span', { display: 'flex', flex: 1 }, row.us),
            ),
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                width: '32%',
                fontSize: isSquare ? 19 : 21,
                fontWeight: 500,
                color: colors.mutedText,
              },
              crossIcon('#EF4444', 22),
              el('span', { display: 'flex', flex: 1 }, row.them),
            ),
          ),
        ),
      ),

      // Bottom CTA
      ctaBlock(brief, variant.cta, isSquare),
    );
  },
};
