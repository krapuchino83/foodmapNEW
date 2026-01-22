import { motion } from "framer-motion";
import { Plus, Minus, ChefHat, Info, Trash2, Clock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

import { FOODS } from "@/data/foods";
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

const SLOTS: { key: MealSlot; label: string; emoji: string }[] = [
  { key: "breakfast", label: "Завтрак", emoji: "🍳" },
  { key: "lunch", label: "Обед", emoji: "🍲" },
  { key: "dinner", label: "Ужин", emoji: "🍛" },
  { key: "snack", label: "Перекус", emoji: "🍎" },
];

const SLOT_LABEL: Record<MealSlot, string> = {
  breakfast: "Завтрак",
  lunch: "Обед",
  dinner: "Ужин",
  snack: "Перекус",
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function calculateScore(limit: number | undefined, portion: number) {
  if (!limit || limit <= 0) return 0;
  return portion / limit;
}

function statusColorHex(score: number) {
  if (score <= 1.0) return "#22c55e";
  if (score <= 1.4) return "#facc15";
  return "#ef4444";
}

function statusText(score: number) {
  if (score <= 1.0) return "Низкий";
  if (score <= 1.4) return "Средний";
  return "Высокий";
}

function chipTone(score: number) {
  if (score <= 0) return "none" as const;
  if (score <= 1.0) return "green" as const;
  if (score <= 1.4) return "yellow" as const;
  return "red" as const;
}

function chipClass(score: number) {
  const tone = chipTone(score);
  if (tone === "green")
    return "bg-green-50 text-green-700 border border-green-100";
  if (tone === "yellow")
    return "bg-yellow-50 text-yellow-800 border border-yellow-200";
  if (tone === "red") return "bg-red-50 text-red-600 border border-red-100";
  return "bg-slate-50 text-slate-500 border border-slate-100";
}

function ringClass(score: number) {
  const tone = chipTone(score);
  if (tone === "green") return "ring-2 ring-green-200";
  if (tone === "yellow") return "ring-2 ring-yellow-200";
  if (tone === "red") return "ring-2 ring-red-200";
  return "ring-2 ring-slate-200";
}

function groupLabel(key: GroupKey) {
  return GROUPS.find((g) => g.key === key)?.label ?? key;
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
  const [, setLocation] = useLocation();

  const [slot, setSlot] = useState<MealSlot>(() => getActiveSlot());
  const [dateISO, setDateISO] = useState<string>(() => getActiveDate());
  const [items, setItems] = useState<MealItem[]>([]);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const [focusGroup, setFocusGroup] = useState<GroupKey | null>(null);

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

  // totals = сумма (portion / limit) по каждой группе
  const totals = useMemo(() => {
    const t = {} as Record<GroupKey, number>;
    for (const g of GROUPS) t[g.key] = 0;

    for (const row of ingredients) {
      for (const g of GROUPS) {
        t[g.key] += calculateScore(row.food.limits?.[g.key], row.portion);
      }
    }
    return t;
  }, [ingredients]);

  const focusMealTotal = useMemo(() => {
    if (!focusGroup) return 0;
    return totals[focusGroup] ?? 0;
  }, [focusGroup, totals]);

  const topSources = useMemo(() => {
    if (!focusGroup) return [];
    if (focusMealTotal <= 0.0001) return [];

    return ingredients
      .map(({ food, portion }) => ({
        id: food.id as string,
        name: food.name as string,
        image: food.image as string,
        portion: portion as number,
        score: calculateScore(food.limits?.[focusGroup], portion),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [focusGroup, focusMealTotal, ingredients]);

  // Данные для "итога" (показываем ВСЕ группы, не только один "главный риск")
  const { maxScore, groupStats, overflowStats } = useMemo(() => {
    const stats = GROUPS.map((g) => ({
      key: g.key,
      label: g.label,
      score: totals[g.key] ?? 0,
    }));

    const max = Math.max(0, ...stats.map((s) => s.score));

    const over = stats
      .filter((s) => s.score > 1.0)
      .sort((a, b) => b.score - a.score);

    return { maxScore: max, groupStats: stats, overflowStats: over };
  }, [totals]);

  const badgeColor = statusColorHex(maxScore);

  const focusEnabled = focusGroup != null && focusMealTotal > 0.0001;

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

  const lastEaten = getLastEatenTime(dateISO);
  const msAgo = lastEaten ? nowTick - lastEaten : null;

  const targetMin = 180;
  const hardMin = 240;

  const elapsedMin = msAgo ? Math.floor(msAgo / 60000) : 0;
  const progress = clamp(elapsedMin / targetMin, 0, 1);

  const pauseStatus = !msAgo
    ? { text: "Не отмечено", color: "#94a3b8" }
    : elapsedMin >= hardMin
      ? { text: "Ок, можно спокойно", color: "#22c55e" }
      : elapsedMin >= targetMin
        ? { text: "Уже можно", color: "#84cc16" }
        : { text: "Лучше подождать", color: "#f59e0b" };

  return (
    <div className="min-h-full flex flex-col px-6 pt-6 pb-[160px] bg-[#FBF9F6]">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-display font-bold flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
            <ChefHat size={22} />
          </div>
          Конструктор
        </h1>

        <div className="flex items-center gap-2">
          <button
            onClick={onClearThisMeal}
            className="text-muted-foreground hover:bg-white p-2 rounded-xl transition-colors border border-white shadow-sm"
            title="Очистить текущий прием"
          >
            <Trash2 size={18} />
          </button>
          <button
            className="text-primary hover:bg-orange-50 p-2 rounded-xl transition-colors"
            title="Инфо"
          >
            <Info size={20} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-[22px] p-3 border border-white shadow-sm mb-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {SLOTS.map((s) => {
            const active = s.key === slot;
            return (
              <button
                key={s.key}
                onClick={() => onPickSlot(s.key)}
                className={
                  active
                    ? "px-4 py-2 rounded-2xl bg-[#1A1A1A] text-white font-extrabold text-xs flex items-center gap-2 border-2 border-[#1A1A1A]"
                    : "px-4 py-2 rounded-2xl bg-white text-[#1A1A1A] font-extrabold text-xs flex items-center gap-2 border-2 border-slate-200"
                }
              >
                <span className="text-base">{s.emoji}</span>
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2 text-[11px] font-bold text-muted-foreground">
          Сейчас: <span className="text-[#1A1A1A]">{SLOT_LABEL[slot]}</span> •{" "}
          {dateISO}
        </div>
      </div>

      {/* Pause timer card */}
      <div className="bg-white rounded-[22px] p-4 border border-white shadow-sm mb-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Clock size={18} className="text-slate-600" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#1A1A1A]">
                Пауза между приёмами
              </div>
              <div className="text-xs text-muted-foreground font-bold mt-0.5">
                Ориентир: 2-3ч, осторожнее: 3-4ч
              </div>
            </div>
          </div>

          <div className="text-right">
            <div
              className="text-xs font-extrabold"
              style={{ color: pauseStatus.color }}
            >
              {pauseStatus.text}
            </div>
            <div className="text-[11px] text-muted-foreground font-bold mt-0.5">
              {lastEaten
                ? `Последний: ${formatClock(lastEaten)} • ${formatAgo(msAgo!)}`
                : 'Нажми "Отметить сейчас"'}
            </div>
          </div>
        </div>

        <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.round(progress * 100)}%`,
              backgroundColor: pauseStatus.color,
            }}
          />
        </div>

        <div className="mt-3 flex gap-2">
          <button
            onClick={() => setLastEatenTimeNow(dateISO)}
            className="flex-1 h-10 rounded-2xl bg-[#1A1A1A] text-white font-extrabold text-xs shadow-sm active:scale-95 transition-transform"
          >
            Отметить прием сейчас
          </button>
          <button
            onClick={() => setLocation("/catalog")}
            className="flex-1 h-10 rounded-2xl bg-white border-2 border-slate-200 text-[#1A1A1A] font-extrabold text-xs active:scale-95 transition-transform"
          >
            Добавить продукты
          </button>
        </div>
      </div>

      {/* Visual Bowl & Result Card */}
      <div className="relative mb-10 flex flex-col items-center">
        <div className="absolute top-0 opacity-10 pointer-events-none scale-75 select-none grayscale blur-[1px]">
          <span className="text-[180px]">🥣</span>
        </div>

        <div className="bg-white px-8 py-6 rounded-[40px] shadow-soft border border-white flex flex-col items-center min-w-[300px] z-20 relative">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-extrabold mb-2 bg-secondary/10 px-3 py-1 rounded-full">
            Итог по FODMAP (текущий прием)
          </span>

          <div
            className="text-4xl font-display font-black mb-4 flex items-baseline gap-2"
            style={{ color: badgeColor }}
          >
            {statusText(maxScore)}
            <span className="text-base text-muted-foreground font-bold">
              x{maxScore.toFixed(2)}
            </span>
          </div>

          {/* Сводка по ВСЕМ сахарам/группам за приём */}
          <div className="flex flex-wrap justify-center gap-2 mt-2">
            {groupStats.map((g) => {
              const active = focusGroup === g.key;
              return (
                <button
                  type="button"
                  key={g.key}
                  onClick={() =>
                    setFocusGroup((cur) => (cur === g.key ? null : g.key))
                  }
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${chipClass(
                    g.score,
                  )} ${active ? "ring-2 ring-black/10 scale-105 shadow-sm" : ""}`}
                  title={
                    g.score > 1
                      ? `Перелёт: ${g.label}`
                      : g.score > 0
                        ? `${g.label} в норме`
                        : `${g.label}: нет данных/0`
                  }
                >
                  {g.label}
                  <span className="opacity-60 text-[10px]">
                    x{g.score.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>

          {focusGroup && (
            <div className="mt-4 w-full bg-secondary/5 rounded-2xl p-4">
              <div className="text-xs font-bold text-slate-600 mb-2 flex justify-between items-center">
                <span>
                  Фокус:{" "}
                  <span className="text-[#1A1A1A] text-sm">{groupLabel(focusGroup)}</span>
                  <span className="ml-2 text-slate-400">
                    x{focusMealTotal.toFixed(2)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setFocusGroup(null)}
                  className="text-[10px] font-bold text-slate-500 hover:text-slate-700 bg-white px-2 py-1 rounded-lg border border-slate-100 shadow-sm"
                >
                  сбросить
                </button>
              </div>

              {focusMealTotal <= 0.0001 ? (
                <div className="text-xs font-bold text-slate-400 text-center py-2">
                  В этом приёме почти нет {groupLabel(focusGroup)}.
                </div>
              ) : topSources.length > 0 ? (
                <div className="w-full">
                  <div className="text-[10px] font-extrabold text-muted-foreground mb-2 uppercase tracking-wide">
                    Топ источники
                  </div>

                  <div className="flex flex-col gap-2">
                    {topSources.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between gap-3 bg-white border border-slate-100 rounded-xl px-3 py-2 shadow-sm"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg">{s.image}</span>
                          <span className="truncate text-xs font-bold text-[#1A1A1A]">
                            {s.name}
                          </span>
                        </div>

                        <span
                          className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold ${chipClass(
                            s.score,
                          )}`}
                        >
                          x{s.score.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {overflowStats.length > 0 && (
            <div className="mt-4 text-xs font-bold text-red-500 bg-red-50 px-3 py-2 rounded-xl border border-red-100 w-full text-center">
              Перелёт:{" "}
              {overflowStats
                .slice(0, 3)
                .map((x) => x.label)
                .join(", ")}
              {overflowStats.length > 3
                ? ` + ещё ${overflowStats.length - 3}`
                : ""}
            </div>
          )}
        </div>
      </div>

      {/* Ingredients */}
      <div className="space-y-5">
        <div className="flex justify-between items-center px-2 mb-2">
          <h3 className="font-bold text-lg text-[#1A1A1A]">
            Ингредиенты
          </h3>
          <span className="text-xs font-bold text-primary bg-orange-50 px-3 py-1.5 rounded-xl">
            {ingredients.length} добавлено
          </span>
        </div>

        {ingredients.length === 0 && (
          <div className="bg-white rounded-[28px] p-6 border border-white shadow-sm text-center text-sm text-muted-foreground">
            Пусто. Открой продукт в каталоге и нажми "Добавить в прием".
          </div>
        )}

        {ingredients.map(({ food, portion }) => {
          const stepFromFood =
            food.stepPortion ??
            food.portionStep ??
            food.step ??
            food.portion_step;

          const limits = GROUPS.map((g) => Number(food.limits?.[g.key])).filter(
            (n) => Number.isFinite(n) && n > 0,
          ) as number[];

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
            focusEnabled && focusGroup
              ? calculateScore(food.limits?.[focusGroup], portion)
              : null;

          const focusRing = focusScore == null ? "" : ringClass(focusScore);
          const focusFade =
            focusScore != null && focusScore <= 0 ? "opacity-60" : "";

          return (
            <motion.div
              key={food.id}
              layout
              className={`bg-white p-5 rounded-[28px] shadow-sm border border-white flex flex-col gap-3 group hover:shadow-md transition-all ${focusRing} ${focusFade}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
                    {food.image}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[#1A1A1A] text-sm leading-snug break-words pr-2">
                      {food.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-bold text-muted-foreground">
                        {portion}г
                      </span>
                      <div className="w-1 h-1 rounded-full bg-slate-200" />
                      <button
                        onClick={() => {
                          removeMealItem(food.id, slot, dateISO);
                          setItems(getMeal(slot, dateISO));
                        }}
                        className="text-[10px] font-bold text-red-500 hover:bg-red-50 px-2 py-1 rounded-lg"
                      >
                        удалить
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-[#FBF9F6] rounded-2xl p-1.5 border border-white shadow-inner shrink-0">
                  <button
                    onClick={() => dec(food.id, portion, step)}
                    className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#1A1A1A] hover:bg-orange-50 active:scale-90 transition-all border border-white"
                  >
                    <Minus size={14} />
                  </button>

                  <span className="text-sm font-black w-12 text-center text-[#1A1A1A]">
                    {portion}
                  </span>

                  <button
                    onClick={() => inc(food.id, portion, step, max)}
                    className="w-8 h-8 rounded-xl bg-primary text-white shadow-md flex items-center justify-center hover:bg-orange-600 active:scale-90 transition-all"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {focusEnabled && focusScore != null && focusScore > 0 && (
                <div className="flex justify-end">
                  <div
                    className={`inline-flex px-2 py-1 rounded-lg text-[10px] font-bold items-center gap-1 ${chipClass(
                      focusScore ?? 0,
                    )}`}
                  >
                    {groupLabel(focusGroup)}
                    <span className="opacity-60 text-[8px]">
                      x{(focusScore ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}

        <button
          onClick={() => setLocation("/catalog")}
          className="w-full py-5 rounded-[28px] border-2 border-dashed border-primary/20 bg-white/60 text-primary font-extrabold text-sm hover:bg-primary/5 hover:border-primary/40 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Добавить продукты
        </button>
      </div>
    </div>
  );
}
