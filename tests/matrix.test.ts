import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateCreativeMatrix } from '../src/angles/matrix.js';
import { loadBriefFromFile } from '../src/schema.js';
import { listTemplates } from '../src/templates/registry.js';

describe('Creative Testing Matrix & Registry', () => {
  it('registers all 6 core direct-response templates', () => {
    const ids = listTemplates().map((t) => t.id);
    expect(ids).toEqual([
      'us-vs-them',
      'social-proof',
      'pas-hook',
      'stat-shock',
      'feature-callout',
      'founder-note',
    ]);
  });

  it('generates 6 variants covering TOF, MOF, and BOF from 1 brief', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const matrix = generateCreativeMatrix(brief);

    expect(matrix).toHaveLength(6);
    const stages = new Set(matrix.map((v) => v.funnelStage));
    expect(stages.has('TOF')).toBe(true);
    expect(stages.has('MOF')).toBe(true);
    expect(stages.has('BOF')).toBe(true);
  });

  it('filters variants when specific templates are requested', async () => {
    const brief = await loadBriefFromFile(resolve('examples/brief.yaml'));
    const filtered = generateCreativeMatrix(brief, ['us-vs-them', 'founder-note']);
    expect(filtered.map((v) => v.templateId)).toEqual(['us-vs-them', 'founder-note']);
  });
});
