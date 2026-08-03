export type ScaleMode = "inspect" | "true-scale";

export type HotspotId = "cardia" | "fundus" | "body" | "antrum" | "pylorus";

export type EvidenceKind =
  | "anatomy-research"
  | "observed-intake"
  | "feeding-guidance"
  | "reference-model"
  | "illustrative-analogy";

export type EvidenceSource = Readonly<{
  id: string;
  title: string;
  organization: string;
  url: string;
  kind: EvidenceKind;
  population: string;
  measurement: string;
  note: string;
  clinicalReviewStatus: "not-reviewed";
}>;

export type FeedingMode = "direct-breastfeeding" | "supplementation" | "unspecified";

export type MeasureType =
  | "anatomic-capacity"
  | "observed-intake-per-feed"
  | "feeding-volume-proxy"
  | "reference-organ-mass"
  | "gastric-function"
  | "pre-and-post-feed-ultrasound-volume";

export type EvidencePoint = Readonly<{
  id: string;
  ageStartDays: number;
  ageEndDays: number;
  population: "healthy-term-infants" | "reference-newborn-and-one-year-olds";
  feedingMode: FeedingMode;
  measureType: MeasureType;
  state: "pre-feed" | "post-feed" | "across-feed" | "unspecified";
  min?: number;
  central?: number;
  max?: number;
  unit?: "mL" | "g";
  evidenceGrade: "low" | "moderate" | "guideline" | "reference-model";
  sourceId: EvidenceSource["id"];
  derived: boolean;
}>;

export type Milestone = Readonly<{
  day: number;
  label: string;
  shortLabel: string;
  analogy: string;
}>;

export type WeeklyAnchor = Readonly<{
  day: number;
  week: number;
  label: string;
  kind: "data-checkpoint";
  reviewStatus: "unreviewed";
}>;

export type Hotspot = Readonly<{
  id: HotspotId;
  label: string;
  description: string;
}>;

export const EVIDENCE_SOURCES = [
  {
    id: "aap-reported-intakes",
    title: "Breastfeeding Frequently Asked Questions",
    organization: "American Academy of Pediatrics",
    url: "https://www.aap.org/en/patient-care/breastfeeding/frequently-asked-questions/",
    kind: "observed-intake",
    population: "Healthy term breastfed newborns",
    measurement: "Average reported breast-milk intake per feed during the first 96 hours",
    note: "Reported intake is not anatomical stomach capacity and is not a personalized feeding target.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "aap-feeding-volume-guidance",
    title: "Bottle-Feeding (Formula) Questions",
    organization: "HealthyChildren.org",
    url: "https://www.healthychildren.org/English/tips-tools/symptom-checker/Pages/symptomviewer.aspx?symptom=Bottle-Feeding%20%28Formula%29%20Questions",
    kind: "feeding-guidance",
    population: "Healthy, full-term formula-fed infants",
    measurement: "Newborn, 1-, 2-, 4-, and 6-month formula amounts used only as an approximate volume proxy",
    note: "The display model interpolates selected age-band guidance. It is not a measured anatomical capacity series, a recommendation for breastfed infants, or a personalized feeding target.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "icrp-reference-phantoms",
    title: "ICRP Publication 128: Radiation Dose to Patients from Radiopharmaceuticals",
    organization: "International Commission on Radiological Protection",
    url: "https://journals.sagepub.com/doi/10.1177/0146645314558019",
    kind: "reference-model",
    population: "ICRP newborn and one-year reference phantoms",
    measurement: "Reference stomach-wall mass at newborn and one year",
    note: "Reference-phantom values support an illustrative tissue-mass envelope. They exclude contents and do not measure any individual child.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "unscear-reference-phantoms",
    title: "UNSCEAR 2013 Report, Annex B",
    organization: "United Nations Scientific Committee on the Effects of Atomic Radiation",
    url: "https://www.unscear.org/unscear/uploads/documents/publications/UNSCEAR_2013_Annex-B.pdf",
    kind: "reference-model",
    population: "Newborn and one-year reference phantoms",
    measurement: "Adapted ICRP reference stomach-wall mass",
    note: "This adapted reference table provides a comparison envelope, not a longitudinal measurement series for infants.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "abm-supplementation-protocol",
    title: "Clinical Protocol #3: Supplementary Feedings in the Healthy Term Breastfed Neonate",
    organization: "Academy of Breastfeeding Medicine",
    url: "https://www.bfmed.org/assets/DOCUMENTS/PROTOCOLS/3-supplementation-protocol-english.pdf",
    kind: "feeding-guidance",
    population: "Healthy term breastfed newborns when supplementation is being considered",
    measurement: "Suggested supplemental intake ranges based on limited evidence",
    note: "This protocol concerns supplementation and cue-based feeding, not external stomach dimensions.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "newborn-gastric-relaxation",
    title: "Rapid maturation of gastric relaxation in newborn infants",
    organization: "The Journal of Pediatrics (PubMed record)",
    url: "https://pubmed.ncbi.nlm.nih.gov/11641459/",
    kind: "anatomy-research",
    population: "17 healthy term infants during the first 80 postnatal hours",
    measurement: "Gastric pressure, compliance, and receptive relaxation using an intragastric balloon",
    note: "Supports rapid early functional change; it does not provide a validated day-by-day external shape series.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "infant-gastric-ultrasound",
    title: "Effect of Human Milk Appetite Hormones, Macronutrients, and Infant Characteristics on Gastric Emptying and Breastfeeding Patterns",
    organization: "Nutrients (PubMed record)",
    url: "https://pubmed.ncbi.nlm.nih.gov/28036041/",
    kind: "anatomy-research",
    population: "41 term fully breastfed infants studied at two and/or five months",
    measurement: "Pre- and post-feed ultrasound stomach volume plus test-weighed feed volume",
    note: "Observed research values vary across infants and must not be turned into a universal daily target.",
    clinicalReviewStatus: "not-reviewed",
  },
  {
    id: "bergman-neonatal-capacity",
    title: "Neonatal stomach volume and physiology suggest feeding at 1-h intervals",
    organization: "Acta Paediatrica (PubMed record)",
    url: "https://pubmed.ncbi.nlm.nih.gov/23662739/",
    kind: "anatomy-research",
    population: "Term neonates at birth; literature review of six articles",
    measurement: "Literature-derived estimate of stomach capacity at birth",
    note: "The approximately 20 mL estimate applies at birth. It is not a feeding target and is not extrapolated to later days.",
    clinicalReviewStatus: "not-reviewed",
  },
] as const satisfies readonly EvidenceSource[];

/** Source-linked observations. Capacity and intake records remain distinct; none is a personal feeding target. */
export const EVIDENCE_POINTS: readonly EvidencePoint[] = [
  {
    id: "bergman-capacity-at-birth",
    ageStartDays: 1,
    ageEndDays: 1,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "anatomic-capacity",
    state: "unspecified",
    central: 20,
    unit: "mL",
    evidenceGrade: "low",
    sourceId: "bergman-neonatal-capacity",
    derived: false,
  },
  {
    id: "aap-feeding-volume-proxy-week-1",
    ageStartDays: 7,
    ageEndDays: 7,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "feeding-volume-proxy",
    state: "across-feed",
    min: 30,
    central: 45,
    max: 60,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-feeding-volume-guidance",
    derived: true,
  },
  {
    id: "aap-feeding-volume-proxy-month-1",
    ageStartDays: 30,
    ageEndDays: 30,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "feeding-volume-proxy",
    state: "across-feed",
    min: 90,
    central: 105,
    max: 120,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-feeding-volume-guidance",
    derived: true,
  },
  {
    id: "aap-feeding-volume-proxy-month-2",
    ageStartDays: 60,
    ageEndDays: 60,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "feeding-volume-proxy",
    state: "across-feed",
    central: 150,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-feeding-volume-guidance",
    derived: true,
  },
  {
    id: "aap-feeding-volume-proxy-months-3-to-4",
    ageStartDays: 121,
    ageEndDays: 121,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "feeding-volume-proxy",
    state: "across-feed",
    central: 180,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-feeding-volume-guidance",
    derived: true,
  },
  {
    id: "aap-feeding-volume-proxy-month-6",
    ageStartDays: 183,
    ageEndDays: 183,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "feeding-volume-proxy",
    state: "across-feed",
    min: 210,
    central: 225,
    max: 240,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-feeding-volume-guidance",
    derived: true,
  },
  {
    id: "icrp-reference-stomach-wall-newborn",
    ageStartDays: 1,
    ageEndDays: 1,
    population: "reference-newborn-and-one-year-olds",
    feedingMode: "unspecified",
    measureType: "reference-organ-mass",
    state: "unspecified",
    central: 6.41,
    unit: "g",
    evidenceGrade: "reference-model",
    sourceId: "icrp-reference-phantoms",
    derived: false,
  },
  {
    id: "unscear-reference-stomach-wall-newborn",
    ageStartDays: 1,
    ageEndDays: 1,
    population: "reference-newborn-and-one-year-olds",
    feedingMode: "unspecified",
    measureType: "reference-organ-mass",
    state: "unspecified",
    central: 7,
    unit: "g",
    evidenceGrade: "reference-model",
    sourceId: "unscear-reference-phantoms",
    derived: false,
  },
  {
    id: "unscear-reference-stomach-wall-one-year",
    ageStartDays: 365,
    ageEndDays: 365,
    population: "reference-newborn-and-one-year-olds",
    feedingMode: "unspecified",
    measureType: "reference-organ-mass",
    state: "unspecified",
    central: 20,
    unit: "g",
    evidenceGrade: "reference-model",
    sourceId: "unscear-reference-phantoms",
    derived: false,
  },
  {
    id: "icrp-reference-stomach-wall-one-year",
    ageStartDays: 365,
    ageEndDays: 365,
    population: "reference-newborn-and-one-year-olds",
    feedingMode: "unspecified",
    measureType: "reference-organ-mass",
    state: "unspecified",
    central: 21.8,
    unit: "g",
    evidenceGrade: "reference-model",
    sourceId: "icrp-reference-phantoms",
    derived: false,
  },
  {
    id: "aap-intake-day-1",
    ageStartDays: 1,
    ageEndDays: 1,
    population: "healthy-term-infants",
    feedingMode: "direct-breastfeeding",
    measureType: "observed-intake-per-feed",
    state: "across-feed",
    min: 2,
    central: 6,
    max: 10,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-reported-intakes",
    derived: false,
  },
  {
    id: "aap-intake-day-2",
    ageStartDays: 2,
    ageEndDays: 2,
    population: "healthy-term-infants",
    feedingMode: "direct-breastfeeding",
    measureType: "observed-intake-per-feed",
    state: "across-feed",
    min: 5,
    central: 10,
    max: 15,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-reported-intakes",
    derived: false,
  },
  {
    id: "aap-intake-day-3",
    ageStartDays: 3,
    ageEndDays: 3,
    population: "healthy-term-infants",
    feedingMode: "direct-breastfeeding",
    measureType: "observed-intake-per-feed",
    state: "across-feed",
    min: 15,
    central: 22.5,
    max: 30,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-reported-intakes",
    derived: false,
  },
  {
    id: "aap-intake-day-4",
    ageStartDays: 4,
    ageEndDays: 4,
    population: "healthy-term-infants",
    feedingMode: "direct-breastfeeding",
    measureType: "observed-intake-per-feed",
    state: "across-feed",
    min: 30,
    central: 45,
    max: 60,
    unit: "mL",
    evidenceGrade: "guideline",
    sourceId: "aap-reported-intakes",
    derived: false,
  },
  {
    id: "early-gastric-function",
    ageStartDays: 1,
    ageEndDays: 4,
    population: "healthy-term-infants",
    feedingMode: "unspecified",
    measureType: "gastric-function",
    state: "unspecified",
    evidenceGrade: "low",
    sourceId: "newborn-gastric-relaxation",
    derived: false,
  },
  {
    id: "later-infant-ultrasound",
    ageStartDays: 60,
    ageEndDays: 152,
    population: "healthy-term-infants",
    feedingMode: "direct-breastfeeding",
    measureType: "pre-and-post-feed-ultrasound-volume",
    state: "across-feed",
    evidenceGrade: "low",
    sourceId: "infant-gastric-ultrasound",
    derived: false,
  },
];

export function getEvidencePoint(id: string): EvidencePoint | undefined {
  return EVIDENCE_POINTS.find((point) => point.id === id);
}

export const MILESTONES = [
  { day: 1, label: "Day 1", shortLabel: "D1", analogy: "Cherry" },
  { day: 3, label: "Day 3", shortLabel: "D3", analogy: "Walnut" },
  { day: 7, label: "End of week 1", shortLabel: "W1", analogy: "Apricot" },
  { day: 14, label: "2 weeks", shortLabel: "W2", analogy: "Large egg" },
  { day: 30, label: "1 month", shortLabel: "M1", analogy: "Large chicken egg" },
  { day: 90, label: "3 months", shortLabel: "M3", analogy: "Small orange" },
  { day: 183, label: "6 months", shortLabel: "M6", analogy: "Orange to small apple" },
] as const satisfies readonly Milestone[];

export const HOTSPOTS = [
  { id: "cardia", label: "Cardia", description: "The region where the esophagus meets the stomach." },
  { id: "fundus", label: "Fundus", description: "The rounded upper portion of the stomach." },
  { id: "body", label: "Body", description: "The broad central region of the stomach." },
  { id: "antrum", label: "Antrum", description: "The lower region that helps move contents toward the outlet." },
  { id: "pylorus", label: "Pylorus", description: "The muscular outlet leading toward the small intestine." },
] as const satisfies readonly Hotspot[];

export const WEEKLY_ANCHORS: readonly WeeklyAnchor[] = Object.freeze([
  { day: 1, week: 0, label: "Day 1", kind: "data-checkpoint", reviewStatus: "unreviewed" },
  ...Array.from({ length: 26 }, (_, index) => {
    const week = index + 1;
    return {
      day: week * 7,
      week,
      label: `Week ${week}`,
      kind: "data-checkpoint" as const,
      reviewStatus: "unreviewed" as const,
    };
  }),
]);
