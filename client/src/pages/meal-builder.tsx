import { motion } from "framer-motion";
import {
  Plus,
  Minus,
  ChefHat,
  Info,
  Trash2,
  Clock,
  ChevronDown,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

import { FOODS } from "@/data/foods";
import { useLang, foodName, t } from "@/lib/i18n";
import {
  MealItem,
  MealSlot,
  clearMeal,
  getActiveDate,
  getActiveSlot,
  getMeal,
  removeMealItem,
  setActiveSlot,
  updateMealItem,
  getLastEatenTime,
  setLastEatenTimeNow,
} from "@/lib/meal-storage";

const GROUPS = [
  { key: "fructans", label: "Fructans" },
  { key: "gos", label: "GOS" },
  { key: "lactose", label: "Lactose" },
  { key: "fructose", label: "Fructose" },
  { key: "sorbitol", label: "Sorbitol" },
  { key: "mannitol", label: "Mannitol" },
] as const;

type GroupKey = (typeof GROUPS)[number]["key"];
type FocusKey = GroupKey | "none";

const SLOTS: { key: MealSlot; label: string; emoji: string }[] = [
  { key: "breakfast", label: "Завтрак", emoji: "🍳" },
  { key: "lunch", label: "Обед", emoji: "🍲" },
  { key: "dinner", label: "Ужин", emoji: "🍛" },
  { key: "snack", label: "Перекус", emoji: "🍎" },
];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function calculateScore(limitPct: number | undefined, portion: number, testedServe: number) {
  if (!limitPct || limitPct <= 0 || !testedServe || testedServe <= 0) return 0;
  return (portion / testedServe) * limitPct / 100;
}

function statusColor(score: number) {
  if (score <= 1.0) return "#22c55e";
  if (score <= 1.4) return "#f59e0b";
  return "#ef4444";
}

function chipClass(score: number) {
  if (score <= 0) return "bg-slate-50 text-slate-500 border-slate-100";
  if (score <= 1.0) return "bg-green-50 text-green-700 border-green-100";
  if (score <= 1.4) return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-red-50 text-red-600 border-red-100";
}

function formatAgo(msAgo: number) {
  const totalMin = Math.max(0, Math.floor(msAgo / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h <= 0) return `${m}м назад`;
  return `${h}ч ${m}м назад`;
}

function formatClock(ts: number) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function MealBuilderScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();

  const [slot, setSlot] = useState<MealSlot>(() => getActiveSlot());
  const [dateISO, setDateISO] = useState<string>(() => getActiveDate());
  const [items, setItems] = useState<MealItem[]>([]);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [focus, setFocus] = useState<FocusKey>("none");

  function reload() {
    const d = getActiveDate();
    const s = getActiveSlot();
    setDateISO(d);
    setSlot(s);
    setItems(getMeal(s, d));
  }

  useEffect(() => {
    reload();
    const onUpdate = () => reload();
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  function onPickSlot(next: MealSlot) {
    setActiveSlot(next);
    const d = getActiveDate();
    setSlot(next);
    setDateISO(d);
    setItems(getMeal(next, d));
  }

  const ingredients = useMemo(() => {
    return items
      .map((it) => {
        const food: any = FOODS.find((f: any) => f.id === it.foodId);
        if (!food) return null;
        return { food, portion: it.portion };
      })
      .filter(Boolean) as { food: any; portion: number }[];
  }, [items]);

  const totals = useMemo(() => {
    const t = {} as Record<GroupKey, number>;
    for (const g of GROUPS) t[g.key] = 0;

    for (const row of ingredients) {
      for (const g of GROUPS) {
        t[g.key] += calculateScore(row.food?.limits?.[g.key], row.portion, row.food?.defaultPortion);
      }
    }
    return t;
  }, [ingredients]);

  const { maxScore, topRisks } = useMemo(() => {
    const stats = GROUPS.map((g) => ({
      key: g.key,
      label: g.label,
      score: totals[g.key] ?? 0,
    })).filter((x) => x.score > 0);

    const over = stats
      .filter((x) => x.score > 1.0)
      .sort((a, b) => b.score - a.score);

    const max = Math.max(0, ...GROUPS.map((g) => totals[g.key] ?? 0));

    return {
      maxScore: max,
      topRisks: (over.length
        ? over
        : stats.sort((a, b) => b.score - a.score)
      ).slice(0, 2),
    };
  }, [totals]);

  const lastEaten = getLastEatenTime(dateISO);
  const msAgo = lastEaten ? nowTick - lastEaten : null;

  // ориентиры паузы (минуты)
  const targetMin = 180;
  const hardMin = 240;
  const elapsedMin = msAgo ? Math.floor(msAgo / 60000) : 0;
  const pauseProgress = clamp(elapsedMin / targetMin, 0, 1);

  const pauseStatus = !msAgo
    ? { text: t("notMarked", lang), color: "#94a3b8" }
    : elapsedMin >= hardMin
      ? { text: t("ok", lang), color: "#22c55e" }
      : elapsedMin >= targetMin
        ? { text: t("canEat", lang), color: "#84cc16" }
        : { text: t("wait", lang), color: "#f59e0b" };

  function inc(foodId: string, current: number, step: number, max: number) {
    const next = clamp(current + step, 0, max);
    updateMealItem(foodId, next, slot, dateISO);
    setItems(getMeal(slot, dateISO));
  }

  function dec(foodId: string, current: number, step: number) {
    const next = clamp(current - step, 0, 99999);
    if (next <= 0) removeMealItem(foodId, slot, dateISO);
    else updateMealItem(foodId, next, slot, dateISO);
    setItems(getMeal(slot, dateISO));
  }

  function onClearThisMeal() {
    clearMeal(slot, dateISO);
    setItems([]);
  }

  const accent = "#FB923C"; // мягкий оранжевый как на главной

  return (
    <div className="min-h-full bg-[#F6F6F7] px-5 pt-5 pb-24">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
            aria-hidden
          >
            <ChefHat size={20} style={{ color: accent }} />
          </div>

          <div>
            <div className="text-lg font-semibold text-slate-900 leading-tight">
              {t("constructor", lang)}
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-1">
              {t(slot, lang)} • {dateISO}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onClearThisMeal}
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform"
            title="Очистить текущий приём"
          >
            <Trash2 size={18} />
          </button>
          <button
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform"
            title="Инфо"
          >
            <Info size={18} />
          </button>
        </div>
      </div>

      {/* Slot tabs */}
      <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-2 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {SLOTS.map((s) => {
            const active = s.key === slot;
            return (
              <button
                key={s.key}
                onClick={() => onPickSlot(s.key)}
                className={
                  active
                    ? "px-4 py-2 rounded-2xl text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap shadow-sm"
                    : "px-4 py-2 rounded-2xl bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-2 border border-slate-200 whitespace-nowrap"
                }
                style={active ? { backgroundColor: accent } : undefined}
              >
                <span className="text-sm">{s.emoji}</span>
                {t(s.key, lang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
              {t("fodmapTotal", lang)}
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <div
                className="text-2xl font-semibold"
                style={{ color: statusColor(maxScore) }}
              >
                {t(
                  maxScore <= 1.0
                    ? "lowRisk"
                    : maxScore <= 1.4
                      ? "medium"
                      : "highRisk",
                  lang,
                )}
              </div>
              <div className="text-sm font-semibold text-slate-500">
                {Math.round(maxScore * 100)}%
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {topRisks.length ? (
                topRisks.map((r) => (
                  <div
                    key={r.key}
                    className={`px-2 py-1 rounded-xl text-[10px] font-medium border ${chipClass(
                      r.score,
                    )}`}
                    title={r.label}
                  >
                    {r.label}{" "}
                    <span className="opacity-60">{Math.round(r.score * 100)}%</span>
                  </div>
                ))
              ) : (
                <div className="px-2 py-1 rounded-xl text-[10px] font-medium border bg-green-50 text-green-700 border-green-100">
                  {t("noRisks", lang)}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setLocation("/catalog")}
            className="h-10 px-4 rounded-2xl text-white text-xs font-semibold flex items-center gap-2 active:scale-95 transition-transform shadow-sm"
            style={{ backgroundColor: accent }}
          >
            <Plus size={16} />
            {t("products", lang)}
          </button>
        </div>

        {/* Advanced (collapsed) */}
        <details className="mt-4 group">
          <summary className="cursor-pointer list-none flex items-center justify-between text-xs font-semibold text-slate-600 select-none">
            <span className="flex items-center gap-2">
              <ChevronDown
                size={16}
                className="transition-transform group-open:rotate-180"
              />
              {t("detailsAndFocus", lang)}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              {t("optional", lang)}
            </span>
          </summary>

          <div className="mt-4 space-y-4">
            {/* All groups chips */}
            <div className="flex flex-wrap gap-2">
              {GROUPS.map((g) => {
                const v = totals[g.key] ?? 0;
                return (
                  <div
                    key={g.key}
                    className={`px-2 py-1 rounded-xl text-[10px] font-medium border ${chipClass(
                      v,
                    )}`}
                    title={g.label}
                  >
                    {g.label}{" "}
                    <span className="opacity-60">{Math.round(v * 100)}%</span>
                  </div>
                );
              })}
            </div>

            {/* Focus selector */}
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-semibold text-slate-600">
                {t("focus", lang)}
              </div>
              <select
                value={focus}
                onChange={(e) => setFocus(e.target.value as FocusKey)}
                className="h-10 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800"
              >
                <option value="none">{t("none", lang)}</option>
                {GROUPS.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Pause */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                    <Clock size={16} className="text-slate-700" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800">
                      {t("pauseBetween", lang)}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                      {t("pauseHint", lang)}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className="text-xs font-semibold"
                    style={{ color: pauseStatus.color }}
                  >
                    {pauseStatus.text}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                    {lastEaten
                      ? `Последний: ${formatClock(lastEaten)} • ${formatAgo(msAgo!)}`
                      : 'Нажми "Отметить"'}
                  </div>
                </div>
              </div>

              <div className="mt-3 h-2 w-full bg-white rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(pauseProgress * 100)}%`,
                    backgroundColor: pauseStatus.color,
                  }}
                />
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setLastEatenTimeNow(dateISO)}
                  className="flex-1 h-10 rounded-2xl text-white text-xs font-semibold active:scale-95 transition-transform"
                  style={{ backgroundColor: accent }}
                >
                  {t("mark", lang)}
                </button>
                <button
                  onClick={() => setLocation("/protocol")}
                  className="flex-1 h-10 rounded-2xl bg-white border border-slate-200 text-slate-800 text-xs font-semibold active:scale-95 transition-transform"
                >
                  {t("protocolDay", lang)}
                </button>
              </div>
            </div>
          </div>
        </details>
      </div>

      {/* Ingredients */}
      <div className="mt-5">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            {t("ingredients", lang)}
          </div>
          <div className="text-xs font-medium text-slate-500">
            {ingredients.length} {t("pcs", lang)}
          </div>
        </div>

        <div className="mt-3 space-y-3">
          {ingredients.length === 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 text-sm font-medium text-slate-500 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
              {t("emptyMeal", lang)}
            </div>
          )}

          {ingredients.map(({ food, portion }) => {
            const stepFromFood =
              food.stepPortion ??
              food.portionStep ??
              food.step ??
              food.portion_step;

            const limits = GROUPS.map((g) =>
              Number(food.limits?.[g.key]),
            ).filter((n) => Number.isFinite(n) && n > 0) as number[];

            const minLimit = limits.length ? Math.min(...limits) : null;
            const heuristicStep =
              minLimit == null
                ? 10
                : minLimit <= 10
                  ? 1
                  : minLimit <= 50
                    ? 5
                    : 10;

            const step = stepFromFood ?? heuristicStep;
            const max =
              food.maxPortion ??
              food.portionMax ??
              food.max ??
              food.portion_max ??
              500;

            const focusScore =
              focus === "none"
                ? null
                : calculateScore(food.limits?.[focus], portion, food.defaultPortion);

            return (
              <motion.div
                key={food.id}
                layout
                className="bg-white rounded-3xl border border-slate-200 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                      {food.image}
                    </div>

                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 text-sm truncate">
                        {foodName(food, lang)}
                      </div>

                      <div className="mt-1 flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-medium text-slate-500">
                          {portion}г
                        </span>

                        <button
                          onClick={() => {
                            removeMealItem(food.id, slot, dateISO);
                            setItems(getMeal(slot, dateISO));
                          }}
                          className="text-[11px] font-semibold text-red-600 hover:bg-red-50 px-2 py-1 rounded-xl"
                        >
                          {t("remove", lang)}
                        </button>

                        {focusScore != null && (
                          <span
                            className={`text-[10px] font-semibold px-2 py-1 rounded-xl border ${chipClass(
                              focusScore,
                            )}`}
                            title={t("focus", lang)}
                          >
                            {focus.toUpperCase()} {Math.round(focusScore * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-2xl bg-slate-50 border border-slate-200 p-1.5 shrink-0">
                    <button
                      onClick={() => dec(food.id, portion, step)}
                      className="w-9 h-9 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-900 active:scale-95 transition-transform"
                      title={`- ${step}г`}
                    >
                      <Minus size={14} />
                    </button>

                    <div className="w-12 text-center font-semibold text-slate-900">
                      {portion}
                    </div>

                    <button
                      onClick={() => inc(food.id, portion, step, max)}
                      className="w-9 h-9 rounded-2xl text-white flex items-center justify-center active:scale-95 transition-transform"
                      style={{ backgroundColor: accent }}
                      title={`+ ${step}г`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}

          <button
            onClick={() => setLocation("/catalog")}
            className="w-full py-4 rounded-3xl border-2 border-dashed border-slate-300 bg-white text-slate-800 font-semibold text-sm active:scale-[0.99] transition-transform flex items-center justify-center gap-2"
          >
            <Plus size={18} style={{ color: accent }} />
            {t("addProducts", lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
