import {
  CheckCircle,
  Clock,
  Flame,
  Plus,
  Utensils,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

import { FOODS } from "@/data/foods";
import {
  MealSlot,
  getActiveDate,
  getMeal,
  setActiveDate,
  setActiveSlot,
  clearMeal,
  getTodayLocalISO,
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

const MEAL_STEPS: {
  slot: MealSlot;
  label: string;
  time: string;
  emoji: string;
}[] = [
  { slot: "breakfast", label: "Завтрак", time: "09:00", emoji: "🍳" },
  { slot: "lunch", label: "Обед", time: "13:00", emoji: "🍲" },
  { slot: "snack", label: "Перекус", time: "16:00", emoji: "🍎" },
  { slot: "dinner", label: "Ужин", time: "19:00", emoji: "🍛" },
];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// score = portion / greenLimit
function calculateScore(limit: number | undefined, portion: number) {
  if (!limit || limit <= 0) return 0;
  return portion / limit;
}

function statusText(score: number) {
  if (score <= 1.0) return "Низкий";
  if (score <= 1.4) return "Средний";
  return "Высокий";
}

function statusColorHex(score: number) {
  if (score <= 1.0) return "#22c55e";
  if (score <= 1.4) return "#facc15"; // жёлтый
  return "#ef4444";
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

function fmtDateRu(iso: string) {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${dt.getFullYear()}`;
}

function addDaysISO(iso: string, delta: number) {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function buildTotalsForItems(
  items: { food: any; portion: number }[],
): Record<GroupKey, number> {
  const t = {} as Record<GroupKey, number>;
  for (const g of GROUPS) t[g.key] = 0;

  for (const row of items) {
    for (const g of GROUPS) {
      t[g.key] += calculateScore(row.food?.limits?.[g.key], row.portion);
    }
  }
  return t;
}

function maxScoreFromTotals(totals: Record<GroupKey, number>) {
  let max = 0;
  for (const g of GROUPS) {
    const v = totals[g.key] ?? 0;
    if (v > max) max = v;
  }
  return max;
}

function topRisksFromTotals(totals: Record<GroupKey, number>) {
  const stats = GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    score: totals[g.key] ?? 0,
  })).filter((s) => s.score > 0);

  const over = stats
    .filter((s) => s.score > 1.0)
    .sort((a, b) => b.score - a.score);
  if (over.length > 0) return over.slice(0, 2);

  return stats.sort((a, b) => b.score - a.score).slice(0, 2);
}

export default function ProtocolScreen() {
  const [, setLocation] = useLocation();

  const [dateISO, setDateISOState] = useState<string>(() => getActiveDate());
  const [versionTick, setVersionTick] = useState<number>(() => Date.now());

  useEffect(() => {
    const onUpdate = () => {
      setDateISOState(getActiveDate());
      setVersionTick(Date.now());
    };
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, []);

  function setDate(date: string) {
    setActiveDate(date);
    setDateISOState(date);
    setVersionTick(Date.now());
  }

  function openSlot(slot: MealSlot) {
    setActiveSlot(slot);
    setLocation("/builder");
  }

  function clearThisDay() {
    clearMeal("breakfast", dateISO);
    clearMeal("lunch", dateISO);
    clearMeal("snack", dateISO);
    clearMeal("dinner", dateISO);
  }

  // По всем слотам дня
  const perSlot = useMemo(() => {
    return MEAL_STEPS.map((s) => {
      const raw = getMeal(s.slot, dateISO);
      const ingredients = raw
        .map((it) => {
          const food: any = FOODS.find((f: any) => f.id === it.foodId);
          if (!food) return null;
          return { food, portion: it.portion };
        })
        .filter(Boolean) as { food: any; portion: number }[];

      const totals = buildTotalsForItems(ingredients);
      const maxScore = maxScoreFromTotals(totals);
      const topRisks = topRisksFromTotals(totals);

      return { ...s, count: ingredients.length, totals, maxScore, topRisks };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateISO, versionTick]);

  const dayTotals = useMemo(() => {
    const all: { food: any; portion: number }[] = [];
    for (const s of perSlot) {
      const raw = getMeal(s.slot, dateISO);
      for (const it of raw) {
        const food: any = FOODS.find((f: any) => f.id === it.foodId);
        if (!food) continue;
        all.push({ food, portion: it.portion });
      }
    }
    return buildTotalsForItems(all);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateISO, versionTick]);

  const dayMaxScore = maxScoreFromTotals(dayTotals);
  const dayColor = statusColorHex(dayMaxScore);

  const filled = perSlot.filter((s) => s.count > 0).length;
  const progressMeals = clamp(filled / MEAL_STEPS.length, 0, 1);
  const progressPct = Math.round(progressMeals * 100);

  const todayISO = getTodayLocalISO();
  const isToday = dateISO === todayISO;

  return (
    <div className="h-full px-6 pt-6 pb-24 bg-[#FBF9F6] overflow-y-auto">
      {/* Header */}
      <header className="mb-6">
        <h1 className="text-2xl font-display font-bold">Протокол дня</h1>

        <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
          {/* Date picker */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDate(addDaysISO(dateISO, -1))}
              className="w-10 h-10 rounded-2xl bg-white border border-white shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform"
              title="Предыдущий день"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="px-3 h-10 rounded-2xl bg-white border border-white shadow-sm flex items-center gap-2">
              <span className="text-xs font-extrabold text-muted-foreground">
                Дата:
              </span>
              <span className="text-xs font-black text-[#1A1A1A]">
                {fmtDateRu(dateISO)}
              </span>
              {!isToday && (
                <button
                  type="button"
                  onClick={() => setDate(todayISO)}
                  className="ml-1 text-[11px] font-extrabold text-primary hover:underline"
                  title="Вернуться на сегодня"
                >
                  сегодня
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDate(addDaysISO(dateISO, +1))}
              className="w-10 h-10 rounded-2xl bg-white border border-white shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform"
              title="Следующий день"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Actions (иконками, чтобы не вылезало) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearThisDay}
              className="w-10 h-10 rounded-2xl bg-white border border-white shadow-sm text-[#1A1A1A] flex items-center justify-center active:scale-95 transition-transform"
              title="Очистить день"
            >
              <Trash2 size={18} />
            </button>

            <button
              type="button"
              onClick={() => setLocation("/catalog")}
              className="w-10 h-10 rounded-2xl bg-[#1A1A1A] text-white shadow-sm flex items-center justify-center active:scale-95 transition-transform"
              title="Добавить продукты"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="mt-4 h-2 w-full bg-secondary/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
          <span>Заполнено приёмов</span>
          <span>{progressPct}%</span>
        </div>
      </header>

      {/* Дневной итог по FODMAP */}
      <div className="bg-white rounded-[24px] p-5 border border-white shadow-sm mb-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center">
              <Flame size={18} className="text-orange-600" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-muted-foreground uppercase tracking-widest">
                Дневной итог (stacking)
              </div>
              <div
                className="text-2xl font-display font-black leading-tight"
                style={{ color: dayColor }}
              >
                {statusText(dayMaxScore)}
                <span className="text-sm text-muted-foreground font-bold ml-2">
                  x{dayMaxScore.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Builder: icon-only, чтобы не обрезалось */}
          <button
            type="button"
            onClick={() => setLocation("/builder")}
            className="w-10 h-10 rounded-2xl bg-white border border-white shadow-sm text-[#1A1A1A] flex items-center justify-center active:scale-95 transition-transform"
            title="Открыть конструктор"
          >
            <Utensils size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {GROUPS.map((g) => {
            const v = dayTotals[g.key] ?? 0;
            return (
              <div
                key={g.key}
                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold ${chipClass(
                  v,
                )}`}
                title={g.label}
              >
                {g.label} <span className="opacity-60">x{v.toFixed(2)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-8 relative px-2">
        {/* Timeline Line */}
        <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-border/50 z-0" />

        {/* Meals */}
        {perSlot.map((step) => {
          const done = step.count > 0;
          const color = statusColorHex(step.maxScore);
          const titleColor =
            step.maxScore <= 1
              ? "text-[#1A1A1A]"
              : step.maxScore <= 1.4
                ? "text-yellow-800"
                : "text-red-600";

          return (
            <div key={step.slot} className="relative z-10 flex gap-6">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-[6px] border-[#FBF9F6] transition-all ${
                  done
                    ? "bg-green-500 text-white shadow-lg shadow-green-200"
                    : "bg-white text-muted-foreground shadow-sm"
                }`}
              >
                {done ? <CheckCircle size={20} /> : <Clock size={20} />}
              </div>

              <div
                className={`flex-1 p-6 rounded-[32px] border transition-all ${
                  done
                    ? "bg-white border-white shadow-sm"
                    : "bg-white/60 border-white/50"
                }`}
              >
                <div className="flex justify-between items-start gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl bg-secondary/10 w-10 h-10 flex items-center justify-center rounded-xl">{step.emoji}</span>
                    <h3 className={`font-extrabold text-lg ${titleColor}`}>
                      {step.label}
                    </h3>
                  </div>
                  <span className="text-xs font-mono bg-white border border-slate-100 shadow-sm px-2.5 py-1.5 rounded-lg text-muted-foreground font-bold">
                    {step.time}
                  </span>
                </div>

                {done ? (
                  <div className="text-sm text-muted-foreground font-bold mb-4 px-1">
                    {step.count} продукт(ов) •{" "}
                    <span className="font-extrabold" style={{ color }}>
                      {statusText(step.maxScore)} x{step.maxScore.toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground/60 font-bold mb-4 px-1">
                    Пусто. Добавь продукты.
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mb-5">
                  {step.topRisks.length > 0 ? (
                    step.topRisks.map((r) => (
                      <div
                        key={r.key}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${chipClass(
                          r.score,
                        )}`}
                      >
                        {r.label}{" "}
                        <span className="opacity-60">
                          x{r.score.toFixed(2)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-400 border border-slate-100">
                      Нет данных
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => openSlot(step.slot)}
                    className="flex-1 h-12 rounded-2xl bg-[#1A1A1A] text-white font-extrabold text-sm active:scale-95 transition-transform shadow-lg shadow-black/10"
                  >
                    Открыть
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSlot(step.slot);
                      setLocation("/catalog");
                    }}
                    className="flex-1 h-12 rounded-2xl bg-white border border-slate-200 text-[#1A1A1A] font-extrabold text-sm active:scale-95 transition-transform hover:bg-slate-50"
                  >
                    Добавить
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8">
        <button
          type="button"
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
