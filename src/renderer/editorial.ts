import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { el, type SatoriNode } from '../templates/types.js';
import { loadBundledFonts } from './fonts.js';

export async function fileToDataUri(filePath: string): Promise<string> {
  const buf = await readFile(filePath);
  const ext = extname(filePath).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : 'image/jpeg';
  return `data:${mime};base64,${buf.toString('base64')}`;
}

export interface EditorialCanvasSpec {
  width: number;
  height: number;
}

export interface IngredientBedHeroInput {
  skeleton: 'ingredient-bed-hero';
  canvas: EditorialCanvasSpec;
  heroImagePath: string;
  headlineLines: string[];
  bottomPillText: string;
  bottomMicroText: string;
  pillTextColor?: string;
}

export interface IngredientStackRow {
  imagePath: string;
  title: string;
  subtitle: string;
}

export interface IngredientStackInput {
  skeleton: 'ingredient-stack';
  canvas: EditorialCanvasSpec;
  backgroundColor: string;
  inkColor: string;
  mutedColor: string;
  headlineLines: string[];
  introLines: string[];
  rows: IngredientStackRow[];
  bottomHeroImagePath: string;
}

export interface NativeUgcSteppedInput {
  skeleton: 'native-ugc-stepped';
  canvas: EditorialCanvasSpec;
  heroImagePath: string;
  primaryLines: string[];
  accentLines?: string[];
  topOffsetPx?: number;
}

export interface MinimalHandEditorialInput {
  skeleton: 'minimal-hand-editorial';
  canvas: EditorialCanvasSpec;
  heroImagePath: string;
  headline: string;
  subLines: string[];
  inkColor?: string;
  mutedColor?: string;
  topOffsetPx?: number;
}

export interface WatercolorReverseHookInput {
  skeleton: 'watercolor-reverse-hook';
  canvas: EditorialCanvasSpec;
  heroImagePath: string;
  headlineLines: string[];
  subLines: string[];
  badgeLines: string[];
  inkColor?: string;
  badgeColor?: string;
  badgeTextColor?: string;
}

export interface DarkLuxurySpotlightInput {
  skeleton: 'dark-luxury-spotlight';
  canvas: EditorialCanvasSpec;
  heroImagePath: string;
  wordmark: string;
  headline: string;
  subLines: string[];
  pillText: string;
}

export type EditorialAdInput =
  | IngredientBedHeroInput
  | IngredientStackInput
  | NativeUgcSteppedInput
  | MinimalHandEditorialInput
  | WatercolorReverseHookInput
  | DarkLuxurySpotlightInput;

function imgEl(src: string, style: Record<string, unknown>): SatoriNode {
  return {
    type: 'img',
    props: {
      src,
      style,
    },
  };
}

/**
 * Renders stepped per-line native social UGC highlight bars (r=11px, slight vertical overlap)
 * so each line hugs its own exact width instead of forming one wide graphic rectangle.
 */
function steppedUgcBlock(
  lines: string[],
  opts: {
    bg: string;
    color: string;
    fontSize: number;
    align: 'center' | 'flex-start';
    paddingX: number;
    paddingY: number;
    radius: number;
  },
): SatoriNode {
  return el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      alignItems: opts.align,
    },
    ...lines.map((line, idx) =>
      el(
        'div',
        {
          display: 'flex',
          backgroundColor: opts.bg,
          color: opts.color,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: opts.fontSize,
          fontWeight: 600,
          lineHeight: 1.24,
          letterSpacing: '-0.015em',
          paddingTop: opts.paddingY,
          paddingBottom: opts.paddingY,
          paddingLeft: opts.paddingX,
          paddingRight: opts.paddingX,
          borderRadius: opts.radius,
          marginTop: idx === 0 ? 0 : -5,
        },
        line,
      ),
    ),
  );
}

export async function renderEditorialAd(input: EditorialAdInput): Promise<{ svg: string; png: Buffer }> {
  const fonts = await loadBundledFonts();
  const { width, height } = input.canvas;

  let root: SatoriNode;

  if (input.skeleton === 'ingredient-bed-hero') {
    const heroUri = await fileToDataUri(input.heroImagePath);
    root = el(
      'div',
      {
        display: 'flex',
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#160D08',
      },
      imgEl(heroUri, {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        objectFit: 'cover',
      }),
      // Soft top & bottom scrim for ultra-crisp legibility without feeling like a box
      el('div', {
        display: 'flex',
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height: Math.round(height * 0.28),
        backgroundImage: 'linear-gradient(180deg, rgba(16,8,4,0.62) 0%, rgba(16,8,4,0) 100%)',
      }),
      el('div', {
        display: 'flex',
        position: 'absolute',
        bottom: 0,
        left: 0,
        width,
        height: Math.round(height * 0.28),
        backgroundImage: 'linear-gradient(0deg, rgba(16,8,4,0.68) 0%, rgba(16,8,4,0) 100%)',
      }),
      // Top centered soft lowercase headline (prime_2.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'absolute',
          top: Math.round(height * 0.115),
          left: 80,
          right: 80,
          textAlign: 'center',
        },
        ...input.headlineLines.map((line) =>
          el(
            'div',
            {
              display: 'flex',
              fontFamily: 'Plus Jakarta Sans',
              fontSize: 58,
              fontWeight: 600,
              lineHeight: 1.18,
              letterSpacing: '-0.025em',
              color: '#FFFFFF',
              textShadow: '0 4px 20px rgba(0,0,0,0.45)',
            },
            line,
          ),
        ),
      ),
      // Bottom white pill + uppercase micro-tag (prime_2.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          position: 'absolute',
          bottom: Math.round(height * 0.105),
          left: 64,
          right: 64,
        },
        el(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 22,
            paddingBottom: 22,
            paddingLeft: 48,
            paddingRight: 48,
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            color: input.pillTextColor ?? '#2A160C',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: '-0.015em',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
          },
          input.bottomPillText,
        ),
        el(
          'div',
          {
            display: 'flex',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: '#FFFFFF',
            textShadow: '0 3px 16px rgba(0,0,0,0.55)',
          },
          input.bottomMicroText,
        ),
      ),
    );
  } else if (input.skeleton === 'ingredient-stack') {
    const bottomHeroUri = await fileToDataUri(input.bottomHeroImagePath);
    const rowUris = await Promise.all(input.rows.map((r) => fileToDataUri(r.imagePath)));
    const topZoneHeight = Math.round(height * 0.69);
    const bottomZoneHeight = height - topZoneHeight;

    root = el(
      'div',
      {
        display: 'flex',
        flexDirection: 'column',
        width,
        height,
        backgroundColor: input.backgroundColor,
        overflow: 'hidden',
      },
      // Top editorial ingredient zone (boom_1.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: 56,
          width,
          height: topZoneHeight,
          paddingTop: 96,
          paddingBottom: 48,
          paddingLeft: 84,
          paddingRight: 84,
        },
        // Serif headline + intro
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 20,
          },
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            },
            ...input.headlineLines.map((line) =>
              el(
                'div',
                {
                  display: 'flex',
                  fontFamily: 'Playfair Display',
                  fontSize: 98,
                  fontWeight: 500,
                  lineHeight: 1.04,
                  letterSpacing: '-0.02em',
                  color: input.inkColor,
                },
                line,
              ),
            ),
          ),
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            },
            ...input.introLines.map((line) =>
              el(
                'div',
                {
                  display: 'flex',
                  fontFamily: 'Plus Jakarta Sans',
                  fontSize: 34,
                  fontWeight: 400,
                  lineHeight: 1.32,
                  color: input.mutedColor,
                },
                line,
              ),
            ),
          ),
        ),
        // Stacked circular ingredient rows
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            gap: 54,
            paddingLeft: 20,
            paddingRight: 12,
            marginTop: 8,
          },
          ...input.rows.map((row, idx) =>
            el(
              'div',
              {
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 42,
                width: '100%',
              },
              imgEl(rowUris[idx], {
                width: 184,
                height: 184,
                borderRadius: 999,
                objectFit: 'cover',
                flexShrink: 0,
              }),
              el(
                'div',
                {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  flex: 1,
                },
                el(
                  'div',
                  {
                    display: 'flex',
                    fontFamily: 'Plus Jakarta Sans',
                    fontSize: 31,
                    fontWeight: 800,
                    lineHeight: 1.18,
                    letterSpacing: '0.03em',
                    color: input.inkColor,
                  },
                  row.title,
                ),
                el(
                  'div',
                  {
                    display: 'flex',
                    fontFamily: 'Plus Jakarta Sans',
                    fontSize: 30,
                    fontWeight: 400,
                    lineHeight: 1.32,
                    color: input.mutedColor,
                  },
                  row.subtitle,
                ),
              ),
            ),
          ),
        ),
      ),
      // Bottom full-bleed product photo band
      el(
        'div',
        {
          display: 'flex',
          width,
          height: bottomZoneHeight,
          overflow: 'hidden',
        },
        imgEl(bottomHeroUri, {
          width,
          height: bottomZoneHeight,
          objectFit: 'cover',
          objectPosition: 'center',
        }),
      ),
    );
  } else if (input.skeleton === 'native-ugc-stepped') {
    const heroUri = await fileToDataUri(input.heroImagePath);
    root = el(
      'div',
      {
        display: 'flex',
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#D6C9BA',
      },
      imgEl(heroUri, {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        objectFit: 'cover',
      }),
      // Stepped per-line native UGC bars anchored in upper zone (makiage_1.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'absolute',
          top: input.topOffsetPx ?? 88,
          left: 64,
          right: 64,
          gap: 12,
        },
        steppedUgcBlock(input.primaryLines, {
          bg: 'rgba(255,255,255,0.97)',
          color: '#141414',
          fontSize: 36,
          align: 'center',
          paddingX: 22,
          paddingY: 9,
          radius: 11,
        }),
        input.accentLines && input.accentLines.length > 0
          ? el(
              'div',
              {
                display: 'flex',
                width: '100%',
                justifyContent: 'flex-start',
                paddingLeft: 32,
                marginTop: 0,
              },
              steppedUgcBlock(input.accentLines, {
                bg: 'rgba(18,16,15,0.94)',
                color: '#FFFFFF',
                fontSize: 29,
                align: 'flex-start',
                paddingX: 18,
                paddingY: 8,
                radius: 10,
              }),
            )
          : null,
      ),
    );
  } else if (input.skeleton === 'minimal-hand-editorial') {
    const heroUri = await fileToDataUri(input.heroImagePath);
    root = el(
      'div',
      {
        display: 'flex',
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#EFEBE5',
      },
      imgEl(heroUri, {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        objectFit: 'cover',
      }),
      // Strictly 2 elements in upper 34% — zero clutter (oura_1.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'absolute',
          top: input.topOffsetPx ?? Math.round(height * 0.165),
          left: 88,
          right: 88,
          gap: 26,
        },
        el(
          'div',
          {
            display: 'flex',
            fontFamily: 'Playfair Display',
            fontSize: 82,
            fontWeight: 400,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            color: input.inkColor ?? '#1C1917',
          },
          input.headline,
        ),
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          },
          ...input.subLines.map((line) =>
            el(
              'div',
              {
                display: 'flex',
                fontFamily: 'Plus Jakarta Sans',
                fontSize: 34,
                fontWeight: 500,
                lineHeight: 1.32,
                color: input.mutedColor ?? '#44403C',
              },
              line,
            ),
          ),
        ),
      ),
    );
  } else if (input.skeleton === 'watercolor-reverse-hook') {
    const heroUri = await fileToDataUri(input.heroImagePath);
    root = el(
      'div',
      {
        display: 'flex',
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#F8F5F0',
      },
      imgEl(heroUri, {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        objectFit: 'cover',
      }),
      // Upper reverse-psychology headline + payoff subline (makiage_2.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'absolute',
          top: Math.round(height * 0.088),
          left: 84,
          right: 84,
          gap: 26,
        },
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          },
          ...input.headlineLines.map((line) =>
            el(
              'div',
              {
                display: 'flex',
                fontFamily: 'Plus Jakarta Sans',
                fontSize: 78,
                fontWeight: 800,
                lineHeight: 1.06,
                letterSpacing: '-0.035em',
                color: input.inkColor ?? '#2E1E14',
              },
              line,
            ),
          ),
        ),
        el('div', {
          display: 'flex',
          width: 72,
          height: 4,
          borderRadius: 999,
          backgroundColor: input.inkColor ?? '#2E1E14',
          opacity: 0.45,
        }),
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          },
          ...input.subLines.map((line) =>
            el(
              'div',
              {
                display: 'flex',
                fontFamily: 'Plus Jakarta Sans',
                fontSize: 40,
                fontWeight: 500,
                lineHeight: 1.28,
                letterSpacing: '-0.015em',
                color: input.inkColor ?? '#2E1E14',
              },
              line,
            ),
          ),
        ),
      ),
      // Single circular accent badge in lower-left (makiage_2.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
          left: Math.round(width * 0.10),
          top: Math.round(height * 0.54),
          width: 242,
          height: 242,
          borderRadius: 999,
          backgroundColor: input.badgeColor ?? '#C85A32',
          color: input.badgeTextColor ?? '#FFFFFF',
          gap: 4,
          boxShadow: '0 14px 30px rgba(46,30,20,0.22)',
        },
        ...input.badgeLines.map((line, idx) =>
          el(
            'div',
            {
              display: 'flex',
              fontFamily: 'Plus Jakarta Sans',
              fontSize: idx === 0 ? 40 : 32,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '0.01em',
            },
            line,
          ),
        ),
      ),
    );
  } else {
    // dark-luxury-spotlight (oura_2.jpg craft, 1:1)
    // Full-width edge-to-edge dark obsidian plinth shifted down cleanly so cap sits below the pill
    const heroUri = await fileToDataUri(input.heroImagePath);
    const shiftDown = Math.round(height * 0.25);
    root = el(
      'div',
      {
        display: 'flex',
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: '#0C0E11',
      },
      imgEl(heroUri, {
        position: 'absolute',
        top: shiftDown,
        left: 0,
        width,
        height: height - Math.round(height * 0.14),
        objectFit: 'cover',
        objectPosition: 'center top',
      }),
      // Seamless top obsidian gradient feather covering the upper 45% (zero vertical edges!)
      el('div', {
        display: 'flex',
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height: Math.round(height * 0.50),
        backgroundImage:
          'linear-gradient(180deg, #0C0E11 0%, #0C0E11 58%, rgba(12,14,17,0) 100%)',
      }),
      // Wordmark + Serif Headline + 2-line Sub + Frosted Pill (oura_2.jpg craft)
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'absolute',
          top: 46,
          left: 64,
          right: 64,
          gap: 16,
        },
        el(
          'div',
          {
            display: 'flex',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '0.34em',
            color: 'rgba(255,255,255,0.92)',
          },
          input.wordmark,
        ),
        el(
          'div',
          {
            display: 'flex',
            fontFamily: 'Playfair Display',
            fontSize: 76,
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: '#FFFFFF',
          },
          input.headline,
        ),
        el(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          },
          ...input.subLines.map((line) =>
            el(
              'div',
              {
                display: 'flex',
                fontFamily: 'Plus Jakarta Sans',
                fontSize: 24,
                fontWeight: 400,
                lineHeight: 1.34,
                color: 'rgba(255,255,255,0.82)',
              },
              line,
            ),
          ),
        ),
        el(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 4,
            paddingTop: 11,
            paddingBottom: 11,
            paddingLeft: 26,
            paddingRight: 26,
            borderRadius: 12,
            backgroundColor: 'rgba(255,255,255,0.13)',
            border: '1px solid rgba(255,255,255,0.22)',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.04em',
            color: '#FFFFFF',
          },
          input.pillText,
        ),
      ),
    );
  }

  const svg = await satori(root as unknown as Parameters<typeof satori>[0], {
    width,
    height,
    fonts,
  });

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: width,
    },
  });

  return {
    svg,
    png: resvg.render().asPng(),
  };
}
