# Asset Provenance Manifest

## Production visualization

- Asset type: original procedural Three.js geometry and materials
- Creator: Codex implementation for this project
- Created: 2026-08-03
- Third-party model input: none
- Third-party image input: none
- Reference repository assets copied: none
- Clinical scan source: none
- Intended use: representative educational visualization only
- Medical approval: not obtained; public UI must disclose this limitation

## Weekly checkpoints

- Policy: Day 1 plus Week 1 through Week 26 is the maximum reference schedule.
- Daily images: prohibited
- Daily models: prohibited
- Production delivery: daily states are computed locally from a compact procedural/morphable representation.
- Current checkpoint source: 27 renderer-derived PNG stills at Day 1 and Weeks 1–26.
- Location: `public/weekly-stills/`
- Naming: `infant-stomach-d{day:03d}-w{week:02d}.png`
- Capture: 1600×1600, relative-size mode, fixed wide camera, reduced motion, no selected hotspot.
- Inputs: the original procedural Three.js model only; no generated or third-party anatomy imagery.
- Intended use: optional weekly references and fallbacks. The interactive app continues to compute daily states locally and does not request a daily asset library.
- Review status: illustrative and medically unreviewed.

## External dependencies

- Three.js: runtime rendering under its package license.
- Lucide React: interface icons under its package license.
- Framework dependencies: recorded in `package-lock.json`.

## Review requirements

- A pediatrician or neonatologist must review anatomical and quantitative framing before any claim of clinical approval.
- An IBCLC or pediatric dietitian should review feeding-language framing.
- Any future generated or commissioned images must append creator, tool/version, prompt or brief, source references, usage rights, attribution requirements, and review status to this manifest.
