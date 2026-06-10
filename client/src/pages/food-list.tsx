import { useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { SearchField, StatusPill, TopBar } from "@/components/foodmap/ui";
import { FmIcon, FoodIcon } from "@/components/foodmap/icons";
import { FOODS, CATEGORIES } from "@/data/foods";
import { useFavorites } from "@/hooks/use-favorites";
import { FODMAP_REFERENCE_GRAMS, maxGroup, productTotals } from "@/lib/fodmap-engine";
import { useLang, foodName, categoryName } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Filter = "all" | "favorites";

export default function FoodListScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/catalog/:categoryId");
  const categoryId = params?.categoryId;
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const { favs } = useFavorites();

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FOODS.filter((food) => {
      if (categoryId && food.category !== categoryId) return false;
      if (filter === "favorites" && !favs.has(food.id)) return false;
      if (q && !foodName(food, lang).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [categoryId, search, lang, filter, favs]);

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

      <div className="mb-3 flex gap-2">
        {(
          [
            { key: "all" as const, label: lang === "en" ? "All" : "Все" },
            {
              key: "favorites" as const,
              label: lang === "en" ? "Favorites" : "Избранное",
            },
          ] as const
        ).map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold transition-colors",
              filter === f.key
                ? "bg-[var(--fm-ink)] text-[var(--fm-bone)]"
                : "border border-[var(--fm-line)] bg-[var(--fm-paper)] text-[var(--fm-ink-2)]",
            )}
          >
            {f.key === "favorites" ? "❤️ " : ""}
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pb-2">
        {items.map((food) => {
          const pct = maxGroup(
            productTotals(food, FODMAP_REFERENCE_GRAMS),
          ).val;
          return (
            <Link key={food.id} href={`/food/${food.id}`}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)] p-3 pl-3.5 text-left shadow-[var(--fm-shadow)]"
              >
                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[var(--fm-bone-2)]">
                  <FoodIcon categoryId={food.category} size={23} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-bold text-[var(--fm-ink)]">
                    {foodName(food, lang)}
                  </div>
                  <div className="text-[13px] text-[var(--fm-ink-3)]">
                    {lang === "en"
                      ? `Per ${FODMAP_REFERENCE_GRAMS} g`
                      : `На ${FODMAP_REFERENCE_GRAMS} г`}
                  </div>
                </div>
                <StatusPill pct={pct} lang={lang} />
                <FmIcon name="chevR" size={19} stroke="var(--fm-ink-3)" className="shrink-0" />
              </button>
            </Link>
          );
        })}

        {items.length === 0 && (
          <div className="rounded-[var(--fm-r-card)] border border-[var(--fm-line)] bg-[var(--fm-paper)] p-5 text-center text-sm font-semibold text-[var(--fm-ink-3)]">
            {lang === "en" ? "Nothing found" : "Ничего не найдено"}
          </div>
        )}
      </div>
    </div>
  );
}
