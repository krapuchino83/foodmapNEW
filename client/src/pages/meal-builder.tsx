import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  ChefHat,
  Info,
  Trash2,
  Clock,
  ChevronRight,
  ArrowRight,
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
  if (score <= 1.0) return "Низкий риск";
  if (score <= 1.4) return "Средний риск";
  return "Высокий риск";
}

export default function MealBuilderScreen() {
  const [, setLocation] = useLocation();
  const [slot, setSlot] = useState<MealSlot>(() => getActiveSlot());
  const [dateISO, setDateISO] = useState<string>(() => getActiveDate());
  const [items, setItems] = useState<MealItem[]>([]);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  function reload() {
    setItems(getMeal(getActiveSlot(), getActiveDate()));
    setDateISO(getActiveDate());
    setSlot(getActiveSlot());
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

  const ingredients = useMemo(() => {
    return items.map((it) => {
      const food = FOODS.find((f) => f.id === it.foodId);
      return food ? { food, portion: it.portion } : null;
    }).filter(Boolean) as { food: any; portion: number }[];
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
    for (const g of GROUPS) max = Math.max(max, totals[g.key] ?? 0);
    return { maxScore: max, activeRisks: risks };
  }, [totals]);

  const badgeColor = statusColorHex(maxScore);
  const lastEaten = getLastEatenTime(dateISO);
  const elapsedMin = lastEaten ? Math.floor((nowTick - lastEaten) / 60000) : 0;
  const progress = Math.min(elapsedMin / 180, 1);

  function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
  }

  function inc(food: any, current: number) {
    const step = food.stepPortion ?? food.portionStep ?? (food.limits && Object.keys(food.limits).length > 0 ? 5 : 10);
    const max = food.maxPortion ?? 500;
    const next = clamp(current + step, 0, max);
    updateMealItem(food.id, next, slot, dateISO);
    reload();
  }

  function dec(food: any, current: number) {
    const step = food.stepPortion ?? food.portionStep ?? (food.limits && Object.keys(food.limits).length > 0 ? 5 : 10);
    const next = clamp(current - step, 0, 9999);
    if (next <= 0) removeMealItem(food.id, slot, dateISO);
    else updateMealItem(food.id, next, slot, dateISO);
    reload();
  }

  return (
    <div className="h-full flex flex-col px-6 pt-10 pb-[120px] bg-[#FBF9F6] overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-display font-black text-[#1A1A1A]">Конструктор</h1>
          <p className="text-xs font-bold text-muted-foreground mt-1">
            {SLOTS.find(s => s.key === slot)?.label} • {dateISO}
          </p>
        </div>
        <button
          onClick={() => { clearMeal(slot, dateISO); setItems([]); }}
          className="w-12 h-12 rounded-2xl bg-white shadow-soft flex items-center justify-center text-red-500 border border-white active:scale-90 transition-transform"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Tabs - More Breathable */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar mb-10 -mx-6 px-6">
        {SLOTS.map((s) => (
          <button
            key={s.key}
            onClick={() => { setActiveSlot(s.key); setSlot(s.key); reload(); }}
            className={cn(
              "px-5 py-3 rounded-2xl font-black text-xs whitespace-nowrap transition-all border-2 flex items-center gap-2",
              s.key === slot 
                ? "bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-xl" 
                : "bg-white text-muted-foreground border-white shadow-sm"
            )}
          >
            <span>{s.emoji}</span> {s.label}
          </button>
        ))}
      </div>

      {/* Summary Card - Redesigned for Air */}
      <div className="bg-white rounded-[40px] p-8 shadow-soft border border-white mb-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-[0.03] -translate-y-4 translate-x-4 pointer-events-none grayscale">
          <span className="text-[140px]">🥣</span>
        </div>
        
        <div className="relative z-10 text-center">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-3 block">
            FODMAP Нагрузка
          </span>
          <h2 className="text-3xl font-display font-black mb-4" style={{ color: badgeColor }}>
            {statusText(maxScore)}
          </h2>
          
          <div className="flex flex-wrap justify-center gap-2">
            {activeRisks.length > 0 ? (
              activeRisks.map(r => (
                <div key={r.key} className="px-3 py-1.5 rounded-full bg-red-50 border border-red-100 text-red-600 text-[10px] font-black">
                  {r.label} x{r.score.toFixed(2)}
                </div>
              ))
            ) : (
              <div className="px-4 py-1.5 rounded-full bg-green-50 border border-green-100 text-green-600 text-[10px] font-black">
                Безопасно • Продукты подобраны верно
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ingredients List */}
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-sm font-black text-[#1A1A1A] uppercase tracking-wider">Состав блюда</h3>
          <span className="text-[10px] font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
            {ingredients.length} позиций
          </span>
        </div>

        <AnimatePresence mode="popLayout">
          {ingredients.map(({ food, portion }) => (
            <motion.div
              key={food.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-5 rounded-[32px] shadow-sm border border-white flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-50 rounded-[22px] flex items-center justify-center text-3xl shadow-inner transition-transform group-hover:scale-105">
                  {food.image}
                </div>
                <div>
                  <h4 className="font-black text-[#1A1A1A] text-sm">{food.name}</h4>
                  <span className="text-xs font-bold text-muted-foreground">{portion}г</span>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#FBF9F6] rounded-2xl p-1.5 border border-white">
                <button
                  onClick={() => dec(food, portion)}
                  className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-90 transition-all border border-white"
                >
                  <Minus size={16} />
                </button>
                <span className="text-sm font-black w-10 text-center">{portion}</span>
                <button
                  onClick={() => inc(food, portion)}
                  className="w-10 h-10 rounded-xl bg-primary text-white shadow-md flex items-center justify-center active:scale-90 transition-all"
                >
                  <Plus size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <button
          onClick={() => setLocation("/catalog")}
          className="w-full py-6 rounded-[32px] border-2 border-dashed border-slate-200 bg-white/40 text-slate-400 font-black text-sm hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Добавить ингредиент
        </button>
      </div>
      
      {/* Floating Action Bar */}
      <div className="fixed bottom-24 left-6 right-6 flex gap-3 z-30">
        <button 
          onClick={() => setLastEatenTimeNow(dateISO)}
          className="flex-[2] h-14 bg-[#1A1A1A] text-white rounded-[24px] font-black text-sm shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Clock size={18} /> Отметить сейчас
        </button>
        <button 
          onClick={() => setLocation("/protocol")}
          className="flex-1 h-14 bg-white border border-white text-[#1A1A1A] rounded-[24px] font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center"
        >
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
