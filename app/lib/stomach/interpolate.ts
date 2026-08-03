export type MorphFactors = Readonly<{
  newborn: number;
  week1: number;
  month1: number;
  month3: number;
  month6: number;
}>;

type NumericKeyframe = Readonly<{
  day: number;
  value: number;
}>;

const MORPH_KEYS = ["newborn", "week1", "month1", "month3", "month6"] as const;
const MORPH_DAYS = [1, 7, 30, 90, 183] as const;

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function smoothstep(value: number): number {
  const bounded = clamp(value, 0, 1);
  return bounded * bounded * (3 - 2 * bounded);
}

export function interpolateKeyframes(day: number, keyframes: readonly NumericKeyframe[]): number {
  if (keyframes.length === 0) {
    throw new Error("At least one interpolation keyframe is required.");
  }

  if (day <= keyframes[0].day) return keyframes[0].value;
  const last = keyframes[keyframes.length - 1];
  if (day >= last.day) return last.value;

  for (let index = 0; index < keyframes.length - 1; index += 1) {
    const start = keyframes[index];
    const end = keyframes[index + 1];
    if (day <= end.day) {
      const progress = smoothstep((day - start.day) / (end.day - start.day));
      return start.value + (end.value - start.value) * progress;
    }
  }

  return last.value;
}

export function getMorphFactors(day: number): MorphFactors {
  const weights: Record<(typeof MORPH_KEYS)[number], number> = {
    newborn: 0,
    week1: 0,
    month1: 0,
    month3: 0,
    month6: 0,
  };

  if (day <= MORPH_DAYS[0]) {
    weights.newborn = 1;
    return weights;
  }

  if (day >= MORPH_DAYS[MORPH_DAYS.length - 1]) {
    weights.month6 = 1;
    return weights;
  }

  for (let index = 0; index < MORPH_DAYS.length - 1; index += 1) {
    const startDay = MORPH_DAYS[index];
    const endDay = MORPH_DAYS[index + 1];
    if (day <= endDay) {
      const progress = smoothstep((day - startDay) / (endDay - startDay));
      weights[MORPH_KEYS[index]] = 1 - progress;
      weights[MORPH_KEYS[index + 1]] = progress;
      break;
    }
  }

  return weights;
}
