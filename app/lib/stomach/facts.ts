import { MILESTONES } from "./evidence";

export type NumericRange = Readonly<{
  low: number;
  typical: number;
  high: number;
}>;

export type FactProvenance = Readonly<{
  recorded: boolean;
  derived: boolean;
  sourceId: string | null;
  evidencePointIds: readonly string[];
  method:
    | "source-record"
    | "monotone-interpolation"
    | "reference-model-interpolation"
    | "editorial-step-assignment"
    | "not-computed";
  clinicalReviewStatus: "not-reviewed";
}>;

export type UnavailableNumericFact<Unit extends "mL" | "g"> = Readonly<{
  availability: "unavailable";
  value: null;
  unit: Unit;
  displayValue: "No sourced estimate";
  reason: string;
  provenance: FactProvenance;
}>;

export type ModeledNumericFact<Unit extends "mL" | "g"> = Readonly<{
  availability: "modeled";
  /** Central value of an explicitly approximate reference envelope. */
  value: number;
  range: NumericRange;
  unit: Unit;
  displayValue: string;
  displayRange: string;
  approximate: true;
  caveat: string;
  provenance: FactProvenance;
}>;

export type NumericFact<Unit extends "mL" | "g"> =
  | ModeledNumericFact<Unit>
  | UnavailableNumericFact<Unit>;

export type AnalogyFact = Readonly<{
  availability: "illustrative";
  value: string;
  displayValue: string;
  anchorDay: number;
  disclaimer: "Scale analogy only; not a measured capacity or literal stomach shape.";
  provenance: FactProvenance;
}>;

export type DailyStomachFacts = Readonly<{
  day: number;
  /** A feeding-volume proxy, except at birth where it is a literature capacity estimate. */
  capacity: NumericFact<"mL">;
  /** Stomach-wall reference mass only; it excludes contents. */
  tissueWeight: NumericFact<"g">;
  analogy: AnalogyFact;
}>;

type NumericAnchor = Readonly<{
  day: number;
  range: NumericRange;
  evidencePointIds: readonly string[];
}>;

/**
 * These are display-model anchors, not a series of measured stomach volumes.
 * Birth is the Bergman literature estimate; later anchors are deliberately
 * labelled feeding-volume proxies derived from AAP age-band guidance.
 */
export const CAPACITY_PROXY_ANCHORS: readonly NumericAnchor[] = Object.freeze([
  { day: 1, range: { low: 20, typical: 20, high: 20 }, evidencePointIds: ["bergman-capacity-at-birth"] },
  { day: 7, range: { low: 30, typical: 45, high: 60 }, evidencePointIds: ["aap-feeding-volume-proxy-week-1"] },
  { day: 30, range: { low: 90, typical: 105, high: 120 }, evidencePointIds: ["aap-feeding-volume-proxy-month-1"] },
  { day: 60, range: { low: 150, typical: 150, high: 150 }, evidencePointIds: ["aap-feeding-volume-proxy-month-2"] },
  { day: 121, range: { low: 180, typical: 180, high: 180 }, evidencePointIds: ["aap-feeding-volume-proxy-months-3-to-4"] },
  { day: 183, range: { low: 210, typical: 225, high: 240 }, evidencePointIds: ["aap-feeding-volume-proxy-month-6"] },
]);

/** ICRP/UNSCEAR reference-phantom envelope; Day 365 lies outside this viewer. */
export const STOMACH_WALL_MASS_ANCHORS: readonly NumericAnchor[] = Object.freeze([
  {
    day: 1,
    range: { low: 6.41, typical: 6.7, high: 7 },
    evidencePointIds: ["icrp-reference-stomach-wall-newborn", "unscear-reference-stomach-wall-newborn"],
  },
  {
    day: 365,
    range: { low: 20, typical: 20.9, high: 21.8 },
    evidencePointIds: ["unscear-reference-stomach-wall-one-year", "icrp-reference-stomach-wall-one-year"],
  },
]);

const ANALOGY_PROVENANCE: FactProvenance = Object.freeze({
  recorded: false,
  derived: true,
  sourceId: null,
  evidencePointIds: [],
  method: "editorial-step-assignment",
  clinicalReviewStatus: "not-reviewed",
});

function clampFactDay(day: number): number {
  if (!Number.isFinite(day)) return 1;
  return Math.round(Math.min(183, Math.max(1, day)));
}

function getAnalogyAnchor(day: number): (typeof MILESTONES)[number] {
  let anchor = MILESTONES[0];
  for (const milestone of MILESTONES) {
    if (milestone.day > day) break;
    anchor = milestone;
  }
  return anchor;
}

function interpolateRange(day: number, anchors: readonly NumericAnchor[]): NumericRange {
  let lower = anchors[0];
  let upper = anchors.at(-1)!;

  for (const anchor of anchors) {
    if (anchor.day <= day) lower = anchor;
    if (anchor.day >= day) {
      upper = anchor;
      break;
    }
  }

  if (lower.day === upper.day) return lower.range;
  const progress = (day - lower.day) / (upper.day - lower.day);
  return {
    low: lower.range.low + (upper.range.low - lower.range.low) * progress,
    typical: lower.range.typical + (upper.range.typical - lower.range.typical) * progress,
    high: lower.range.high + (upper.range.high - lower.range.high) * progress,
  };
}

function getAnchorEvidenceIds(day: number, anchors: readonly NumericAnchor[]): readonly string[] {
  const exact = anchors.find((anchor) => anchor.day === day);
  if (exact) return exact.evidencePointIds;
  const lower = [...anchors].reverse().find((anchor) => anchor.day < day)!;
  const upper = anchors.find((anchor) => anchor.day > day)!;
  return [...lower.evidencePointIds, ...upper.evidencePointIds];
}

function formatNumber(value: number, unit: "mL" | "g"): string {
  if (unit === "mL") return String(Math.round(value));
  return value.toFixed(1);
}

function makeModeledFact<Unit extends "mL" | "g">(
  range: NumericRange,
  unit: Unit,
  caveat: string,
  provenance: FactProvenance,
): ModeledNumericFact<Unit> {
  const low = formatNumber(range.low, unit);
  const typical = formatNumber(range.typical, unit);
  const high = formatNumber(range.high, unit);
  const displayRange = low === high ? `~${typical} ${unit}` : `~${low}–${high} ${unit}`;
  return {
    availability: "modeled",
    value: range.typical,
    range,
    unit,
    displayValue: displayRange,
    displayRange,
    approximate: true,
    caveat,
    provenance,
  };
}

/**
 * Returns a complete Day 1–183 display-model contract. Values are explicitly
 * approximate reference values, never personalized clinical estimates.
 */
export function getDailyStomachFacts(day: number): DailyStomachFacts {
  const boundedDay = clampFactDay(day);
  const analogyAnchor = getAnalogyAnchor(boundedDay);
  const capacityIsBirthEstimate = boundedDay === 1;

  return {
    day: boundedDay,
    capacity: makeModeledFact(
      interpolateRange(boundedDay, CAPACITY_PROXY_ANCHORS),
      "mL",
      capacityIsBirthEstimate
        ? "Literature estimate of capacity at birth; not a feeding target."
        : "Modeled feeding-volume proxy interpolated from AAP age-band guidance; not a measured anatomical capacity or feeding target.",
      {
        recorded: capacityIsBirthEstimate,
        derived: !capacityIsBirthEstimate,
        sourceId: capacityIsBirthEstimate ? "bergman-neonatal-capacity" : "aap-feeding-volume-guidance",
        evidencePointIds: getAnchorEvidenceIds(boundedDay, CAPACITY_PROXY_ANCHORS),
        method: capacityIsBirthEstimate ? "source-record" : "monotone-interpolation",
        clinicalReviewStatus: "not-reviewed",
      },
    ),
    tissueWeight: makeModeledFact(
      interpolateRange(boundedDay, STOMACH_WALL_MASS_ANCHORS),
      "g",
      "Reference-model comparison range; excludes stomach contents and does not represent individual variation.",
      {
        recorded: false,
        derived: true,
        sourceId: "icrp-reference-phantoms",
        evidencePointIds: getAnchorEvidenceIds(boundedDay, STOMACH_WALL_MASS_ANCHORS),
        method: "reference-model-interpolation",
        clinicalReviewStatus: "not-reviewed",
      },
    ),
    analogy: {
      availability: "illustrative",
      value: analogyAnchor.analogy,
      displayValue: analogyAnchor.analogy,
      anchorDay: analogyAnchor.day,
      disclaimer: "Scale analogy only; not a measured capacity or literal stomach shape.",
      provenance: ANALOGY_PROVENANCE,
    },
  };
}
