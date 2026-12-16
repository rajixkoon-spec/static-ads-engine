import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { Font } from 'satori';

const require = createRequire(import.meta.url);

let cachedFonts: Font[] | null = null;

/**
 * Loads bundled Plus Jakarta Sans WOFF fonts from @fontsource/plus-jakarta-sans.
 * Cached in memory for fast batch rendering across multiple variants and ratios.
 */
export async function loadBundledFonts(): Promise<Font[]> {
  if (cachedFonts) {
    return cachedFonts;
  }

  const weights: Array<{ weight: 400 | 500 | 600 | 700 | 800; file: string }> = [
    { weight: 400, file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff' },
    { weight: 500, file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff' },
    { weight: 600, file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff' },
    { weight: 700, file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff' },
    { weight: 800, file: '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff' },
  ];

  const fonts: Font[] = await Promise.all(
    weights.map(async ({ weight, file }) => {
      const resolvedPath = require.resolve(file);
      const data = await readFile(resolvedPath);
      return {
        name: 'Plus Jakarta Sans',
        data,
        weight,
        style: 'normal' as const,
      };
    }),
  );

  cachedFonts = fonts;
  return fonts;
}
