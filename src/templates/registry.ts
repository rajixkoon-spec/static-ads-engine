import type { AngleFramework } from '../types.js';
import { featureCalloutTemplate } from './feature-callout.js';
import { founderNoteTemplate } from './founder-note.js';
import { pasHookTemplate } from './pas-hook.js';
import { socialProofTemplate } from './social-proof.js';
import { statShockTemplate } from './stat-shock.js';
import type { AdTemplate } from './types.js';
import { usVsThemTemplate } from './us-vs-them.js';

const registry = new Map<string, AdTemplate>();

for (const template of [
  usVsThemTemplate,
  socialProofTemplate,
  pasHookTemplate,
  statShockTemplate,
  featureCalloutTemplate,
  founderNoteTemplate,
]) {
  registry.set(template.id, template);
}

/**
 * Register a custom static ad template at runtime.
 * Allows external users and community plugins to extend static-ads-engine.
 */
export function registerTemplate(template: AdTemplate): void {
  registry.set(template.id, template);
}

export function getTemplate(id: string): AdTemplate {
  const tpl = registry.get(id);
  if (!tpl) {
    throw new Error(
      `Unknown template "${id}". Available templates: ${Array.from(registry.keys()).join(', ')}`,
    );
  }
  return tpl;
}

export function listTemplates(): AdTemplate[] {
  return Array.from(registry.values());
}

export function parseTemplatesArg(input?: string): AngleFramework[] | undefined {
  if (!input || input.trim().toLowerCase() === 'all') {
    return undefined;
  }
  const ids = input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const id of ids) {
    getTemplate(id); // validates existence
  }
  return ids as AngleFramework[];
}
