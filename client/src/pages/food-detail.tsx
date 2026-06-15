import { useEffect, useMemo, useRef, useState } from "react";
import { useDemoTour } from "@/context/demo-tour";
import { useLocation, useRoute } from "wouter";
import {
  Card,
  FmButton,
  StatusPill,
  TopBar,
} from "@/components/foodmap/ui";
import { MealPickerSheet } from "@/components/foodmap/meal-picker-sheet";
import { GramSlider } from "@/components/foodmap/gram-slider";
import { FodmapRings6 } from "@/components/foodmap/fodmap-ring";
import { FmIcon, FoodIcon } from "@/components/foodmap/icons";
import { FOODS, CATEGORIES } from "@/data/foods";
import { useFavorites } from "@/hooks/use-favorites";
import {
  FODMAP_GROUPS,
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
  const { stepId, advanceFromStep } = useDemoTour();
  const gramStepDone = useRef(false);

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
    gramStepDone.current = false;
  }, [food?.id]);

  function onPortionChange(next: number) {
    setPortion(next);
    if (stepId === "gram-slider" && !gramStepDone.current) {
      gramStepDone.current = true;
      advanceFromStep("gram-slider");
    }
  }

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
          <div className="flex items-center gap-2" data-tour="gram-slider">
            <button
              type="button"
              onClick={() =>
                onPortionChange(snapPortion(portion - step, step, 0, max))
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)]"
            >
              <FmIcon name="minus" size={16} stroke="var(--fm-ink)" sw={2} />
            </button>
            <GramSlider
              value={portion}
              min={0}
              max={max}
              step={sliderStep}
              loadPct={peak.val}
              getLoadPct={(g) => maxGroup(productTotals(food, g)).val}
              onChange={onPortionChange}
            />
            <button
              type="button"
              onClick={() =>
                onPortionChange(snapPortion(portion + step, step, 0, max))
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
        </Card>

        <Card className="mb-5 border border-[var(--fm-line)]">
          <div className="mb-[18px] text-center text-[13px] font-bold tracking-wide text-[var(--fm-ink-3)]">
            {lang === "en"
              ? "6 live FODMAP loads"
              : "6 показателей FODMAP в реальном времени"}
          </div>
          <FodmapRings6 pcts={pcts ?? { fructans: 0, gos: 0, lactose: 0, fructose: 0, sorbitol: 0, mannitol: 0 }} lang={lang} />
        </Card>

        <div data-tour="add-meal">
          <FmButton
            full
            loadPct={added ? 0 : peak.val}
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
