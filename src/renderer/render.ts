import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { generateCreativeMatrix } from '../angles/matrix.js';
import { lintBrief } from '../qa/linter.js';
import { ALL_RATIOS, getRatioSpec } from '../ratios.js';
import { getTemplate } from '../templates/registry.js';
import type { AngleFramework, AspectRatioId, CreativeBrief, CreativeVariant, QaReport } from '../types.js';
import { loadBundledFonts } from './fonts.js';

export interface RenderedAdAsset {
  variantId: string;
  templateId: AngleFramework;
  funnelStage: 'TOF' | 'MOF' | 'BOF';
  ratio: AspectRatioId;
  width: number;
  height: number;
  fileName: string;
  filePath?: string;
  svg: string;
  pngBuffer: Buffer;
}

export interface BatchRenderResult {
  briefId: string;
  outputDir: string;
  qaReport: QaReport;
  assets: Array<Omit<RenderedAdAsset, 'svg' | 'pngBuffer'>>;
  manifestPath: string;
}

/**
 * Renders a single static ad variant at a specific aspect ratio into SVG + PNG buffer.
 */
export async function renderStaticAd(
  brief: CreativeBrief,
  variant: CreativeVariant,
  ratioId: AspectRatioId,
): Promise<RenderedAdAsset> {
  const ratio = getRatioSpec(ratioId);
  const template = getTemplate(variant.templateId);
  const fonts = await loadBundledFonts();

  const node = template.render({ brief, variant, ratio });
  const svg = await satori(node as unknown as Parameters<typeof satori>[0], {
    width: ratio.width,
    height: ratio.height,
    fonts,
  });

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: ratio.width,
    },
  });
  const pngBuffer = resvg.render().asPng();

  const ratioSlug = ratioId.replace(':', 'x');
  const fileName = `${brief.id}_${variant.templateId}_${ratioSlug}.png`;

  return {
    variantId: variant.id,
    templateId: variant.templateId,
    funnelStage: variant.funnelStage,
    ratio: ratioId,
    width: ratio.width,
    height: ratio.height,
    fileName,
    svg,
    pngBuffer,
  };
}

export interface BatchRenderOptions {
  outDir: string;
  ratios?: AspectRatioId[];
  templates?: AngleFramework[];
  saveSvg?: boolean;
}

/**
 * Renders a full creative testing batch (all selected angles x all selected aspect ratios)
 * to disk and writes a machine-readable `manifest.json` including QA results.
 */
export async function renderBatch(
  brief: CreativeBrief,
  options: BatchRenderOptions,
): Promise<BatchRenderResult> {
  const ratios = options.ratios && options.ratios.length > 0 ? options.ratios : ALL_RATIOS;
  const variants = generateCreativeMatrix(brief, options.templates);
  const qaReport = lintBrief(brief);

  await mkdir(options.outDir, { recursive: true });

  const renderedMeta: Array<Omit<RenderedAdAsset, 'svg' | 'pngBuffer'>> = [];

  for (const variant of variants) {
    for (const ratioId of ratios) {
      const rendered = await renderStaticAd(brief, variant, ratioId);
      const pngPath = join(options.outDir, rendered.fileName);
      await writeFile(pngPath, rendered.pngBuffer);

      if (options.saveSvg) {
        const svgPath = join(options.outDir, rendered.fileName.replace(/\.png$/, '.svg'));
        await writeFile(svgPath, rendered.svg, 'utf-8');
      }

      renderedMeta.push({
        variantId: rendered.variantId,
        templateId: rendered.templateId,
        funnelStage: rendered.funnelStage,
        ratio: rendered.ratio,
        width: rendered.width,
        height: rendered.height,
        fileName: rendered.fileName,
        filePath: pngPath,
      });
    }
  }

  const manifestPath = join(options.outDir, 'manifest.json');
  const manifest = {
    generatedAt: new Date().toISOString(),
    briefId: brief.id,
    brand: brief.brand.name,
    product: brief.product.name,
    qaReport,
    totalAssets: renderedMeta.length,
    assets: renderedMeta,
  };
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  return {
    briefId: brief.id,
    outputDir: options.outDir,
    qaReport,
    assets: renderedMeta,
    manifestPath,
  };
}
