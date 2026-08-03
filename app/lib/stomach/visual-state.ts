import {
  EVIDENCE_POINTS,
  EVIDENCE_SOURCES,
  MILESTONES,
  type EvidenceKind,
  type EvidencePoint,
  type Milestone,
} from "./evidence";
import { getMorphFactors, interpolateKeyframes, type MorphFactors } from "./interpolate";

const MIN_DAY = 1;
const MAX_DAY = 183;

const SHAPE_GROWTH = [
  { day: 1, value: 0 },
  { day: 7, value: 0.14 },
  { day: 30, value: 0.39 },
  { day: 90, value: 0.7 },
  { day: 183, value: 1 },
] as const;

const OUTER_SCALE = [
  { day: 1, value: 0.58 },
  { day: 7, value: 0.63 },
  { day: 30, value: 0.73 },
  { day: 90, value: 0.86 },
  { day: 183, value: 1 },
] as const;

export type VisualState = Readonly<{
  day: number;
  ageLabel: string;
  week: number;
  growth: number;
  outerScale: number;
  analogy: string;
  volumeRange: string;
  evidenceKind: EvidenceKind;
  evidencePointId: string | null;
  sourceId: string | null;
  derived: boolean;
  milestoneLabel: string | null;
  morphFactors: MorphFactors;
}>;

export function clampDay(day: number): number {
  if (!Number.isFinite(day)) return MIN_DAY;
  return Math.round(Math.min(MAX_DAY, Math.max(MIN_DAY, day)));
}

export function formatAge(day: number): string {
  const boundedDay = clampDay(day);
  if (boundedDay === 1) return "Day 1";
  if (boundedDay < 7) return `Day ${boundedDay}`;
  if (boundedDay === 7) return "1 week";
  if (boundedDay < 30) {
    const weeks = Math.floor(boundedDay / 7);
    const days = boundedDay % 7;
    const weekLabel = `${weeks} ${weeks === 1 ? "week" : "weeks"}`;
    return days === 0 ? weekLabel : `${weekLabel}, ${days} ${days === 1 ? "day" : "days"}`;
  }
  if (boundedDay === 183) return "6 months";

  const monthStarts = [30, 60, 90, 121, 152] as const;
  let months = 1;
  for (let index = 1; index < monthStarts.length; index += 1) {
    if (boundedDay >= monthStarts[index]) months = index + 1;
  }
  const remainingDays = boundedDay - monthStarts[months - 1];
  if (remainingDays === 0) return `${months} ${months === 1 ? "month" : "months"}`;
  const monthLabel = `${months} ${months === 1 ? "month" : "months"}`;
  return `${monthLabel}, ${remainingDays} ${remainingDays === 1 ? "day" : "days"}`;
}

export function getNearestMilestone(day: number): Milestone {
  const boundedDay = clampDay(day);
  return MILESTONES.reduce((nearest, milestone) => {
    const nearestDistance = Math.abs(nearest.day - boundedDay);
    const distance = Math.abs(milestone.day - boundedDay);
    return distance < nearestDistance ? milestone : nearest;
  });
}

function getExactMilestone(day: number): Milestone | undefined {
  return MILESTONES.find((milestone) => milestone.day === day);
}

function getAnalogy(day: number): string {
  if (day < 3) return "Cherry";
  if (day < 7) return "Walnut";
  if (day < 14) return "Apricot";
  if (day < 30) return "Large egg";
  if (day < 90) return "Large chicken egg";
  if (day < 183) return "Small orange";
  return "Orange to small apple";
}

function getEvidenceLabel(day: number): Pick<VisualState, "volumeRange" | "evidenceKind" | "evidencePointId" | "sourceId"> {
  const intake = EVIDENCE_POINTS.find(
    (point) => point.measureType === "observed-intake-per-feed" && day >= point.ageStartDays && day <= point.ageEndDays,
  );
  if (intake?.min != null && intake.max != null && intake.unit) {
    const source = EVIDENCE_SOURCES.find(({ id }) => id === intake.sourceId);
    return {
      volumeRange: `${intake.min}\u2013${intake.max} ${intake.unit} per feed (reported intake)`,
      evidenceKind: source?.kind ?? "observed-intake",
      evidencePointId: intake.id,
      sourceId: intake.sourceId,
    };
  }

  // Later studies are context, not a basis for a universal day-specific range.
  const contextPoint: EvidencePoint | undefined = EVIDENCE_POINTS.find(
    (point) => (point.measureType === "gastric-function"
      || point.measureType === "pre-and-post-feed-ultrasound-volume")
      && day >= point.ageStartDays
      && day <= point.ageEndDays,
  );
  const source = contextPoint && EVIDENCE_SOURCES.find(({ id }) => id === contextPoint.sourceId);
  return {
    volumeRange: "No universal per-feed range shown",
    evidenceKind: source?.kind ?? "anatomy-research",
    evidencePointId: contextPoint?.id ?? null,
    sourceId: contextPoint?.sourceId ?? null,
  };
}

export function getVisualState(day: number): VisualState {
  const boundedDay = clampDay(day);
  const milestone = getExactMilestone(boundedDay);
  const evidence = getEvidenceLabel(boundedDay);

  return {
    day: boundedDay,
    ageLabel: formatAge(boundedDay),
    week: Math.min(26, Math.floor(boundedDay / 7)),
    growth: interpolateKeyframes(boundedDay, SHAPE_GROWTH),
    outerScale: interpolateKeyframes(boundedDay, OUTER_SCALE),
    analogy: getAnalogy(boundedDay),
    volumeRange: evidence.volumeRange,
    evidenceKind: evidence.evidenceKind,
    evidencePointId: evidence.evidencePointId,
    sourceId: evidence.sourceId,
    // No checkpoint has formal clinical approval. Every rendered state is an illustrative derivation.
    derived: true,
    milestoneLabel: milestone?.label ?? null,
    morphFactors: getMorphFactors(boundedDay),
  };
}
