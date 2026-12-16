import { arrowRightIcon, el, type AdTemplate, type TemplateRenderContext } from './types.js';

/**
 * Native "Notes App / Founder Memo" style ("ugly ad") designed to bypass banner blindness
 * in high-noise paid social feeds.
 */
export const founderNoteTemplate: AdTemplate = {
  id: 'founder-note',
  name: 'Native Founder Note (Ugly Ad)',
  funnelStage: 'TOF',
  bestFor: 'Pattern-interrupting feed fatigue with a native, editorial memo aesthetic',
  description: 'Clean Apple Notes-inspired memo with crisp typography, founder story, and P.S. offer.',
  render({ brief, variant, ratio }: TemplateRenderContext) {
    const isSquare = ratio.id === '1:1';
    const isTall = ratio.id === '9:16';

    const note = brief.founderNote ?? {
      dateLabel: 'Pinned Note • 2 min read',
      title: `Why we built ${brief.product.name}`,
      paragraphs: [
        `Most ${brief.audience.icp.toLowerCase()} are still stuck dealing with ${brief.audience.primaryPain.toLowerCase()}.`,
        `We built ${brief.product.name} so you can get ${brief.audience.desiredOutcome.toLowerCase()} — already delivering ${brief.proof.headlineMetric.value} ${brief.proof.headlineMetric.label}.`,
        `Try it yourself with zero friction: ${brief.offer.guarantee ?? brief.offer.cta}.`,
      ],
      signature: `— The ${brief.brand.name} Team`,
    };

    const paragraphs = note.paragraphs.slice(0, isSquare ? 3 : 4);

    return el(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: ratio.width,
        height: ratio.height,
        backgroundColor: '#FFFDF7',
        color: '#18181B',
        fontFamily: 'Plus Jakarta Sans',
        paddingTop: ratio.safeZone.top,
        paddingRight: ratio.safeZone.right,
        paddingBottom: ratio.safeZone.bottom,
        paddingLeft: ratio.safeZone.left,
      },
      // Top Notes-style bar
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          width: '100%',
        },
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            paddingBottom: 18,
            borderBottom: '2px solid #E7E5E4',
          },
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              fontSize: 22,
              fontWeight: 700,
              color: '#D97706',
            },
            el('div', {
              display: 'flex',
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: '#F59E0B',
            }),
            el('span', { display: 'flex' }, note.dateLabel ?? 'Pinned Note'),
          ),
          el(
            'div',
            {
              display: 'flex',
              fontSize: 21,
              fontWeight: 700,
              color: '#78716C',
            },
            brief.brand.name,
          ),
        ),

        // Note Title
        el(
          'div',
          {
            display: 'flex',
            fontSize: isSquare ? 48 : isTall ? 58 : 54,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            color: '#18181B',
          },
          note.title,
        ),
      ),

      // Memo Body Paragraphs
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: isSquare ? 22 : 28,
          width: '100%',
        },
        ...paragraphs.map((p) =>
          el(
            'div',
            {
              display: 'flex',
              fontSize: isSquare ? 28 : isTall ? 33 : 31,
              fontWeight: 500,
              lineHeight: 1.42,
              color: '#27272A',
            },
            p,
          ),
        ),
        el(
          'div',
          {
            display: 'flex',
            fontSize: isSquare ? 26 : 30,
            fontWeight: 800,
            color: '#18181B',
            paddingTop: 8,
          },
          note.signature,
        ),
      ),

      // P.S. Action Pill
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          width: '100%',
          padding: isSquare ? '24px 28px' : '28px 32px',
          borderRadius: 20,
          backgroundColor: '#FEF3C7',
          border: '2px solid #F59E0B',
        },
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 16,
          },
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              flex: 1,
            },
            el(
              'div',
              {
                display: 'flex',
                fontSize: 20,
                fontWeight: 800,
                color: '#92400E',
              },
              `P.S. ${brief.offer.badge ? brief.offer.badge.toUpperCase() : 'TRY IT TODAY'}`,
            ),
            el(
              'div',
              {
                display: 'flex',
                fontSize: 24,
                fontWeight: 700,
                color: '#18181B',
              },
              brief.offer.guarantee ?? brief.offer.headline,
            ),
          ),
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              padding: '18px 26px',
              borderRadius: 14,
              backgroundColor: '#18181B',
              color: '#FFFFFF',
              fontSize: 24,
              fontWeight: 800,
            },
            el('span', { display: 'flex' }, variant.cta),
            arrowRightIcon('#FFFFFF', 22),
          ),
        ),
      ),
    );
  },
};
