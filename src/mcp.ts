#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { generateCreativeMatrix } from './angles/matrix.js';
import { lintBrief } from './qa/linter.js';
import { verifyAdNumbersAgainstBrief } from './qa/number-grounding.js';
import { parseRatiosArg } from './ratios.js';
import { renderEditorialAd, type EditorialAdInput } from './renderer/editorial.js';
import { renderBatch } from './renderer/render.js';
import { loadBriefFromFile, parseBriefContent } from './schema.js';
import { listTemplates, parseTemplatesArg } from './templates/registry.js';

const server = new McpServer({
  name: 'static-ads-engine',
  version: '0.2.0',
});

server.tool(
  'list_ad_templates',
  'List all registered direct-response static ad templates and their best funnel stages.',
  {},
  async () => {
    const templates = listTemplates().map(({ id, name, funnelStage, bestFor, description }) => ({
      id,
      name,
      funnelStage,
      bestFor,
      description,
    }));
    return {
      content: [{ type: 'text', text: JSON.stringify(templates, null, 2) }],
    };
  },
);

server.tool(
  'lint_ad_brief',
  'Run the Conversion Readiness QA linter (WCAG contrast, hook brevity, CTA strength, proof) on a YAML/JSON brief.',
  {
    briefPath: z.string().optional().describe('Absolute or relative path to a brief.yaml or brief.json file'),
    briefYaml: z.string().optional().describe('Inline YAML content of the creative brief'),
  },
  async ({ briefPath, briefYaml }) => {
    const brief = briefPath
      ? await loadBriefFromFile(resolve(briefPath))
      : briefYaml
        ? parseBriefContent(briefYaml, 'yaml')
        : null;

    if (!brief) {
      throw new Error('Provide either briefPath or briefYaml.');
    }

    const report = lintBrief(brief);
    return {
      content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
    };
  },
);

server.tool(
  'verify_ad_numbers',
  'Verify that every number (prices, discounts, metrics, ratings) in generated ad copy is grounded in the source brief to prevent hallucinations.',
  {
    briefPath: z.string().optional().describe('Path to a brief.yaml or brief.json file'),
    briefYaml: z.string().optional().describe('Inline YAML content of the creative brief'),
    adCopy: z.string().describe('Generated ad copy, hook, or variant text to check for ungrounded numbers'),
  },
  async ({ briefPath, briefYaml, adCopy }) => {
    const brief = briefPath
      ? await loadBriefFromFile(resolve(briefPath))
      : briefYaml
        ? parseBriefContent(briefYaml, 'yaml')
        : null;

    if (!brief) {
      throw new Error('Provide either briefPath or briefYaml.');
    }

    const report = verifyAdNumbersAgainstBrief(brief, adCopy);
    return {
      content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
    };
  },
);

server.tool(
  'generate_creative_matrix',
  'Generate a multi-angle direct-response testing matrix (TOF/MOF/BOF hypotheses + hooks) from a creative brief.',
  {
    briefPath: z.string().optional().describe('Path to a brief.yaml or brief.json file'),
    briefYaml: z.string().optional().describe('Inline YAML content of the creative brief'),
    templates: z.string().optional().describe('Comma-separated template IDs or "all"'),
  },
  async ({ briefPath, briefYaml, templates }) => {
    const brief = briefPath
      ? await loadBriefFromFile(resolve(briefPath))
      : briefYaml
        ? parseBriefContent(briefYaml, 'yaml')
        : null;

    if (!brief) {
      throw new Error('Provide either briefPath or briefYaml.');
    }

    const selected = parseTemplatesArg(templates);
    const matrix = generateCreativeMatrix(brief, selected);
    return {
      content: [{ type: 'text', text: JSON.stringify(matrix, null, 2) }],
    };
  },
);

server.tool(
  'render_static_ads',
  'Render QA-checked static ads to crisp PNG files across 1:1, 4:5, and 9:16 aspect ratios.',
  {
    briefPath: z.string().optional().describe('Path to a brief.yaml or brief.json file'),
    briefYaml: z.string().optional().describe('Inline YAML content of the creative brief'),
    outDir: z.string().describe('Output directory where PNG assets and manifest.json will be written'),
    ratios: z.string().optional().describe('Comma-separated ratios (1:1,4:5,9:16) or "all"'),
    templates: z.string().optional().describe('Comma-separated template IDs or "all"'),
  },
  async ({ briefPath, briefYaml, outDir, ratios, templates }) => {
    const brief = briefPath
      ? await loadBriefFromFile(resolve(briefPath))
      : briefYaml
        ? parseBriefContent(briefYaml, 'yaml')
        : null;

    if (!brief) {
      throw new Error('Provide either briefPath or briefYaml.');
    }

    const result = await renderBatch(brief, {
      outDir: resolve(outDir),
      ratios: parseRatiosArg(ratios),
      templates: parseTemplatesArg(templates),
    });

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  },
);

server.tool(
  'render_editorial_ad',
  'Render a photo-backed editorial or stepped-UGC static ad PNG (ingredient-bed-hero, ingredient-stack, native-ugc-stepped, minimal-hand-editorial, watercolor-reverse-hook, dark-luxury-spotlight).',
  {
    specJson: z
      .string()
      .describe('JSON string matching EditorialAdInput (skeleton, canvas, heroImagePath, copy fields)'),
    outPath: z.string().describe('Output PNG file path'),
  },
  async ({ specJson, outPath }) => {
    const spec = JSON.parse(specJson) as EditorialAdInput;
    const { png } = await renderEditorialAd(spec);
    const absOut = resolve(outPath);
    await mkdir(dirname(absOut), { recursive: true });
    await writeFile(absOut, png);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              skeleton: spec.skeleton,
              width: spec.canvas.width,
              height: spec.canvas.height,
              filePath: absOut,
              bytes: png.byteLength,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err: unknown) => {
  console.error('MCP server failed:', err);
  process.exit(1);
});
