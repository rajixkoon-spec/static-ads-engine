#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve } from 'node:path';
import { Command } from 'commander';
import YAML from 'yaml';
import { generateCreativeMatrix } from './angles/matrix.js';
import { lintBrief } from './qa/linter.js';
import { verifyAdNumbersAgainstBrief } from './qa/number-grounding.js';
import { parseRatiosArg } from './ratios.js';
import { renderEditorialAd, type EditorialAdInput } from './renderer/editorial.js';
import { renderBatch } from './renderer/render.js';
import { loadBriefFromFile } from './schema.js';
import { listTemplates, parseTemplatesArg } from './templates/registry.js';

const STARTER_BRIEF_YAML = `id: my-product-launch
brand:
  name: PulseKit
  tagline: Ship high-converting static ads in minutes
  colors:
    background: "#0B1020"
    surface: "#151E38"
    text: "#F8FAFC"
    mutedText: "#94A3B8"
    primary: "#6366F1"
    accent: "#22C55E"
    ctaBackground: "#22C55E"
    ctaText: "#052E16"

product:
  name: PulseKit
  category: Performance Creative Engine
  oneLiner: Turn one structured brief into 18 QA-checked static ads across Meta, Instagram, and TikTok.
  price: "$49/mo"

audience:
  icp: Growth & Performance Teams
  primaryPain: Waiting 5 days for a designer just to test 3 static ad hooks in paid social
  desiredOutcome: Launch 18 direct-response ad variations in 60 seconds with safe-zone & contrast QA built in

offer:
  headline: Ship 18 High-Converting Static Ads in 60 Seconds
  badge: "FREE 14-DAY TRIAL"
  cta: Start Free Trial
  guarantee: No credit card required • Cancel anytime

proof:
  headlineMetric:
    value: "3.4x"
    label: faster creative testing velocity
  rating:
    score: 4.9
    count: "1,200+ marketers"
  testimonial:
    quote: We cut our static ad turnaround from 4 days to 15 minutes and dropped CPA by 28% in two weeks.
    author: Maya Chen
    role: Head of Growth, Northstar DTC
  trustBadges:
    - Safe-Zone Verified
    - WCAG Contrast Checked
    - 1:1, 4:5 & 9:16 Ready

comparison:
  competitorLabel: Manual Design Bottleneck
  rows:
    - feature: Turnaround Time
      us: 60 seconds
      them: 3–5 business days
    - feature: Multi-Ratio Export
      us: 1:1, 4:5 & 9:16 auto
      them: Manual resizing
    - feature: Conversion QA
      us: Automated contrast & copy check
      them: Guesswork
    - feature: Creative Testing Matrix
      us: 6 proven DR frameworks
      them: 1–2 random layouts

benefits:
  - title: Proven DR Frameworks
    detail: Built around Us vs. Them, Social Proof, PAS, Stat Shock, Feature Callout, and Native Notes.
  - title: Built-In Safe Zones
    detail: Automatically pads headlines and CTAs away from Reels, Stories, and TikTok UI overlays.
  - title: Conversion QA Linter
    detail: Scores mobile readability, WCAG contrast, hook length, and CTA strength before you spend $1.
  - title: CLI + Claude MCP Ready
    detail: Run locally from terminal, CI pipelines, or directly inside Claude Code and Claude Desktop.

founderNote:
  dateLabel: Pinned Note • From the founder
  title: Why we stopped designing static ads by hand
  paragraphs:
    - Every winning paid social account we audited had the same bottleneck — not media buying, but creative testing speed.
    - Teams knew which angles to test (Us vs Them, Reviews, PAS hooks), yet resizing and tweaking layouts ate 10+ hours a week.
    - So we built PulseKit to turn one structured brief into a complete, QA-verified creative testing batch in under a minute.
  signature: "— Alex, Founder of PulseKit"
`;

const program = new Command();

program
  .name('static-ads')
  .description('Programmatic static ads engine, conversion QA linter, and batch PNG renderer')
  .version('0.2.0');

program
  .command('init')
  .description('Create a starter creative brief YAML file')
  .option('-o, --out <path>', 'Output file path', 'brief.yaml')
  .action(async (opts: { out: string }) => {
    const target = resolve(opts.out);
    await writeFile(target, STARTER_BRIEF_YAML, 'utf-8');
    console.log(`Created starter creative brief at ${target}`);
    console.log(`Next steps:`);
    console.log(`  static-ads lint ${opts.out}`);
    console.log(`  static-ads render ${opts.out} --out ./out`);
  });

program
  .command('templates')
  .description('List all available direct-response static ad templates')
  .option('--json', 'Output as JSON')
  .action((opts: { json?: boolean }) => {
    const templates = listTemplates();
    if (opts.json) {
      console.log(
        JSON.stringify(
          templates.map(({ id, name, funnelStage, bestFor, description }) => ({
            id,
            name,
            funnelStage,
            bestFor,
            description,
          })),
          null,
          2,
        ),
      );
      return;
    }

    console.log('\nAvailable Static Ad Templates:\n');
    for (const tpl of templates) {
      console.log(`  [${tpl.funnelStage}] ${tpl.id.padEnd(16)} — ${tpl.name}`);
      console.log(`      Best for: ${tpl.bestFor}\n`);
    }
  });

program
  .command('lint <briefPath>')
  .description('Run the Conversion Readiness QA linter on a creative brief')
  .option('--json', 'Output report as JSON')
  .option('--strict', 'Exit with code 1 if any fail-level QA issues exist')
  .action(async (briefPath: string, opts: { json?: boolean; strict?: boolean }) => {
    const brief = await loadBriefFromFile(resolve(briefPath));
    const report = lintBrief(brief);

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`\nConversion Readiness QA — ${brief.brand.name} (${brief.id})`);
      console.log(`Score: ${report.score}/100 (Grade ${report.grade}) | Pass: ${report.summary.pass} | Warn: ${report.summary.warn} | Fail: ${report.summary.fail}\n`);

      for (const check of report.checks) {
        const icon = check.severity === 'pass' ? 'PASS' : check.severity === 'warn' ? 'WARN' : 'FAIL';
        console.log(`  [${icon}] ${check.ruleId}: ${check.message}`);
        if (check.recommendation) {
          console.log(`         Fix: ${check.recommendation}`);
        }
      }
      console.log('');
    }

    if (opts.strict && !report.passed) {
      process.exitCode = 1;
    }
  });

program
  .command('check-numbers <briefPath>')
  .description('Verify every number in candidate ad copy is grounded in the source brief (catches hallucinated prices/stats)')
  .option('--text <copy>', 'Candidate ad copy string to verify against the brief')
  .option('--file <copyPath>', 'Path to a text/JSON file containing candidate ad copy to verify')
  .option('--json', 'Output report as JSON')
  .action(
    async (
      briefPath: string,
      opts: { text?: string; file?: string; json?: boolean },
    ) => {
      const brief = await loadBriefFromFile(resolve(briefPath));
      const adCopy = opts.text
        ? opts.text
        : opts.file
          ? await readFile(resolve(opts.file), 'utf-8')
          : null;

      if (!adCopy) {
        throw new Error('Provide either --text "<ad copy>" or --file <path>.');
      }

      const report = verifyAdNumbersAgainstBrief(brief, adCopy);

      if (opts.json) {
        console.log(JSON.stringify(report, null, 2));
      } else if (report.grounded) {
        console.log(
          `\n[PASS] All ${report.totalAdClaims} numeric claim(s) in ad copy are grounded in ${brief.id}.\n`,
        );
      } else {
        const ungrounded = Array.from(new Set(report.ungroundedClaims.map((c) => c.raw)));
        console.log(
          `\n[FAIL] Found ${ungrounded.length} ungrounded number(s) not in ${brief.id}: ${ungrounded.join(', ')}\n`,
        );
      }

      if (!report.grounded) {
        process.exitCode = 1;
      }
    },
  );

program
  .command('matrix <briefPath>')
  .description('Generate the direct-response creative testing matrix from a brief')
  .option('-t, --templates <list>', 'Comma-separated template IDs or "all"', 'all')
  .option('--json', 'Output as JSON')
  .action(async (briefPath: string, opts: { templates: string; json?: boolean }) => {
    const brief = await loadBriefFromFile(resolve(briefPath));
    const selectedTemplates = parseTemplatesArg(opts.templates);
    const variants = generateCreativeMatrix(brief, selectedTemplates);

    if (opts.json) {
      console.log(JSON.stringify(variants, null, 2));
      return;
    }

    console.log(`\nCreative Testing Matrix for ${brief.brand.name} (${variants.length} angles):\n`);
    for (const v of variants) {
      console.log(`  [${v.funnelStage}] ${v.frameworkName} (${v.templateId})`);
      console.log(`      Hook:       ${v.hook}`);
      console.log(`      CTA:        ${v.cta}`);
      console.log(`      Hypothesis: ${v.hypothesis}\n`);
    }
  });

program
  .command('render <briefPath>')
  .description('Render a batch of QA-checked static ads (PNG) across aspect ratios')
  .option('-o, --out <dir>', 'Output directory', './out')
  .option('-r, --ratios <list>', 'Comma-separated ratios (1:1,4:5,9:16) or "all"', 'all')
  .option('-t, --templates <list>', 'Comma-separated template IDs or "all"', 'all')
  .option('--svg', 'Also save raw SVG files alongside PNGs', false)
  .option('--fail-on-qa', 'Abort render if QA linter finds fail-level issues', false)
  .action(
    async (
      briefPath: string,
      opts: { out: string; ratios: string; templates: string; svg: boolean; failOnQa: boolean },
    ) => {
      const brief = await loadBriefFromFile(resolve(briefPath));
      const ratios = parseRatiosArg(opts.ratios);
      const templates = parseTemplatesArg(opts.templates);
      const qa = lintBrief(brief);

      if (opts.failOnQa && !qa.passed) {
        console.error(
          `Aborted: brief failed QA (${qa.summary.fail} fail-level issue(s), score ${qa.score}/100). Run "static-ads lint ${briefPath}" for details.`,
        );
        process.exitCode = 1;
        return;
      }

      const result = await renderBatch(brief, {
        outDir: resolve(opts.out),
        ratios,
        templates,
        saveSvg: opts.svg,
      });

      console.log(
        `\nRendered ${result.assets.length} static ads to ${result.outputDir} (QA Score: ${result.qaReport.score}/100, Grade ${result.qaReport.grade})`,
      );
      console.log(`Manifest: ${result.manifestPath}\n`);
      for (const asset of result.assets) {
        console.log(`  - ${asset.fileName} (${asset.width}x${asset.height}, ${asset.funnelStage})`);
      }
      console.log('');
    },
  );

function resolveSpecPath(baseDir: string, target: string): string {
  return isAbsolute(target) ? target : resolve(baseDir, target);
}

program
  .command('editorial <specPath>')
  .description(
    'Render a photo-backed editorial or stepped-UGC static ad (PNG) from a YAML/JSON spec',
  )
  .requiredOption('-o, --out <pngPath>', 'Output PNG file path')
  .option('--svg', 'Also save raw SVG alongside the PNG', false)
  .action(async (specPath: string, opts: { out: string; svg: boolean }) => {
    const absSpec = resolve(specPath);
    const baseDir = dirname(absSpec);
    const raw = await readFile(absSpec, 'utf-8');
    const spec = (absSpec.endsWith('.json') ? JSON.parse(raw) : YAML.parse(raw)) as EditorialAdInput;

    // Resolve relative image paths against the spec file directory
    if (spec.skeleton === 'ingredient-stack') {
      spec.bottomHeroImagePath = resolveSpecPath(baseDir, spec.bottomHeroImagePath);
      spec.rows = spec.rows.map((r) => ({
        ...r,
        imagePath: resolveSpecPath(baseDir, r.imagePath),
      }));
    } else {
      spec.heroImagePath = resolveSpecPath(baseDir, spec.heroImagePath);
    }

    const { png, svg } = await renderEditorialAd(spec);
    const absOut = resolve(opts.out);
    await mkdir(dirname(absOut), { recursive: true });
    await writeFile(absOut, png);

    if (opts.svg) {
      await writeFile(absOut.replace(/\.png$/i, '.svg'), svg, 'utf-8');
    }

    console.log(
      `\nRendered editorial ad (${spec.skeleton}) -> ${absOut} (${spec.canvas.width}x${spec.canvas.height})\n`,
    );
  });

program.parseAsync(process.argv).catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
