import { motion } from "framer-motion";
import {
  Plus,
  Minus,
  ChefHat,
  Info,
  Sparkles,
  Trash2,
  Clock,
} from "lucide-react";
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
  if (score <= 1.4) return "#fbbf24";
  return "#ef4444";
}

function statusText(score: number) {
  if (score <= 1.0) return "Низкий";
  if (score <= 1.4) return "Средний";
  return "Высокий";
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
        t[g.key] += calculateScore(row.food.limits?.[g.key], row.portion);
      }
    }
    return t;
  }, [ingredients]);

  const { maxScore, activeRisks } = useMemo(() => {
    const risks = GROUPS.map((g) => ({
      key: g.key,
      label: g.label,
      score: totals[g.key] ?? 0,
    }))
      .filter((r) => r.score > 1.0)
      .sort((a, b) => b.score - a.score);

    let max = 0;
    for (const g of GROUPS) {
      const v = totals[g.key] ?? 0;
      if (v > max) max = v;
    }

    return { maxScore: max, activeRisks: risks };
  }, [totals]);

  const badgeColor = statusColorHex(maxScore);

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
    // ВАЖНО: min-h-full вместо h-full + большой нижний паддинг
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
                Пауза между приt�мами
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
      <div className="relative mb-8 flex flex-col items-center">
        {/* Bowl watermark background */}
        <div className="absolute top-0 opacity-10 pointer-events-none scale-75 select-none grayscale blur-[1px]">
          <span className="text-[180px]">🥣</span>
        </div>

        <div className="bg-white px-6 py-5 rounded-[32px] shadow-soft border border-white flex flex-col items-center min-w-[280px] z-20 relative">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-extrabold mb-1">
            Итог по FODMAP (текущий прием)
          </span>

          <div
            className="text-3xl font-display font-black mb-2"
            style={{ color: badgeColor }}
          >
            {statusText(maxScore)}
            <span className="text-sm text-muted-foreground font-bold ml-2">
              x{maxScore.toFixed(2)}
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5 mt-1">
            {activeRisks.length > 0 ? (
              <>
                {activeRisks.slice(0, 4).map((risk) => (
                  <div 
                    key={risk.key}
                    className="px-2 py-1 rounded-lg bg-red-50 text-red-600 text-[10px] font-bold border border-red-100 flex items-center gap-1"
                  >
                    {risk.label} <span className="opacity-60 text-[8px]">x{risk.score.toFixed(2)}</span>
                  </div>
                ))}
                {activeRisks.length > 4 && (
                  <div className="px-2 py-1 rounded-lg bg-slate-50 text-slate-500 text-[10px] font-bold border border-slate-100">
                    + еще {activeRisks.length - 4}
                  </div>
                )}
              </>
            ) : (
              <div className="px-3 py-1 rounded-lg bg-green-50 text-green-600 text-[10px] font-bold border border-green-100">
                Все ок • Рисков нет
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ingredients */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2 mb-2">
          <h3 className="font-bold text-sm text-muted-foreground">
            Ингредиенты
          </h3>
          <span className="text-[10px] font-bold text-primary bg-orange-50 px-2 py-1 rounded-lg">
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
          return (
            <motion.div
              key={food.id}
              layout
              className="bg-white p-5 rounded-[28px] shadow-sm border border-white flex items-center justify-between group hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
                  {food.image}
                </div>
                <div>
                  <h4 className="font-extrabold text-[#1A1A1A] text-sm">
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

              <div className="flex items-center gap-1 bg-[#FBF9F6] rounded-2xl p-1.5 border border-white shadow-inner">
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
            </motion.div>
          );
        })}

        {/* ВАЖНО: кнопка в самом низу, чтобы всегда была доступна */}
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
