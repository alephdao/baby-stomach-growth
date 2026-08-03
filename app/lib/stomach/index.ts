export {
  EVIDENCE_SOURCES,
  EVIDENCE_POINTS,
  getEvidencePoint,
  HOTSPOTS,
  MILESTONES,
  WEEKLY_ANCHORS,
  type EvidenceKind,
  type EvidenceSource,
  type EvidencePoint,
  type FeedingMode,
  type MeasureType,
  type HotspotId,
  type ScaleMode,
} from "./evidence";
export { type MorphFactors } from "./interpolate";
export {
  CAPACITY_PROXY_ANCHORS,
  STOMACH_WALL_MASS_ANCHORS,
  getDailyStomachFacts,
  type AnalogyFact,
  type ModeledNumericFact,
  type DailyStomachFacts,
  type FactProvenance,
  type NumericRange,
  type NumericFact,
  type UnavailableNumericFact,
} from "./facts";
export {
  clampDay,
  formatAge,
  getNearestMilestone,
  getVisualState,
  type VisualState,
} from "./visual-state";
