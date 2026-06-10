import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  Card,
  SearchField,
  SectionLabel,
  StatusPill,
} from "@/components/foodmap/ui";
import { CategoryIcon, FmIcon, FoodIcon } from "@/components/foodmap/icons";
import { CATEGORIES, FOODS } from "@/data/foods";
import { useFavorites } from "@/hooks/use-favorites";
import { FODMAP_REFERENCE_GRAMS, maxGroup, productTotals } from "@/lib/fodmap-engine";
import { useLang, foodName, categoryName } from "@/lib/i18n";

function ProductRow({
  id,
  categoryId,
  name,
  sub,
  pct,
  lang,
}: {
  id: string;
  categoryId: string;
  name: string;
  sub: string;
  pct: number;
  lang: "ru" | "en";
}) {
  return (
    <Link href={`/food/${id}`}>
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)] p-3 pl-3.5 text-left shadow-[var(--fm-shadow)]"
      >
        <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[var(--fm-bone-2)]">
          <FoodIcon categoryId={categoryId} size={23} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-bold text-[var(--fm-ink)]">
            {name}
          </div>
          <div className="text-[13px] text-[var(--fm-ink-3)]">{sub}</div>
        </div>
        <StatusPill pct={pct} lang={lang} />
        <FmIcon name="chevR" size={19} stroke="var(--fm-ink-3)" className="shrink-0" />
      </button>
    </Link>
  );
}

export default function CatalogScreen() {
  const { lang } = useLang();
  const [search, setSearch] = useState("");
  const { favs } = useFavorites();

  const favoriteFoods = useMemo(
    () => FOODS.filter((f) => favs.has(f.id)).slice(0, 6),
    [favs],
  );

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return FOODS.filter((f) => foodName(f, lang).toLowerCase().includes(q)).slice(
      0,
      30,
    );
  }, [search, lang]);

  return (
    <div className="fade-in px-[18px] pb-3 pt-2">
      <div className="mb-4 px-1">
        <div className="font-display text-[28px] font-semibold tracking-tight text-[var(--fm-ink)]">
          {lang === "en" ? "Catalog" : "Каталог"}
        </div>
      </div>

      <SearchField
        value={search}
        onChange={setSearch}
        onClear={() => setSearch("")}
        placeholder={
          lang === "en" ? "Search a food" : "Поиск продукта"
        }
      />

      {search.trim() ? (
        <div className="flex flex-col gap-2">
          {filteredFoods.length === 0 && (
            <div className="py-8 text-center text-[15px] text-[var(--fm-ink-3)]">
              —
            </div>
          )}
          {filteredFoods.map((food) => {
            const pct = maxGroup(
              productTotals(food, FODMAP_REFERENCE_GRAMS),
            ).val;
            return (
              <ProductRow
                key={food.id}
                id={food.id}
                categoryId={food.category}
                name={foodName(food, lang)}
                sub={
                  lang === "en"
                    ? `Per ${FODMAP_REFERENCE_GRAMS} g`
                    : `На ${FODMAP_REFERENCE_GRAMS} г`
                }
                pct={pct}
                lang={lang}
              />
            );
          })}
        </div>
      ) : (
        <>
          {favoriteFoods.length > 0 && (
            <>
              <SectionLabel>
                {lang === "en" ? "Favorites" : "Избранное"}
              </SectionLabel>
              <div className="mb-5 flex flex-col gap-2">
                {favoriteFoods.map((food) => {
                  const pct = maxGroup(
                    productTotals(food, FODMAP_REFERENCE_GRAMS),
                  ).val;
                  return (
                    <ProductRow
                      key={food.id}
                      id={food.id}
                      categoryId={food.category}
                      name={foodName(food, lang)}
                      sub={
                        lang === "en"
                          ? `Per ${FODMAP_REFERENCE_GRAMS} g`
                          : `На ${FODMAP_REFERENCE_GRAMS} г`
                      }
                      pct={pct}
                      lang={lang}
                    />
                  );
                })}
              </div>
            </>
          )}

          <SectionLabel>
            {lang === "en" ? "Categories" : "Категории"}
          </SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => {
              const count = FOODS.filter((f) => f.category === cat.id).length;
              return (
                <Link key={cat.id} href={`/catalog/${cat.id}`}>
                  <Card className="border border-[var(--fm-line)] p-4">
                    <div className="mb-3.5 flex h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-[var(--fm-bone-2)]">
                      <CategoryIcon categoryId={cat.id} size={25} />
                    </div>
                    <div className="text-[15.5px] font-bold leading-tight text-[var(--fm-ink)]">
                      {categoryName(cat, lang)}
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-[var(--fm-ink-3)]">
                      {count}{" "}
                      {lang === "en" ? "foods" : "продуктов"}
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
