import assert from "node:assert/strict";
import test from "node:test";

import {
  EVIDENCE_SOURCES,
  EVIDENCE_POINTS,
  HOTSPOTS,
  MILESTONES,
  WEEKLY_ANCHORS,
  clampDay,
  formatAge,
  getDailyStomachFacts,
  getNearestMilestone,
  getVisualState,
} from "../../app/lib/stomach/index";

test("daily facts provide modeled approximate capacity and stomach-wall mass for all 183 days", () => {
  let previousCapacity = 0;
  let previousMass = 0;

  for (let day = 1; day <= 183; day += 1) {
    const facts = getDailyStomachFacts(day);
    assert.equal(facts.day, day);
    for (const fact of [facts.capacity, facts.tissueWeight]) {
      assert.equal(fact.availability, "modeled");
      assert.equal(fact.approximate, true);
      assert.ok(fact.range.low <= fact.value);
      assert.ok(fact.value <= fact.range.high);
      assert.ok(fact.displayValue.startsWith("~"));
      assert.ok(fact.displayRange.startsWith("~"));
      assert.equal(fact.provenance.clinicalReviewStatus, "not-reviewed");
    }
    assert.equal(facts.capacity.unit, "mL");
    assert.equal(facts.tissueWeight.unit, "g");
    assert.ok(facts.capacity.value >= previousCapacity);
    assert.ok(facts.tissueWeight.value >= previousMass);
    previousCapacity = facts.capacity.value;
    previousMass = facts.tissueWeight.value;
  }
});

test("capacity keeps birth anatomy separate from the later feeding-volume proxy", () => {
  const birth = getDailyStomachFacts(1).capacity;
  assert.equal(birth.value, 20);
  assert.deepEqual(birth.range, { low: 20, typical: 20, high: 20 });
  assert.equal(birth.provenance.recorded, true);
  assert.equal(birth.provenance.derived, false);
  assert.equal(birth.provenance.sourceId, "bergman-neonatal-capacity");
  assert.match(birth.caveat, /not a feeding target/i);

  const later = getDailyStomachFacts(8).capacity;
  assert.equal(later.provenance.recorded, false);
  assert.equal(later.provenance.derived, true);
  assert.equal(later.provenance.sourceId, "aap-feeding-volume-guidance");
  assert.equal(later.provenance.method, "monotone-interpolation");
  assert.match(later.caveat, /not a measured anatomical capacity/i);
});

test("capacity proxy anchors and ICRP reference-mass envelope are exact at their display anchors", () => {
  const capacityExpected = [
    [1, { low: 20, typical: 20, high: 20 }],
    [7, { low: 30, typical: 45, high: 60 }],
    [30, { low: 90, typical: 105, high: 120 }],
    [60, { low: 150, typical: 150, high: 150 }],
    [121, { low: 180, typical: 180, high: 180 }],
    [183, { low: 210, typical: 225, high: 240 }],
  ] as const;
  for (const [day, expected] of capacityExpected) {
    assert.deepEqual(getDailyStomachFacts(day).capacity.range, expected);
  }

  const dayOneMass = getDailyStomachFacts(1).tissueWeight;
  assert.deepEqual(dayOneMass.range, { low: 6.41, typical: 6.7, high: 7 });
  assert.equal(dayOneMass.provenance.sourceId, "icrp-reference-phantoms");
  assert.equal(dayOneMass.provenance.method, "reference-model-interpolation");
  assert.match(dayOneMass.caveat, /excludes stomach contents/i);
  assert.match(dayOneMass.caveat, /comparison range/i);
  assert.deepEqual(getDailyStomachFacts(183).tissueWeight.range, {
    low: 13.205,
    typical: 13.8,
    high: 14.4,
  });
});

test("daily analogy stays illustrative, source-less, and anchored across Day 1–183", () => {
  const expected = [
    [1, "Cherry", 1],
    [2, "Cherry", 1],
    [3, "Walnut", 3],
    [6, "Walnut", 3],
    [7, "Apricot", 7],
    [14, "Large egg", 14],
    [30, "Large chicken egg", 30],
    [90, "Small orange", 90],
    [183, "Orange to small apple", 183],
  ] as const;

  for (const [day, value, anchorDay] of expected) {
    const analogy = getDailyStomachFacts(day).analogy;
    assert.equal(analogy.availability, "illustrative");
    assert.equal(analogy.value, value);
    assert.equal(analogy.anchorDay, anchorDay);
    assert.equal(analogy.provenance.recorded, false);
    assert.equal(analogy.provenance.derived, true);
    assert.equal(analogy.provenance.sourceId, null);
    assert.equal(analogy.provenance.method, "editorial-step-assignment");
  }
});

test("daily fact contract applies the same Day 1–183 input bounds", () => {
  assert.equal(getDailyStomachFacts(-10).day, 1);
  assert.equal(getDailyStomachFacts(45.6).day, 46);
  assert.equal(getDailyStomachFacts(184).day, 183);
  assert.equal(getDailyStomachFacts(Number.NaN).day, 1);
});

test("clampDay rounds and bounds input to Day 1–183", () => {
  assert.equal(clampDay(-10), 1);
  assert.equal(clampDay(1), 1);
  assert.equal(clampDay(45.6), 46);
  assert.equal(clampDay(184), 183);
  assert.equal(clampDay(Number.NaN), 1);
  assert.equal(clampDay(Number.POSITIVE_INFINITY), 1);
});

test("weekly anchors contain Day 1 plus exactly Weeks 1–26 as data only", () => {
  assert.equal(WEEKLY_ANCHORS.length, 27);
  assert.deepEqual(WEEKLY_ANCHORS.map(({ day }) => day), [1, ...Array.from({ length: 26 }, (_, i) => (i + 1) * 7)]);
  assert.ok(WEEKLY_ANCHORS.every((anchor) => anchor.kind === "data-checkpoint"));
  assert.ok(WEEKLY_ANCHORS.every((anchor) => anchor.reviewStatus === "unreviewed"));
  assert.ok(WEEKLY_ANCHORS.every((anchor) => !("image" in anchor) && !("model" in anchor) && !("url" in anchor)));
});

test("required navigation milestones and anatomical hotspots are present", () => {
  assert.deepEqual(MILESTONES.map(({ day }) => day), [1, 3, 7, 14, 30, 90, 183]);
  assert.deepEqual(HOTSPOTS.map(({ id }) => id), ["cardia", "fundus", "body", "antrum", "pylorus"]);
});

test("formatAge produces human-readable bounded labels", () => {
  assert.equal(formatAge(1), "Day 1");
  assert.equal(formatAge(7), "1 week");
  assert.equal(formatAge(8), "1 week, 1 day");
  assert.equal(formatAge(31), "1 month, 1 day");
  assert.equal(formatAge(15), "2 weeks, 1 day");
  assert.equal(formatAge(30), "1 month");
  assert.equal(formatAge(90), "3 months");
  assert.equal(formatAge(183), "6 months");
  assert.equal(formatAge(999), "6 months");
});

test("nearest milestone is stable and favors the earlier milestone on a tie", () => {
  assert.equal(getNearestMilestone(2).day, 1);
  assert.equal(getNearestMilestone(13).day, 14);
  assert.equal(getNearestMilestone(182).day, 183);
});

test("visual state marks every procedural state as derived and exact milestones only", () => {
  assert.equal(getVisualState(30).milestoneLabel, "1 month");
  assert.equal(getVisualState(45).milestoneLabel, null);
  assert.equal(getVisualState(45).derived, true);
  assert.equal(getVisualState(30).derived, true);
});

test("reported intake is separate from later anatomy research", () => {
  const dayOne = getVisualState(1);
  const dayNinety = getVisualState(90);
  assert.equal(dayOne.evidenceKind, "observed-intake");
  assert.match(dayOne.volumeRange, /reported intake/);
  assert.equal(dayOne.evidencePointId, "aap-intake-day-1");
  assert.equal(dayOne.sourceId, "aap-reported-intakes");
  assert.equal(dayNinety.evidenceKind, "anatomy-research");
  assert.equal(dayNinety.volumeRange, "No universal per-feed range shown");
  assert.equal(dayNinety.evidencePointId, "later-infant-ultrasound");
  assert.equal(dayNinety.sourceId, "infant-gastric-ultrasound");
});

test("quantitative evidence points are typed, bounded, and source-linked", () => {
  const sourceIds = new Set<string>(EVIDENCE_SOURCES.map(({ id }) => id));
  const quantitativePoints = EVIDENCE_POINTS.filter((point) => point.min != null || point.central != null || point.max != null);
  assert.ok(quantitativePoints.length >= 14);
  for (const point of EVIDENCE_POINTS) {
    assert.ok(point.ageStartDays >= 1);
    assert.ok(point.ageEndDays >= point.ageStartDays);
    assert.ok(sourceIds.has(point.sourceId));
    assert.ok(point.population.length > 0);
    assert.ok(point.feedingMode.length > 0);
    assert.ok(point.measureType.length > 0);
    assert.ok(point.state.length > 0);
    assert.ok(point.evidenceGrade.length > 0);
  }
  for (const point of quantitativePoints) {
    assert.ok(point.unit === "mL" || point.unit === "g");
    assert.ok(point.central != null);
    if (point.min != null) assert.ok(point.min <= point.central);
    if (point.max != null) assert.ok(point.central <= point.max);
  }
  assert.ok(EVIDENCE_POINTS.some((point) => point.measureType === "feeding-volume-proxy" && point.derived));
  assert.ok(EVIDENCE_POINTS.some((point) => point.measureType === "reference-organ-mass" && point.unit === "g"));
});

test("visual-state context is linked only inside each source age window", () => {
  const pointIds = new Set<string>(EVIDENCE_POINTS.map(({ id }) => id));
  const sourceIds = new Set<string>(EVIDENCE_SOURCES.map(({ id }) => id));
  for (let day = 1; day <= 183; day += 1) {
    const state = getVisualState(day);
    if (state.evidencePointId) {
      assert.ok(pointIds.has(state.evidencePointId));
      assert.ok(state.sourceId && sourceIds.has(state.sourceId));
      const point = EVIDENCE_POINTS.find(({ id }) => id === state.evidencePointId)!;
      assert.ok(day >= point.ageStartDays && day <= point.ageEndDays);
    } else {
      assert.equal(state.sourceId, null);
    }
    if (day >= 5) assert.equal(state.volumeRange, "No universal per-feed range shown");
  }
  assert.equal(getVisualState(5).sourceId, null);
  assert.equal(getVisualState(59).sourceId, null);
  assert.equal(getVisualState(153).sourceId, null);
  assert.equal(getVisualState(183).sourceId, null);
});

test("all 183 days return finite monotone visual values without overshoot", () => {
  let previous = getVisualState(1);
  for (let day = 1; day <= 183; day += 1) {
    const state = getVisualState(day);
    assert.ok(Number.isFinite(state.growth));
    assert.ok(Number.isFinite(state.outerScale));
    assert.ok(state.growth >= 0 && state.growth <= 1);
    assert.ok(state.outerScale >= 0 && state.outerScale <= 1);
    assert.ok(state.growth >= previous.growth);
    assert.ok(state.outerScale >= previous.outerScale);
    previous = state;
  }
});

test("morph factors are bounded, normalized, and use no more than two neighboring shapes", () => {
  for (let day = 1; day <= 183; day += 1) {
    const factors = Object.values(getVisualState(day).morphFactors);
    assert.ok(factors.every((factor) => factor >= 0 && factor <= 1));
    assert.ok(Math.abs(factors.reduce((sum, factor) => sum + factor, 0) - 1) < 1e-10);
    assert.ok(factors.filter((factor) => factor > 0).length <= 2);
  }
  assert.equal(getVisualState(1).morphFactors.newborn, 1);
  assert.equal(getVisualState(7).morphFactors.week1, 1);
  assert.equal(getVisualState(30).morphFactors.month1, 1);
  assert.equal(getVisualState(90).morphFactors.month3, 1);
  assert.equal(getVisualState(183).morphFactors.month6, 1);
});

test("evidence sources identify measurement type, population, URL, and absent clinical review", () => {
  assert.ok(EVIDENCE_SOURCES.length >= 4);
  for (const source of EVIDENCE_SOURCES) {
    assert.match(source.url, /^https:\/\//);
    assert.ok(source.population.length > 0);
    assert.ok(source.measurement.length > 0);
    assert.equal(source.clinicalReviewStatus, "not-reviewed");
  }
  assert.ok(EVIDENCE_SOURCES.some(({ kind }) => kind === "observed-intake"));
  assert.ok(EVIDENCE_SOURCES.some(({ kind }) => kind === "feeding-guidance"));
  assert.ok(EVIDENCE_SOURCES.some(({ kind }) => kind === "anatomy-research"));
  assert.ok(EVIDENCE_SOURCES.some(({ kind }) => kind === "reference-model"));
});
