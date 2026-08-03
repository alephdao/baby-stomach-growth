# Little Atlas: Infant Stomach Explorer

An original interactive educational visualization of a representative infant stomach from Day 1 through Day 183. One procedural Three.js model blends between milestone shape keyframes; the app does **not** ship a daily image or model library.

## Run locally

Requires Node.js 22.13 or later.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Cloudflare

The app is configured as the `baby-stomach-visualizer` Cloudflare Worker on the PJPS account, with `stomach.pjps.tech` as its custom domain.

```bash
npx wrangler whoami
npm test
npm run lint
npm run deploy
```

After deployment, verify [https://stomach.pjps.tech](https://stomach.pjps.tech) and confirm the production asset hashes match the latest build.

## Verify

```bash
npm test
npm run lint
npm run build
```

## Product boundaries

- Day 1–183 is a local, illustrative interpolation—not 183 clinical measurements.
- Exactly 27 optional weekly renderer stills are bundled—Day 1 plus Weeks 1–26. There are no daily image downloads.
- Capacity/intake evidence, feeding guidance, analogy, and anatomy remain distinct.
- “Relative size” is an internal visual comparison, not calibrated true scale.
- The app is educational only; it is not medical advice or a feeding calculator.

## Structure

- `app/components`: product UI, timeline, viewer, and evidence panel
- `app/lib/stomach`: evidence records and interpolation
- `app/lib/three`: original procedural geometry and scene lifecycle
- `public/weekly-stills`: 27 deterministic exports from the procedural renderer
- `tests`: data/interpolation and rendered-HTML coverage
- `artifacts/screenshots`: browser verification evidence
- `assets-src/provenance`: asset/source manifest

The goal spec documents the safety constraints, verification matrix, and clinical-review boundary. No clinician approval is claimed.
