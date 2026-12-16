# Contributing to static-ads-engine

Thank you for helping build the open-source direct-response static ads ecosystem!

The easiest and highest-impact way to contribute is by adding a **new direct-response static ad template**, a **QA linter rule**, or a **platform safe-zone preset**.

## How to Add a New Static Ad Template (10-Minute Guide)

1. **Fork & clone** the repository, then install dependencies:
   ```bash
   npm install
   npm test
   ```
2. **Create a new template file** in `src/templates/<your-template>.ts` implementing `AdTemplate` from `src/templates/types.ts`.
   - Use the `el(...)` helper with Satori-compatible Flexbox CSS (`display: 'flex'` on every multi-child container).
   - Respect `ratio.safeZone` padding (`top`, `right`, `bottom`, `left`) so headlines and CTAs stay clear of Meta/IG/TikTok overlays.
   - Support all 3 aspect ratios: `1:1` (1080×1080), `4:5` (1080×1350), and `9:16` (1080×1920).
3. **Register your template** in `src/templates/registry.ts` and add its framework entry in `src/types.ts` and `src/angles/matrix.ts`.
4. **Render a preview batch** with the example brief to inspect your visual output:
   ```bash
   npm run build
   node dist/cli.js render examples/brief.yaml --templates <your-template> --out ./output/preview
   ```
5. **Run tests & typecheck**:
   ```bash
   npm run typecheck
   npm test
   ```
6. **Open a Pull Request** attaching screenshots of your rendered `1:1`, `4:5`, and `9:16` previews!

## High-Impact Template Ideas (`good first issue`)

- **Receipt / Price Anchor Ad** — Itemized value stack showing total value vs. actual price.
- **Before / After Split Card** — Visual side-by-side transformation layout.
- **iMessage / Slack Thread Native Ad** — Conversational notification-style scroll stopper.
- **Press & Media Authority Bar** — "As Seen In" + key customer proof layout.
- **3-Step How It Works** — Simple numbered onboarding flow that kills complexity objections.
- **Objection Crusher (FAQ Card)** — Top 3 buyer objections answered directly on the creative.
