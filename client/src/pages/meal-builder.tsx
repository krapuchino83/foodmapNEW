import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  Card,
  FmButton,
  LoadBar,
  MealHeader,
  SectionLabel,
  TopBar,
} from "@/components/foodmap/ui";
import { FmIcon, FoodIcon } from "@/components/foodmap/icons";
import { GramSlider } from "@/components/foodmap/gram-slider";
import { FOODS } from "@/data/foods";
import {
  FODMAP_GROUPS,
  FODMAP_REFERENCE_GRAMS,
  loadPct,
  maxGroup,
  MEAL_SLOTS,
  statusOf,
  STATUS_META,
  totalsForItems,
} from "@/lib/fodmap-engine";
import {
  clearMeal,
  getActiveDate,
  getActiveSlot,
  getMeal,
  removeMealItem,
  setActiveSlot,
  updateMealItem,
  type MealItem,
  type MealSlot,
} from "@/lib/meal-storage";
import { useLang, foodName } from "@/lib/i18n";
import { pickMax, pickSliderStep, pickStep, snapPortion } from "@/lib/portion-utils";

export default function MealBuilderScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const [slot, setSlot] = useState<MealSlot>(() => getActiveSlot());
  const [dateISO] = useState(() => getActiveDate());
  const [items, setItems] = useState<MealItem[]>([]);
  const [openBreakdown, setOpenBreakdown] = useState(true);

  function reload() {
    const s = getActiveSlot();
    setSlot(s);
    setItems(getMeal(s, dateISO));
  }

  useEffect(() => {
    reload();
    const onUpdate = () => reload();
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, [dateISO]);

  function onPickSlot(next: MealSlot) {
    setActiveSlot(next);
    setSlot(next);
    setItems(getMeal(next, dateISO));
  }

  const totals = useMemo(() => totalsForItems(items), [items]);
  const peak = maxGroup(totals);

  return (
    <div className="fade-in px-[18px] pb-24 pt-2">
      <TopBar
        title={
          MEAL_SLOTS.find((m) => m.key === slot)
            ? lang === "en"
              ? MEAL_SLOTS.find((m) => m.key === slot)!.en
              : MEAL_SLOTS.find((m) => m.key === slot)!.ru
            : slot
        }
        sub={MEAL_SLOTS.find((m) => m.key === slot)?.time}
        onBack={() => setLocation("/")}
      />

      <div className="mb-3 flex gap-1 overflow-x-auto rounded-[14px] bg-[var(--fm-bone-2)] p-1 no-scrollbar">
        {MEAL_SLOTS.map((s) => {
          const active = s.key === slot;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onPickSlot(s.key)}
              className={
                active
                  ? "whitespace-nowrap rounded-[11px] bg-[var(--fm-paper)] px-3 py-2 text-[13px] font-bold text-[var(--fm-ink)] shadow-[var(--fm-shadow)]"
                  : "whitespace-nowrap rounded-[11px] px-3 py-2 text-[13px] font-bold text-[var(--fm-ink-3)]"
              }
            >
              {lang === "en" ? s.en : s.ru}
            </button>
          );
        })}
      </div>

      {items.length > 0 && (
        <div className="mb-3.5" data-tour="meal-status">
          <MealHeader totals={totals} lang={lang} />
        </div>
      )}

      {items.length > 0 && (
        <Card className="mb-[18px] overflow-hidden border border-[var(--fm-line)] p-0">
          <button
            type="button"
            onClick={() => setOpenBreakdown(!openBreakdown)}
            className="flex w-full items-center justify-between px-[18px] py-4"
          >
            <span className="text-[15px] font-bold text-[var(--fm-ink)]">
              {lang === "en" ? "6 FODMAP loads" : "6 показателей FODMAP"}
            </span>
            <div className="flex items-center gap-2">
              {peak.val > 100 && (
                <span
                  className="text-[12.5px] font-bold"
                  style={{ color: STATUS_META[statusOf(peak.val)].color }}
                >
                  {lang === "en" ? "Culprit" : "Виновник"}:{" "}
                  {FODMAP_GROUPS.find((g) => g.key === peak.key)?.[
                    lang === "en" ? "en" : "ru"
                  ]}
                </span>
              )}
              <FmIcon
                name="chevD"
                size={20}
                stroke="var(--fm-ink-3)"
                className={`transition-transform ${openBreakdown ? "rotate-180" : ""}`}
              />
            </div>
          </button>
          {openBreakdown && (
            <div className="flex flex-col gap-3 px-[18px] pb-[18px]">
              {FODMAP_GROUPS.map((g) => (
                <LoadBar
                  key={g.key}
                  label={lang === "en" ? g.en : g.ru}
                  pct={totals[g.key]}
                  culprit={g.key === peak.key && peak.val > 100}
                />
              ))}
            </div>
          )}
        </Card>
      )}

      <SectionLabel>{lang === "en" ? "Foods" : "Продукты"}</SectionLabel>
      <div className="mb-[18px] flex flex-col gap-3">
        {items.length === 0 && (
          <div className="rounded-[var(--fm-r-card)] border border-dashed border-[var(--fm-line-2)] bg-[var(--fm-paper)] px-5 py-[34px] text-center text-[15px] text-[var(--fm-ink-3)]">
            {lang === "en"
              ? "Empty so far. Add your first food."
              : "Пока пусто. Добавьте первый продукт."}
          </div>
        )}

        {items.map((item) => {
          const food = FOODS.find((f) => f.id === item.foodId);
          if (!food) return null;
          const step = pickStep(food);
          const sliderStep = pickSliderStep(food);
          const max = pickMax(food);
          const itemPeak = maxGroup(
            Object.fromEntries(
              FODMAP_GROUPS.map((g) => [
                g.key,
                loadPct(
                  food.limits[g.key],
                  item.portion,
                  FODMAP_REFERENCE_GRAMS,
                ),
              ]),
            ) as Record<(typeof FODMAP_GROUPS)[number]["key"], number>,
          );
          return (
            <Card key={item.foodId} className="border border-[var(--fm-line)]">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fm-bone-2)]">
                    <FoodIcon categoryId={food.category} size={22} />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-base font-bold text-[var(--fm-ink)]">
                      {foodName(food, lang)}
                    </div>
                    <div className="text-[12.5px] text-[var(--fm-ink-3)]">
                      {FODMAP_GROUPS.find((g) => g.key === itemPeak.key)?.[
                        lang === "en" ? "en" : "ru"
                      ]}{" "}
                      {Math.round(itemPeak.val)}%
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeMealItem(item.foodId, slot, dateISO);
                    setItems(getMeal(slot, dateISO));
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--fm-bone-2)]"
                >
                  <FmIcon name="x" size={17} stroke="var(--fm-ink-3)" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--fm-ink-2)]">
                  {lang === "en" ? "portion" : "порция"}
                </span>
                <span className="tnum font-display text-[26px] font-bold text-[var(--fm-ink)]">
                  {item.portion}
                  <span className="ml-1 text-sm text-[var(--fm-ink-3)]">г</span>
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = snapPortion(item.portion - step, step, 0, max);
                    if (next <= 0) removeMealItem(item.foodId, slot, dateISO);
                    else updateMealItem(item.foodId, next, slot, dateISO);
                    setItems(getMeal(slot, dateISO));
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)]"
                >
                  <FmIcon name="minus" size={14} stroke="var(--fm-ink)" sw={2} />
                </button>
                <GramSlider
                  value={item.portion}
                  min={0}
                  max={max}
                  step={sliderStep}
                  loadPct={itemPeak.val}
                  getLoadPct={(g) =>
                    maxGroup(
                      Object.fromEntries(
                        FODMAP_GROUPS.map((gr) => [
                          gr.key,
                          loadPct(
                            food.limits[gr.key],
                            g,
                            FODMAP_REFERENCE_GRAMS,
                          ),
                        ]),
                      ) as Record<
                        (typeof FODMAP_GROUPS)[number]["key"],
                        number
                      >,
                    ).val
                  }
                  onChange={(v) => {
                    if (v <= 0) removeMealItem(item.foodId, slot, dateISO);
                    else updateMealItem(item.foodId, v, slot, dateISO);
                    setItems(getMeal(slot, dateISO));
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    updateMealItem(
                      item.foodId,
                      snapPortion(item.portion + step, step, 0, max),
                      slot,
                      dateISO,
                    );
                    setItems(getMeal(slot, dateISO));
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[var(--fm-ink)] text-white"
                >
                  <FmIcon name="plus" size={14} stroke="#fff" sw={2} />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <FmButton
        full
        variant="secondary"
        onClick={() => setLocation("/catalog")}
      >
        <FmIcon name="plus" size={18} stroke="currentColor" sw={2} />
        {lang === "en" ? "Add a food" : "Добавить продукт"}
      </FmButton>

      {items.length > 0 && (
        <button
          type="button"
          onClick={() => {
            clearMeal(slot, dateISO);
            setItems([]);
          }}
          className="mt-4 w-full text-center text-sm font-semibold text-[var(--fm-ink-3)]"
        >
          {lang === "en" ? "Clear meal" : "Очистить приём"}
        </button>
      )}
    </div>
  );
}
