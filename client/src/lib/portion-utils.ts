import type { Food } from "@/data/foods";
import {
  FODMAP_GROUPS,
  FODMAP_REFERENCE_GRAMS,
  maxGroup,
  productTotals,
} from "@/lib/fodmap-engine";

export function clampPortion(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function snapPortion(
  value: number,
  step: number,
  min: number,
  max: number,
) {
  const snapped =
    step <= 1 ? Math.round(value) : Math.round(value / step) * step;
  return clampPortion(snapped, min, max);
}

export function pickStep(food: Food): number {
  const limits = FODMAP_GROUPS.map((g) => food.limits[g.key]).filter(
    (v): v is number => v != null && v > 0,
  );
  const minLimit = limits.length ? Math.min(...limits) : null;
  if (food.stepPortion) return food.stepPortion;
  if (minLimit == null) return 10;
  if (minLimit <= 10) return 1;
  if (minLimit <= 50) return 5;
  return 10;
}

/** Start of yellow/warn zone in the FODMAP engine. */
export const WARN_ZONE_START = 101;

/** Peak FODMAP load % at given grams (100 g Monash basis). */
export function peakLoadPct(food: Food, grams: number): number {
  if (grams <= 0) return 0;
  return maxGroup(productTotals(food, grams)).val;
}

/**
 * Grams where the strongest FODMAP group hits ~101% — start of the yellow zone.
 * Used as the default slider position on the product card.
 */
export function computeDefaultPortion(food: Food): number {
  const limits = FODMAP_GROUPS.map((g) => food.limits[g.key] ?? 0).filter(
    (v) => v > 0,
  );
  if (!limits.length) return FODMAP_REFERENCE_GRAMS;

  const maxLimit = Math.max(...limits);
  const exact =
    (WARN_ZONE_START / maxLimit) * FODMAP_REFERENCE_GRAMS;
  const fineStep = exact <= 50 ? 1 : pickStep(food);

  let grams =
    fineStep <= 1
      ? Math.ceil(exact)
      : Math.ceil(exact / fineStep) * fineStep;

  while (grams > 0 && peakLoadPct(food, grams) < WARN_ZONE_START) {
    grams += fineStep <= 1 ? 1 : fineStep;
  }

  return Math.max(grams, fineStep <= 1 ? 1 : fineStep);
}

/** @deprecated use computeDefaultPortion — kept for tests/reference */
export function computeSafePortion(food: Food): number {
  const limits = FODMAP_GROUPS.map((g) => food.limits[g.key] ?? 0).filter(
    (v) => v > 0,
  );
  if (!limits.length) return food.defaultPortion ?? FODMAP_REFERENCE_GRAMS;

  const maxLimit = Math.max(...limits);
  const exact = (FODMAP_REFERENCE_GRAMS * FODMAP_REFERENCE_GRAMS) / maxLimit;
  const fineStep = exact <= 50 ? 1 : pickStep(food);

  let grams =
    fineStep <= 1
      ? Math.floor(exact)
      : Math.floor(exact / fineStep) * fineStep;

  while (grams > 0 && peakLoadPct(food, grams) > 100) {
    grams -= fineStep <= 1 ? 1 : fineStep;
  }

  if (grams <= 0) return fineStep <= 1 ? 1 : fineStep;
  return grams;
}

/** Slider max: default portion + headroom, at least 100 g to compare. */
export function pickMax(food: Food): number {
  const start = computeDefaultPortion(food);
  return Math.max(start, FODMAP_REFERENCE_GRAMS, Math.ceil(start * 1.5));
}

/** 1 g steps when default portion is small (≤50 g); otherwise product step. */
export function pickSliderStep(food: Food): number {
  const start = computeDefaultPortion(food);
  if (start <= 50) return 1;
  return pickStep(food);
}
