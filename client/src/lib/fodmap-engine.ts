import { FOODS, type Food, type FodmapGroup } from "@/data/foods";
import type { MealItem, MealSlot } from "@/lib/meal-storage";

export const FODMAP_GROUPS: { key: FodmapGroup; ru: string; en: string }[] = [
  { key: "fructans", ru: "Фруктаны", en: "Fructans" },
  { key: "gos", ru: "Галактаны", en: "GOS" },
  { key: "lactose", ru: "Лактоза", en: "Lactose" },
  { key: "fructose", ru: "Фруктоза", en: "Fructose" },
  { key: "sorbitol", ru: "Сорбитол", en: "Sorbitol" },
  { key: "mannitol", ru: "Маннитол", en: "Mannitol" },
];

export type FodmapStatus = "safe" | "warn" | "over";

export const STATUS_META: Record<
  FodmapStatus,
  { ru: string; en: string; color: string; color2: string; bg: string }
> = {
  safe: {
    ru: "В норме",
    en: "In range",
    color: "var(--fm-safe)",
    color2: "var(--fm-safe-2)",
    bg: "var(--fm-safe-bg)",
  },
  warn: {
    ru: "На грани",
    en: "Borderline",
    color: "var(--fm-warn-2)",
    color2: "var(--fm-warn-2)",
    bg: "var(--fm-warn-bg)",
  },
  over: {
    ru: "Перебор",
    en: "Over limit",
    color: "var(--fm-over)",
    color2: "var(--fm-over)",
    bg: "var(--fm-over-bg)",
  },
};

export const MEAL_SLOTS: {
  key: MealSlot;
  ru: string;
  en: string;
  time: string;
}[] = [
  { key: "breakfast", ru: "Завтрак", en: "Breakfast", time: "08:30" },
  { key: "lunch", ru: "Обед", en: "Lunch", time: "13:00" },
  { key: "dinner", ru: "Ужин", en: "Dinner", time: "19:30" },
  { key: "snack", ru: "Перекус", en: "Snack", time: "16:00" },
];

export const FODMAP_REFERENCE_GRAMS = 100;

export function loadScore(
  limitPct: number | undefined,
  portion: number,
  testedServe: number,
): number {
  if (!limitPct || limitPct <= 0 || !testedServe || testedServe <= 0) return 0;
  return (portion / testedServe) * (limitPct / 100);
}

export function loadPct(
  limitPct: number | undefined,
  portion: number,
  testedServe: number,
): number {
  return loadScore(limitPct, portion, testedServe) * 100;
}

export function statusOf(pct: number): FodmapStatus {
  if (pct <= 100) return "safe";
  if (pct <= 140) return "warn";
  return "over";
}

export function emptyTotals(): Record<FodmapGroup, number> {
  return {
    fructans: 0,
    gos: 0,
    lactose: 0,
    fructose: 0,
    sorbitol: 0,
    mannitol: 0,
  };
}

export function totalsForItems(items: MealItem[]): Record<FodmapGroup, number> {
  const totals = emptyTotals();
  for (const item of items) {
    const food = FOODS.find((f) => f.id === item.foodId);
    if (!food) continue;
    for (const g of FODMAP_GROUPS) {
      totals[g.key] += loadPct(
        food.limits[g.key],
        item.portion,
        FODMAP_REFERENCE_GRAMS,
      );
    }
  }
  return totals;
}

export function productTotals(
  food: Food,
  grams: number,
): Record<FodmapGroup, number> {
  const out = emptyTotals();
  for (const g of FODMAP_GROUPS) {
    out[g.key] = loadPct(food.limits[g.key], grams, FODMAP_REFERENCE_GRAMS);
  }
  return out;
}

export function maxGroup(totals: Record<FodmapGroup, number>) {
  let key: FodmapGroup = FODMAP_GROUPS[0].key;
  let val = -1;
  for (const g of FODMAP_GROUPS) {
    if (totals[g.key] > val) {
      val = totals[g.key];
      key = g.key;
    }
  }
  return { key, val: Math.max(0, val) };
}

export function groupLabel(key: FodmapGroup, lang: "ru" | "en") {
  const g = FODMAP_GROUPS.find((x) => x.key === key);
  return lang === "en" ? g!.en : g!.ru;
}

export function statusLabel(status: FodmapStatus, lang: "ru" | "en") {
  return lang === "en" ? STATUS_META[status].en : STATUS_META[status].ru;
}
