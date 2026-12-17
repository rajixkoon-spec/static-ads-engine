import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { Font } from 'satori';

const require = createRequire(import.meta.url);

let cachedFonts: Font[] | null = null;

/**
 * Loads bundled Plus Jakarta Sans + Playfair Display WOFF fonts from @fontsource.
 * Cached in memory for fast batch rendering across multiple variants and ratios.
 */
export async function loadBundledFonts(): Promise<Font[]> {
  if (cachedFonts) {
    return cachedFonts;
  }

  const fontSpecs: Array<{
    name: string;
    weight: 400 | 500 | 600 | 700 | 800;
    file: string;
  }> = [
    {
      name: 'Plus Jakarta Sans',
      weight: 400,
      file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff',
    },
    {
      name: 'Plus Jakarta Sans',
      weight: 500,
      file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff',
    },
    {
      name: 'Plus Jakarta Sans',
      weight: 600,
      file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff',
    },
    {
      name: 'Plus Jakarta Sans',
      weight: 700,
      file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff',
    },
    {
      name: 'Plus Jakarta Sans',
      weight: 800,
      file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff',
    },
    {
      name: 'Playfair Display',
      weight: 400,
      file: '@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff',
    },
    {
      name: 'Playfair Display',
      weight: 500,
      file: '@fontsource/playfair-display/files/playfair-display-latin-500-normal.woff',
    },
    {
      name: 'Playfair Display',
      weight: 600,
      file: '@fontsource/playfair-display/files/playfair-display-latin-600-normal.woff',
    },
    {
      name: 'Playfair Display',
      weight: 700,
      file: '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff',
    },
  ];

  const fonts: Font[] = await Promise.all(
    fontSpecs.map(async ({ name, weight, file }) => {
      const resolvedPath = require.resolve(file);
      const data = await readFile(resolvedPath);
      return {
        name,
        data,
        weight,
        style: 'normal' as const,
      };
    }),
  );

  cachedFonts = fonts;
  return fonts;
}
