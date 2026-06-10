import { useEffect, useMemo, useState } from "react";
import { useLocation, useRoute } from "wouter";
import {
  Card,
  FmButton,
  StatusPill,
  TopBar,
} from "@/components/foodmap/ui";
import { MealPickerSheet } from "@/components/foodmap/meal-picker-sheet";
import { GramSlider } from "@/components/foodmap/gram-slider";
import { FmIcon, FoodIcon } from "@/components/foodmap/icons";
import { FOODS, CATEGORIES } from "@/data/foods";
import { useFavorites } from "@/hooks/use-favorites";
import {
  FODMAP_GROUPS,
  FODMAP_REFERENCE_GRAMS,
  maxGroup,
  productTotals,
  statusOf,
  STATUS_META,
} from "@/lib/fodmap-engine";
import {
  addToMeal,
  getActiveDate,
  setActiveSlot,
  type MealSlot,
} from "@/lib/meal-storage";
import { useLang, foodName, categoryName } from "@/lib/i18n";
import {
  computeDefaultPortion,
  pickMax,
  pickSliderStep,
  pickStep,
  snapPortion,
} from "@/lib/portion-utils";

export default function FoodDetailScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/food/:id");
  const food = FOODS.find((f) => f.id === params?.id);
  const category = CATEGORIES.find((c) => c.id === food?.category);
  const { isFavorite, toggleFavorite } = useFavorites();

  const step = food ? pickStep(food) : 10;
  const sliderStep = food ? pickSliderStep(food) : 1;
  const max = food ? pickMax(food) : 500;
  const defaultPortion = food ? computeDefaultPortion(food) : 100;

  const [portion, setPortion] = useState(defaultPortion);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (food) setPortion(computeDefaultPortion(food));
    setAdded(false);
  }, [food?.id]);

  const pcts = useMemo(
    () => (food ? productTotals(food, portion) : null),
    [food, portion],
  );
  const peak = pcts ? maxGroup(pcts) : { key: FODMAP_GROUPS[0].key, val: 0 };
  const st = statusOf(peak.val);
  const statusBg = STATUS_META[st].bg;
  const fav = food ? isFavorite(food.id) : false;

  if (!food) return <div className="p-6">Not Found</div>;

  function addToSlot(slot: MealSlot) {
    addToMeal(food!.id, portion, slot, getActiveDate());
    setActiveSlot(slot);
    setPickerOpen(false);
    setAdded(true);
    setTimeout(() => setLocation("/builder"), 480);
  }

  return (
    <div className="relative min-h-full bg-[var(--fm-bone)] pb-28">
      <div className="fade-in px-[18px] pb-3 pt-2">
        <TopBar
          title={category ? categoryName(category, lang) : foodName(food, lang)}
          onBack={() => setLocation(`/catalog/${food.category}`)}
          right={
            <button
              type="button"
              onClick={() => toggleFavorite(food.id)}
              className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[var(--fm-line)] bg-[var(--fm-paper)] shadow-[var(--fm-shadow)]"
              aria-label={lang === "en" ? "Favorite" : "Избранное"}
            >
              <FmIcon
                name="heart"
                size={21}
                stroke={fav ? "var(--fm-over)" : "var(--fm-ink-3)"}
                fill={fav ? "var(--fm-over)" : "none"}
              />
            </button>
          }
        />

        <div className="mb-5 flex items-center gap-4 px-1">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] transition-colors"
            style={{ background: statusBg }}
          >
            <FoodIcon
              categoryId={food.category}
              size={34}
              stroke={STATUS_META[st].color2}
            />
          </div>
          <div>
            <h1 className="font-display text-[25px] font-semibold leading-tight tracking-tight text-[var(--fm-ink)]">
              {foodName(food, lang)}
            </h1>
            <div className="mt-2">
              <StatusPill pct={peak.val} lang={lang} big />
            </div>
          </div>
        </div>

        <Card lift className="mb-4">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-[var(--fm-ink-2)]">
              {lang === "en" ? "grams" : "граммы"}
            </span>
            <span className="tnum font-display text-[26px] font-bold text-[var(--fm-ink)]">
              {portion}
              <span className="ml-1 text-sm text-[var(--fm-ink-3)]">г</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPortion((p) => snapPortion(p - step, step, 0, max))
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--fm-line)] bg-white"
            >
              <FmIcon name="minus" size={16} stroke="var(--fm-ink)" sw={2} />
            </button>
            <GramSlider
              value={portion}
              min={0}
              max={max}
              step={sliderStep}
              status={st}
              onChange={setPortion}
            />
            <button
              type="button"
              onClick={() =>
                setPortion((p) => snapPortion(p + step, step, 0, max))
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--fm-ink)] text-white"
            >
              <FmIcon name="plus" size={16} stroke="#fff" sw={2} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPortion(defaultPortion)}
            className="mt-2 text-[13px] font-semibold text-[var(--fm-ink-3)]"
          >
            {lang === "en" ? "Borderline serving (~101%)" : "Порция на грани (~101%)"}:{" "}
            {defaultPortion}
            {lang === "en" ? "g" : "г"}
          </button>
          <p className="mt-2 text-[12px] leading-snug text-[var(--fm-ink-3)]">
            {lang === "en"
              ? `Default grams put the strongest FODMAP group at the start of the yellow zone (~101%), based on ${FODMAP_REFERENCE_GRAMS} g Monash data.`
              : `Стартовые граммы — начало жёлтой зоны (~101% у главного сахара), расчёт от ${FODMAP_REFERENCE_GRAMS} г Monash.`}
          </p>
        </Card>

        <Card className="mb-5 border border-[var(--fm-line)]">
          <div className="mb-[18px] text-center text-[13px] font-bold tracking-wide text-[var(--fm-ink-3)]">
            {lang === "en"
              ? "6 live FODMAP loads"
              : "6 показателей FODMAP в реальном времени"}
          </div>
          <div className="grid grid-cols-3 justify-items-center gap-x-1.5 gap-y-[18px]">
            {FODMAP_GROUPS.map((g) => {
              const pct = pcts?.[g.key] ?? 0;
              const s = statusOf(pct);
              const col =
                s === "safe"
                  ? "var(--fm-safe)"
                  : s === "warn"
                    ? "var(--fm-warn-2)"
                    : "var(--fm-over)";
              return (
                <div
                  key={g.key}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className="tnum flex h-14 w-14 items-center justify-center rounded-full border-[7px] text-sm font-semibold"
                    style={{ borderColor: col, color: col }}
                  >
                    {Math.round(pct)}
                  </div>
                  <span className="text-center text-[12.5px] font-semibold text-[var(--fm-ink-2)]">
                    {lang === "en" ? g.en : g.ru}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <FmButton
          full
          status={added ? "safe" : st}
          disabled={added}
          onClick={() => setPickerOpen(true)}
        >
          {added ? (
            <>
              <FmIcon name="check" size={20} stroke="#fff" sw={2} />
              {lang === "en" ? "Added" : "Добавлено"}
            </>
          ) : (
            <>
              <FmIcon name="plus" size={20} stroke="currentColor" sw={2} />
              {lang === "en" ? "Add to a meal" : "Добавить в приём"}
            </>
          )}
        </FmButton>
      </div>

      <MealPickerSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addToSlot}
        lang={lang}
      />
    </div>
  );
}
