import type { AngleFramework, CreativeBrief, CreativeVariant, RatioSpec } from '../types.js';

export interface SatoriNode {
  type: string;
  props: Record<string, unknown>;
}

export type SatoriChild = SatoriNode | string | number | null | undefined | false;

export interface TemplateRenderContext {
  brief: CreativeBrief;
  variant: CreativeVariant;
  ratio: RatioSpec;
}

export interface AdTemplate {
  id: AngleFramework;
  name: string;
  funnelStage: 'TOF' | 'MOF' | 'BOF';
  bestFor: string;
  description: string;
  render: (ctx: TemplateRenderContext) => SatoriNode;
}

/**
 * Tiny JSX-free hyperscript helper for Satori VDOM nodes.
 * Keeps templates dependency-free and easy for open-source contributors to author.
 */
export function el(
  type: string,
  style?: Record<string, unknown>,
  ...children: SatoriChild[]
): SatoriNode {
  const flatChildren = children.filter(
    (c): c is SatoriNode | string | number => c !== null && c !== undefined && c !== false,
  );

  const props: Record<string, unknown> = {};
  if (style) {
    props.style = style;
  }
  if (flatChildren.length === 1) {
    props.children = flatChildren[0];
  } else if (flatChildren.length > 1) {
    props.children = flatChildren;
  }

  return { type, props };
}

export function svgEl(
  width: number,
  height: number,
  viewBox: string,
  children: SatoriNode[],
  style?: Record<string, unknown>,
): SatoriNode {
  return {
    type: 'svg',
    props: {
      width,
      height,
      viewBox,
      fill: 'none',
      xmlns: 'http://www.w3.org/2000/svg',
      ...(style ? { style } : {}),
      children,
    },
  };
}

export function checkIcon(color: string, size = 26): SatoriNode {
  return svgEl(size, size, '0 0 24 24', [
    {
      type: 'circle',
      props: { cx: 12, cy: 12, r: 11, fill: color, fillOpacity: 0.18 },
    },
    {
      type: 'path',
      props: {
        d: 'M7.5 12.5L10.5 15.5L16.5 9',
        stroke: color,
        strokeWidth: 2.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
    },
  ]);
}

export function crossIcon(color: string, size = 26): SatoriNode {
  return svgEl(size, size, '0 0 24 24', [
    {
      type: 'circle',
      props: { cx: 12, cy: 12, r: 11, fill: color, fillOpacity: 0.14 },
    },
    {
      type: 'path',
      props: {
        d: 'M8.5 8.5L15.5 15.5M15.5 8.5L8.5 15.5',
        stroke: color,
        strokeWidth: 2.4,
        strokeLinecap: 'round',
      },
    },
  ]);
}

export function starIcon(color = '#FACC15', size = 30): SatoriNode {
  return svgEl(size, size, '0 0 24 24', [
    {
      type: 'path',
      props: {
        d: 'M12 2.5L14.95 8.48L21.55 9.44L16.77 14.1L17.9 20.68L12 17.58L6.1 20.68L7.23 14.1L2.45 9.44L9.05 8.48L12 2.5Z',
        fill: color,
      },
    },
  ]);
}

export function arrowRightIcon(color: string, size = 24): SatoriNode {
  return svgEl(size, size, '0 0 24 24', [
    {
      type: 'path',
      props: {
        d: 'M5 12H19M19 12L13 6M19 12L13 18',
        stroke: color,
        strokeWidth: 2.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
    },
  ]);
}

export function brandHeader(brief: CreativeBrief, badgeText?: string): SatoriNode {
  const { colors } = brief.brand;
  return el(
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
        alignItems: 'center',
        gap: 14,
      },
      el('div', {
        display: 'flex',
        width: 18,
        height: 18,
        borderRadius: 6,
        backgroundColor: colors.primary,
      }),
      el(
        'div',
        {
          display: 'flex',
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: colors.text,
        },
        brief.brand.name,
      ),
    ),
    badgeText
      ? el(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: colors.surface,
            border: `2px solid ${colors.primary}`,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: colors.text,
          },
          badgeText.toUpperCase(),
        )
      : null,
  );
}

export function ctaBlock(brief: CreativeBrief, ctaLabel: string, compact = false): SatoriNode {
  const { colors } = brief.brand;
  return el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: compact ? 14 : 18,
      width: '100%',
    },
    el(
      'div',
      {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        width: '100%',
        padding: compact ? '22px 32px' : '26px 36px',
        borderRadius: 18,
        backgroundColor: colors.ctaBackground,
        color: colors.ctaText,
        fontSize: compact ? 28 : 32,
        fontWeight: 800,
        letterSpacing: '-0.01em',
      },
      el('span', { display: 'flex' }, ctaLabel),
      arrowRightIcon(colors.ctaText, compact ? 26 : 30),
    ),
    brief.offer.guarantee
      ? el(
          'div',
          {
            display: 'flex',
            fontSize: compact ? 20 : 22,
            fontWeight: 500,
            color: colors.mutedText,
          },
          brief.offer.guarantee,
        )
      : null,
  );
}
