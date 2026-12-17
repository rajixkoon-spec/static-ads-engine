# static-ads-engine

**Programmatic engine, conversion QA linter, and MCP server for generating high-converting static ads from a single YAML/JSON brief.**

Turn **1 structured creative brief** into **18 direct-response static ads** (`6` proven conversion frameworks × `3` paid-social aspect ratios: `1:1`, `4:5`, `9:16`) in under 2 seconds — no headless browser, no manual resizing, and automated conversion QA built in.

## Rendered Output Gallery (Generated from 1 `brief.yaml`)

| Us vs. Them (MOF) | Verified Social Proof (BOF) | Problem → Agitate → Solve (TOF) |
| :---: | :---: | :---: |
| ![Us vs Them](./docs/previews/us-vs-them.png) | ![Social Proof](./docs/previews/social-proof.png) | ![PAS Hook](./docs/previews/pas-hook.png) |

| Big Metric / Stat Shock (TOF) | 4-Pillar Feature Callout (MOF) | Native Founder Note (TOF) |
| :---: | :---: | :---: |
| ![Stat Shock](./docs/previews/stat-shock.png) | ![Feature Callout](./docs/previews/feature-callout.png) | ![Founder Note](./docs/previews/founder-note.png) |

---

## Why static-ads-engine?

Most paid social accounts aren't bottlenecked by ad bidding — they're bottlenecked by **creative testing velocity** and **avoidable conversion mistakes** (low-contrast mobile text, weak CTAs, text covered by Reels/TikTok UI chrome).

`static-ads-engine` treats direct-response static ads like deterministic code:

1. **Structured Creative Brief (`brief.yaml`)** — Brand tokens, ICP, pain point, offer, proof, comparison rows, and benefits validated with Zod.
2. **Conversion QA Linter (`static-ads lint`)** — Scores your brief `0–100` against WCAG 2.1 contrast ratios, 3-second mobile hook brevity, action-verb CTAs, quantified proof, risk reversal, and **number-grounding** (catches LLM-hallucinated prices, discounts, and unverified stats).
3. **Creative Testing Matrix (`static-ads matrix`)** — Generates structured TOF / MOF / BOF hypotheses across 6 battle-tested direct-response frameworks.
4. **Deterministic Multi-Ratio Renderer (`static-ads render`)** — Uses Satori + Resvg to output crisp `1080×1080`, `1080×1350`, and `1080×1920` PNGs with **Meta, Instagram, and TikTok safe zones** built into every layout.
5. **Photo-Backed Editorial & Stepped-UGC Compositor (`static-ads editorial`)** — Composite real product photography or AI-generated hero scenes with bundled `Playfair Display` editorial serif typography, native **stepped per-line UGC highlight bars** (`r=10..12px`), circular macro ingredient stacks, and dark luxury spotlight framing.
6. **Claude MCP Server (`static-ads-mcp`)** — Expose linting, number-grounding verification, matrix generation, and both template & photo-backed rendering directly inside Claude Code and Claude Desktop.

---

## Built-In Direct-Response Templates

| Template ID | Framework | Funnel Stage | Best Used For |
| --- | --- | --- | --- |
| `us-vs-them` | Us vs. Them Comparison | MOF | Switching problem-aware buyers from status-quo alternatives |
| `social-proof` | Verified Social Proof Card | BOF | Retargeting warm traffic with 5-star reviews + ROI metric |
| `pas-hook` | Problem → Agitate → Solve | TOF | Stopping cold feeds with an urgent pain vs. outcome contrast |
| `stat-shock` | Big Metric / Stat Shock | TOF | Anchoring instant credibility with an oversized quantified stat |
| `feature-callout` | 4-Pillar Feature Callout | MOF | Scannable 2×2 benefit breakdown for analytical buyers |
| `founder-note` | Native Founder Note (Ugly Ad) | TOF | Bypassing banner blindness with a native Notes-app memo aesthetic |

---

## Quickstart

### 1. Install & Build

```bash
npm install
npm run build
```

*(Once published to npm, you can run directly via `npx static-ads-engine ...`)*

### 2. Scaffold a Starter Brief

```bash
npx static-ads init --out brief.yaml
```

### 3. Run the Conversion Readiness QA Linter

```bash
npx static-ads lint brief.yaml
# Optional strict mode for CI/CD:
npx static-ads lint brief.yaml --strict
```

### 3b. Check Candidate Ad Copy for Hallucinated Numbers

Catch made-up prices (`$19` vs `$49`), fake discounts (`50% OFF`), or unverified stats before rendering (suggested by [@agshinrajabov](https://x.com/agshinrajabov)):

```bash
npx static-ads check-numbers brief.yaml --text 'Start for $49/mo — 14-day free trial, rated 4.9/5 by 1.2k marketers'
```

### 4. Inspect Your Creative Testing Matrix

```bash
npx static-ads matrix brief.yaml
```

### 5. Render All 18 Static Ads (`1:1`, `4:5`, `9:16`)

```bash
npx static-ads render brief.yaml --out ./output
```

Filter specific ratios or templates:

```bash
npx static-ads render brief.yaml --ratios 1:1,4:5 --templates us-vs-them,social-proof,founder-note --out ./output
```

### 6. Render Photo-Backed Editorial & Native UGC Ads (`v0.2.0`)

Pair real studio/lifestyle product photos with 6 editorial skeletons (`ingredient-bed-hero`, `ingredient-stack`, `native-ugc-stepped`, `minimal-hand-editorial`, `watercolor-reverse-hook`, `dark-luxury-spotlight`):

```bash
npx static-ads editorial ad-spec.yaml --out ./output/hero-ugc.png
```

---

## Use as a Claude MCP Server

Add `static-ads-mcp` to your Claude Code or Claude Desktop MCP config:

```json
{
  "mcpServers": {
    "static-ads-engine": {
      "command": "npx",
      "args": ["-y", "static-ads-engine", "static-ads-mcp"]
    }
  }
}
```

Available MCP tools:
- `list_ad_templates`
- `lint_ad_brief`
- `verify_ad_numbers`
- `generate_creative_matrix`
- `render_static_ads`
- `render_editorial_ad`

---

## Use Programmatically (Node.js / TypeScript)

```ts
import { loadBriefFromFile, lintBrief, renderBatch, registerTemplate } from 'static-ads-engine';

const brief = await loadBriefFromFile('./examples/brief.yaml');
const qa = lintBrief(brief);

if (qa.passed) {
  const result = await renderBatch(brief, {
    outDir: './output',
    ratios: ['1:1', '4:5', '9:16'],
  });
  console.log(`Generated ${result.assets.length} ads!`);
}
```

---

## Contributing a New Ad Template

We welcome community PRs! Adding a new high-converting static ad format takes **1 file** and ~10 minutes.
See [CONTRIBUTING.md](./CONTRIBUTING.md) for the step-by-step guide and template ideas (e.g., *Before/After Split*, *Price Anchoring Receipt*, *Press Bar*, *Checklist Ad*, *Quiz Hook*).

---

## License

MIT © `static-ads-engine` contributors
