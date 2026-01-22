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
import { motion } from "framer-motion";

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
  if (score <= 1.4) return "#facc15";
  return "#ef4444";
}

function chipClass(score: number) {
  if (score <= 0) return "bg-slate-50 text-slate-400 border border-slate-100";
  if (score <= 1.0) return "bg-green-50 text-green-600 border border-green-100";
  if (score <= 1.4) return "bg-amber-50 text-amber-700 border border-amber-100";
  return "bg-red-50 text-red-600 border border-red-100";
}

function fmtDateRu(iso: string) {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

function addDaysISO(iso: string, delta: number) {
  const parts = iso.split("-");
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  dt.setDate(dt.getDate() + delta);
  return dt.toISOString().split("T")[0];
}

function buildTotalsForItems(items: { food: any; portion: number }[]): Record<GroupKey, number> {
  const t = {} as Record<GroupKey, number>;
  for (const g of GROUPS) t[g.key] = 0;
  for (const row of items) {
    for (const g of GROUPS) {
      t[g.key] += calculateScore(row.food?.limits?.[g.key], row.portion);
    }
  }
  return t;
}

export default function ProtocolScreen() {
  const [, setLocation] = useLocation();
  const [dateISO, setDateISOState] = useState(() => getActiveDate());
  const [versionTick, setVersionTick] = useState(() => Date.now());

  useEffect(() => {
    const onUpdate = () => {
      setDateISOState(getActiveDate());
      setVersionTick(Date.now());
    };
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, []);

  const perSlot = useMemo(() => {
    return MEAL_STEPS.map((s) => {
      const raw = getMeal(s.slot, dateISO);
      const ingredients = raw.map((it) => {
        const food = FOODS.find((f) => f.id === it.foodId);
        return food ? { food, portion: it.portion } : null;
      }).filter(Boolean) as { food: any; portion: number }[];
      const totals = buildTotalsForItems(ingredients);
      let maxScore = 0;
      for (const g of GROUPS) maxScore = Math.max(maxScore, totals[g.key]);
      return { ...s, count: ingredients.length, maxScore };
    });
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
  }, [dateISO, versionTick, perSlot]);

  const dayMaxScore = useMemo(() => {
    let max = 0;
    for (const g of GROUPS) max = Math.max(max, dayTotals[g.key]);
    return max;
  }, [dayTotals]);

  const dayRisks = useMemo(() => {
    return GROUPS.map((g) => ({
      key: g.key,
      label: g.label,
      score: dayTotals[g.key] ?? 0,
    }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [dayTotals]);

  const filled = perSlot.filter((s) => s.count > 0).length;
  const progressPct = Math.round((filled / MEAL_STEPS.length) * 100);
  const isToday = dateISO === getTodayLocalISO();

  return (
    <div className="h-full px-6 pt-10 pb-24 bg-[#FBF9F6] overflow-y-auto no-scrollbar">
      {/* Date Header */}
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center gap-6 mb-4">
          <button 
            onClick={() => { setActiveDate(addDaysISO(dateISO, -1)); setDateISOState(addDaysISO(dateISO, -1)); }}
            className="w-12 h-12 rounded-2xl bg-white shadow-soft flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-1">
              {isToday ? "Сегодня" : "Протокол"}
            </h2>
            <h1 className="text-2xl font-display font-black text-[#1A1A1A]">
              {fmtDateRu(dateISO)}
            </h1>
          </div>
          <button 
            onClick={() => { setActiveDate(addDaysISO(dateISO, 1)); setDateISOState(addDaysISO(dateISO, 1)); }}
            className="w-12 h-12 rounded-2xl bg-white shadow-soft flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        </div>
        
        <div className="flex justify-center gap-4">
           <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-white">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-xs font-bold text-muted-foreground">{progressPct}% заполнено</span>
           </div>
           <button 
            onClick={() => clearMeal("breakfast", dateISO)} 
            className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
           >
             <Trash2 size={18} />
           </button>
        </div>
      </header>

      {/* Day Summary Card */}
      <div className="bg-white rounded-[32px] p-6 shadow-soft border border-white mb-8 relative overflow-hidden">
        <div className="absolute -right-4 -top-4 opacity-[0.05] pointer-events-none">
          <Flame size={120} />
        </div>
        
        <div className="relative z-10">
           <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] block mb-1">
                  Итог дня (Stacking)
                </span>
                <h2 className="text-3xl font-display font-black" style={{ color: statusColorHex(dayMaxScore) }}>
                  {statusText(dayMaxScore)}
                  <span className="text-sm text-muted-foreground ml-2">x{dayMaxScore.toFixed(2)}</span>
                </h2>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
                <Flame size={24} />
              </div>
           </div>

           <div className="flex flex-wrap gap-2">
              {dayRisks.length > 0 ? (
                dayRisks.slice(0, 4).map(r => (
                  <div key={r.key} className={cn("px-2.5 py-1.5 rounded-xl text-[10px] font-black border", chipClass(r.score))}>
                    {r.label} <span className="opacity-60">x{r.score.toFixed(2)}</span>
                  </div>
                ))
              ) : (
                <div className="px-3 py-1.5 rounded-xl text-[10px] font-black bg-slate-50 text-slate-400 border border-slate-100">
                  Пока нет данных
                </div>
              )}
           </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-8 relative">
        <div className="absolute left-[23px] top-4 bottom-4 w-[1px] bg-slate-200" />

        {perSlot.map((step, idx) => {
          const done = step.count > 0;
          const color = statusColorHex(step.maxScore);

          return (
            <motion.div 
              key={step.slot}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative z-10 flex gap-6"
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-4 border-[#FBF9F6] shadow-md transition-all",
                done ? "bg-primary text-white scale-110" : "bg-white text-slate-300"
              )}>
                {done ? <CheckCircle size={22} /> : <span className="text-xl">{step.emoji}</span>}
              </div>

              <div 
                onClick={() => { setActiveSlot(step.slot); setLocation("/builder"); }}
                className={cn(
                  "flex-1 p-6 rounded-[32px] border transition-all cursor-pointer group",
                  done ? "bg-white border-white shadow-soft hover:shadow-elevated" : "bg-white/40 border-dashed border-slate-200"
                )}
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className={cn("text-lg font-black", done ? "text-[#1A1A1A]" : "text-slate-400")}>
                    {step.label}
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {step.time}
                  </span>
                </div>

                {done ? (
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-muted-foreground mb-1">{step.count} ингредиентов</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-sm font-black" style={{ color }}>{statusText(step.maxScore)}</span>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 italic">
                    <Plus size={14} /> Нажмите, чтобы добавить
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Floating Plus */}
      <button
        onClick={() => setLocation("/catalog")}
        className="fixed bottom-28 right-6 w-14 h-14 bg-[#1A1A1A] text-white rounded-2xl shadow-2xl flex items-center justify-center active:scale-90 transition-transform z-30"
      >
        <Plus size={28} />
      </button>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
