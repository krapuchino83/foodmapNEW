import type { Food } from "@/data/foods";
import {
  FODMAP_REFERENCE_GRAMS,
  maxGroup,
  productTotals,
  statusOf,
  type FodmapStatus,
} from "@/lib/fodmap-engine";

export type CatalogFilter = "all" | "safe" | "warn" | "over" | "favorites";

export function catalogLoadPct(food: Food): number {
  return maxGroup(productTotals(food, FODMAP_REFERENCE_GRAMS)).val;
}

export function catalogStatus(food: Food): FodmapStatus {
  return statusOf(catalogLoadPct(food));
}

export function foodMatchesCatalogFilter(
  food: Food,
  filter: CatalogFilter,
  favs: Set<string>,
): boolean {
  if (filter === "all") return true;
  if (filter === "favorites") return favs.has(food.id);
  return catalogStatus(food) === filter;
}

export const CATALOG_FILTER_OPTIONS: {
  key: CatalogFilter;
  ru: string;
  en: string;
  dot?: FodmapStatus;
}[] = [
  { key: "all", ru: "Все", en: "All" },
  { key: "safe", ru: "Низкий", en: "Low", dot: "safe" },
  { key: "warn", ru: "Порционно", en: "Moderate", dot: "warn" },
  { key: "over", ru: "Высокий", en: "High", dot: "over" },
  { key: "favorites", ru: "Избранное", en: "Favorites" },
];
