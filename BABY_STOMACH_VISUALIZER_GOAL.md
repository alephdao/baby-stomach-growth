# Infant Stomach Explorer Goal Spec

## Strong `/goal` Version

```text
/goal Build and verify a complete local Infant Stomach Explorer in /Users/philipgalebach/coding-projects/baby-stomach-visualizer: a responsive interactive Day 1–183 experience with one compact procedural or morphable 3D stomach asset, weekly reference checkpoints only (Day 1 plus no more than Weeks 1–26, never daily images or models), medically cautious evidence labeling, accessible timeline/hotspots/scale modes, automated tests, production build, and screenshot-based review at mobile, tablet, and desktop sizes. Preserve the distinction between anatomy, observed intake, feeding guidance, and analogy; do not copy unlicensed reference-repository code or assets and do not present interpolated states as measured clinical facts. Use GPT-5.6 SOL medium for implementation agents and GPT-5.6 TERRA high for independent reviews, especially screenshot review. After each failed test or review, patch the smallest failing surface and rerun the narrowest check, then rerun the full suite. If a true GLB/morph pipeline or clinical signoff cannot be completed locally, ship a clearly labeled original procedural Three.js representation, document that limitation, and do not fabricate approval or source claims.
```

## Objective

Create a polished, original, self-contained educational web application that lets a user explore a representative healthy-term infant stomach from Day 1 through Day 183 without downloading daily assets.

The result must feel like a finished interactive product, not a technical demo. It must clearly distinguish representative anatomy from feeding-volume guidance and memorable analogies.

## Source Inputs

- `/Users/philipgalebach/coding-projects/URBIT/specs/2026-08-03-infant-stomach-explorer-plan.md`
- User-provided reference screenshot showing age, approximate volume per feed, and analogy.
- `https://github.com/thebuggeddev/anatomy` as architectural inspiration only.
- AAP, WHO, Academy of Breastfeeding Medicine, and peer-reviewed sources already identified in the plan research.

## Required User Journeys

| Journey | Why It Cannot Fail | Verification |
|---|---|---|
| Load the explorer | Primary entry point | Viewer or fallback appears with Day 1 selected and no broken canvas/media |
| Scrub Day 1–183 | Core product interaction | Slider, keyboard, milestone controls, and visible values update without network-loaded daily assets |
| Play and pause growth | Demonstrates change over time | Playback advances, can be paused, and respects reduced motion |
| Explore anatomy | Educational value | Hotspots for cardia, fundus, body, antrum, and pylorus are operable and have text equivalents |
| Switch relative-size and inspect modes | Prevents misleading presentation | Mode visibly changes framing and always labels magnification state |
| Understand evidence | Medical-safety requirement | Source/evidence panel separates guidance, observation, anatomy, and analogy; interpolation is disclosed |
| Use on mobile and keyboard | Accessibility and real use | No clipping; timeline and content remain operable without drag gestures |

## Success Criteria

- Interactive Day 1–183 timeline with daily local interpolation.
- Day 1, Day 3, Day 7, Day 14, Day 30, Day 90, and Day 183 milestone navigation.
- One original procedural/morphable stomach scene or one compact GLB; no daily models.
- No more than Day 1 plus Weeks 1–26 weekly references; weekly references may be represented by generated snapshots/data checkpoints rather than 27 downloadable production models.
- Anatomical hotspots with accessible text and keyboard-operable controls.
- Relative-size and inspect modes with explicit labels; neither is presented as a calibrated physical measurement.
- Persistent educational disclaimer.
- Evidence panel distinguishes measurement types and labels derived/interpolated states.
- Responsive polished design at 390, 430, 768, 1280, and 1440 CSS pixels.
- Unit tests for interpolation/data validation and browser tests for critical interactions.
- Production build succeeds.
- TERRA-high screenshot reviews identify no release-blocking visual defects.

## Non-Negotiable Constraints

- Never create or fetch one image or model per day.
- Never imply that all daily shapes or volumes were directly measured.
- Never conflate stomach anatomy, maximum capacity, observed intake, and feeding guidance.
- Never present the product as a personalized feeding calculator or medical advice.
- Do not copy code, visual assets, or models from the unlicensed reference repository.
- Do not claim clinician approval that did not occur.
- All code-changing implementation agents use GPT-5.6 SOL medium.
- All independent review agents use GPT-5.6 TERRA high.
- Preserve unrelated files outside the target project.

## Scope Boundaries

### In Scope

- One polished public-facing route.
- Original interactive 3D or procedural stomach representation.
- Timeline, playback, milestone navigation, hotspots, scale modes, evidence panel, and disclaimer.
- Device-local presentation state where useful.
- Original weekly-checkpoint data and visual validation system.
- Tests, screenshots, performance checks, and accessibility review.
- Local production-ready build.

### Out of Scope

- Personalized feeding recommendations.
- User accounts, database, uploads, payments, or analytics.
- Clinical diagnosis or advice.
- Preterm, low-birth-weight, ill, or medically managed infant guidance.
- Fabricated clinician review.
- Copying or forking unlicensed source assets.
- Public hosting unless separately authorized during the implementation turn.

## Unit Test Plan

| Area | File/Module | Behavior | Representative Inputs | Expected Result | Command |
|---|---|---|---|---|---|
| Day bounds | stomach timeline module | Clamp to Day 1–183 | -10, 1, 184 | 1, 1, 183 | `npm test` |
| Interpolation | visual-state module | Smooth bounded output | anchor and intermediate days | finite monotone factors without overshoot | `npm test` |
| Milestones | evidence module | Exact source windows remain identifiable | Days 1, 3, 7, 14, 30, 90, 183 | correct labels and evidence metadata | `npm test` |
| Derived disclosure | visual-state module | Non-anchor dates are marked derived | Day 45 | `derived: true` | `npm test` |
| Measurement separation | evidence validator | Incompatible evidence types are not merged | observation plus guideline records | separate tracks | `npm test` |
| Weekly limits | weekly anchors | No daily asset map and at most 27 references | complete anchor list | valid count and spacing | `npm test` |

## End-to-End Test Plan

| Journey | Route | Steps | Expected Result | Screenshot |
|---|---|---|---|---|
| Initial load | `/` | Open page | Day 1, viewer, timeline, facts, disclaimer visible | desktop and mobile hero |
| Scrub timeline | `/` | Move Day 1 to Day 90 and Day 183 | model and facts change, derived label appears appropriately | Day 1, Day 90, Day 183 |
| Keyboard timeline | `/` | Focus slider, arrows/PageUp/Home/End | day changes correctly | tablet timeline |
| Playback | `/` | Play, wait, pause | day advances and then stops | playback state |
| Scale modes | `/` | Toggle relative size/inspect | framing and label change | both modes |
| Hotspots | `/` | Select each hotspot | matching callout and accessible text visible | representative hotspot |
| Evidence | `/` | Open evidence panel | sources and measurement distinctions visible | evidence panel |
| Reduced motion | `/` | Emulate reduced motion | no autoplay/auto-rotate, controls remain usable | reduced-motion view |

## Screenshot Verification Plan

| Route/Section | Viewport | Acceptance Criteria | Artifact Path |
|---|---:|---|---|
| Full page Day 1 | 390x844 | No horizontal clipping; viewer, current day, slider, and disclaimer visible | `artifacts/screenshots/mobile-390-day-1.png` |
| Full page Day 30 | 430x932 | Cards stack cleanly; controls have comfortable targets | `artifacts/screenshots/mobile-430-day-30.png` |
| Full page Day 90 | 768x1024 | Tablet layout has coherent hierarchy and no overlap | `artifacts/screenshots/tablet-768-day-90.png` |
| Hero Day 1 | 1280x900 | 3D scene is prominent; day and timeline are obvious; no blank canvas | `artifacts/screenshots/desktop-1280-day-1.png` |
| Full page Day 183 | 1440x1000 | Complete product feels finished; evidence and disclaimer remain legible | `artifacts/screenshots/desktop-1440-day-183.png` |
| Evidence panel | 1280x900 | Source distinctions and interpolation disclosure are readable | `artifacts/screenshots/desktop-evidence.png` |
| Hotspot selected | 1280x900 | Callout anchors coherently and does not occlude essential controls | `artifacts/screenshots/desktop-hotspot.png` |

Screenshot reviewers must inspect composition, typography, hierarchy, spacing, clipping, contrast, canvas state, controls, responsiveness, and whether the visualization communicates relative growth without appearing clinically exact.

## Static Verification

```bash
npm test
npm run build
```

## Runtime Verification

- Start the local production or development server.
- Exercise all journeys above in a real browser.
- Capture the required screenshot set.
- Confirm timeline interaction produces no day-specific image or model requests.
- Confirm the viewer pauses or stops continuous rendering when appropriate.
- Confirm no console errors during the critical journey.

## Iteration Policy

After each failure:

1. Identify the smallest failing test, interaction, viewport, or claim.
2. Patch only the responsible module or style surface.
3. Rerun the narrowest failed check.
4. Recapture the affected screenshot after visual changes.
5. Ask a TERRA-high reviewer to reassess material screenshot changes.
6. Run the full unit, build, browser, and screenshot suite before completion.

## Blocked Stop Condition

Stop only if every safe local path has been exhausted and completion requires unavailable external authority, such as clinical approval, rights to third-party assets, or a tool/service that cannot be accessed. Report the exact missing authority, the evidence already produced, the best safe fallback, and what would unlock the remaining work.

## Completion Report Requirements

- Product outcome and local URL or build location.
- Files changed.
- Implementation-agent and review-agent work performed.
- Unit, build, and browser-test results.
- Screenshot artifact paths and review conclusions.
- Asset-count confirmation proving no daily images/models.
- Known residual risks, including absence of formal clinician signoff.

## Working Assumptions

- The project is a new local site with one route and no persistence.
- Original procedural Three.js geometry is an acceptable safe implementation when a clinician-reviewed Blender/GLB asset is unavailable.
- Weekly checkpoints can be data/visual review anchors; they do not require 27 production GLBs.
- The user authorized implementation immediately by saying “implement the plan here w/ goal.”
