import { useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { CatalogFilterBar } from "@/components/foodmap/catalog-filter-bar";
import { SearchField, StatusPill, TopBar } from "@/components/foodmap/ui";
import { FmIcon, FoodIcon } from "@/components/foodmap/icons";
import { FOODS, CATEGORIES } from "@/data/foods";
import { useDemoTour } from "@/context/demo-tour";
import { DEMO_TOUR_FOOD_ID } from "@/lib/demo-tour-storage";
import { useFavorites } from "@/hooks/use-favorites";
import {
  type CatalogFilter,
  catalogLoadPct,
  foodMatchesCatalogFilter,
} from "@/lib/catalog-filters";
import { foodMatchesSearch } from "@/lib/food-search";
import { useLang, foodName, categoryName } from "@/lib/i18n";

export default function FoodListScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/catalog/:categoryId");
  const categoryId = params?.categoryId;
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const { favs } = useFavorites();
  const { active: tourActive } = useDemoTour();

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = FOODS.filter((food) => {
      if (categoryId && food.category !== categoryId) return false;
      if (!foodMatchesCatalogFilter(food, filter, favs)) return false;
      if (q && !foodMatchesSearch(food, q)) return false;
      return true;
    });
    if (tourActive && categoryId === "fruits") {
      return [...list].sort((a, b) => {
        if (a.id === DEMO_TOUR_FOOD_ID) return -1;
        if (b.id === DEMO_TOUR_FOOD_ID) return 1;
        return foodName(a, lang).localeCompare(foodName(b, lang), lang);
      });
    }
    return list.sort((a, b) =>
      foodName(a, lang).localeCompare(foodName(b, lang), lang),
    );
  }, [categoryId, search, lang, filter, favs, tourActive]);

  return (
    <div className="fade-in flex h-full flex-col overflow-hidden px-[18px] pb-3 pt-2">
      <TopBar
        title={category ? categoryName(category, lang) : lang === "en" ? "Products" : "Продукты"}
        sub={`${items.length} ${lang === "en" ? "foods" : "продуктов"}`}
        onBack={() => setLocation("/catalog")}
      />

      <SearchField
        value={search}
        onChange={setSearch}
        onClear={() => setSearch("")}
        placeholder={
          lang === "en" ? "Search in category…" : "Поиск в категории…"
        }
      />

      <CatalogFilterBar value={filter} onChange={setFilter} lang={lang} />

      <div className="flex-1 space-y-2 overflow-y-auto pb-2">
        {items.map((food) => (
          <Link key={food.id} href={`/food/${food.id}`}>
            <button
              type="button"
              data-tour={food.id === DEMO_TOUR_FOOD_ID ? "demo-food" : undefined}
              className="flex w-full items-center gap-3 rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)] p-3 pl-3.5 text-left shadow-[var(--fm-shadow)]"
            >
              <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[var(--fm-bone-2)]">
                <FoodIcon categoryId={food.category} size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-base font-bold text-[var(--fm-ink)]">
                  {foodName(food, lang)}
                </div>
              </div>
              <StatusPill pct={catalogLoadPct(food)} lang={lang} />
              <FmIcon name="chevR" size={19} stroke="var(--fm-ink-3)" className="shrink-0" />
            </button>
          </Link>
        ))}

        {items.length === 0 && (
          <div className="rounded-[var(--fm-r-card)] border border-[var(--fm-line)] bg-[var(--fm-paper)] p-5 text-center text-sm font-semibold text-[var(--fm-ink-3)]">
            {lang === "en" ? "Nothing found" : "Ничего не найдено"}
          </div>
        )}
      </div>
    </div>
  );
}
