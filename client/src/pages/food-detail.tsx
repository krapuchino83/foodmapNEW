import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Heart, Plus, Info, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { FOODS, CATEGORIES } from "@/data/foods";
import { addToMeal, getActiveDate, getActiveSlot } from "@/lib/meal-storage";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// score = portion / greenLimit
function calculateScore(limit: number | undefined, portion: number) {
  if (!limit || limit <= 0) return 0;
  return portion / limit;
}

function getStatusText(score: number) {
  if (score <= 1.0) return "Низкий";
  if (score <= 1.4) return "Средний";
  return "Высокий";
}

function getTrafficColor(score: number) {
  if (score <= 1.0) return "#22c55e"; // green
  if (score <= 1.4) return "#fbbf24"; // yellow
  return "#ef4444"; // red
}

function getGradientColor(score: number) {
  if (score <= 0.15) return "#22c55e";
  if (score <= 0.45) return "#4ade80";
  if (score <= 0.8) return "#84cc16";
  if (score <= 1.0) return "#facc15";
  if (score <= 1.4) return "#fb923c";
  return "#ef4444";
}

const GROUPS = [
  { key: "fructans", label: "Fructans" },
  { key: "gos", label: "GOS" },
  { key: "lactose", label: "Lactose" },
  { key: "fructose", label: "Fructose" },
  { key: "sorbitol", label: "Sorbitol" },
  { key: "mannitol", label: "Mannitol" },
] as const;

type ViewMode = "traffic" | "gradient";

export default function FoodDetailScreen() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/food/:id");

  const food: any = FOODS.find((f: any) => f.id === params?.id);
  const category: any = CATEGORIES.find((c: any) => c.id === food?.category);

  // ===== Portion rules (важно для чеснока и прочих "малых" продуктов) =====
  // Если в данных нет явного шага, подбираем его по лимитам:
  //  - minLimit <= 10г -> шаг 1г
  //  - minLimit <= 50г -> шаг 5г
  //  - иначе -> 10г
  const stepFromFood =
    food?.stepPortion ?? food?.portionStep ?? food?.step ?? food?.portion_step;

  const limits = GROUPS.map((g) => Number(food?.limits?.[g.key])).filter(
    (n) => Number.isFinite(n) && n > 0,
  ) as number[];

  const minLimit = limits.length ? Math.min(...limits) : null;

  const heuristicStep =
    minLimit == null ? 10 : minLimit <= 10 ? 1 : minLimit <= 50 ? 5 : 10;

  const step = stepFromFood ?? heuristicStep;

  const min =
    food?.minPortion ??
    food?.portionMin ??
    food?.min ??
    food?.portion_min ??
    step;

  const max =
    food?.maxPortion ??
    food?.portionMax ??
    food?.max ??
    food?.portion_max ??
    500;

  const defaultPortion =
    food?.defaultPortion ??
    food?.portionDefault ??
    food?.default ??
    food?.portion_default ??
    min;

  // NOTE: порцию держим в state, но при смене продукта сбрасываем на defaultPortion.
  const [portion, setPortion] = useState<number>(() => 100);
  const [viewMode, setViewMode] = useState<ViewMode>("traffic");

  useEffect(() => {
    if (!food) return;
    setPortion(clamp(defaultPortion, min, max));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id]);

  const activeSlot = getActiveSlot();
  const activeDate = getActiveDate();

  const scores = useMemo(() => {
    const s: Record<string, number> = {};
    GROUPS.forEach((g) => {
      s[g.key] = calculateScore(food?.limits?.[g.key], portion);
    });
    return s;
  }, [food, portion]);

  const maxScore = Math.max(...Object.values(scores));
  const statusColor =
    viewMode === "traffic"
      ? getTrafficColor(maxScore)
      : getGradientColor(maxScore);

  function onAdd() {
    // Добавляем в текущий слот (который выбран в Конструкторе)
    addToMeal(food.id, clamp(portion, min, max), activeSlot, activeDate);
    setLocation("/builder");
  }

  if (!food) return <div className="p-6">Not Found</div>;

  const sliderValue = clamp(portion, min, max);
  const midRaw = (min + max) / 2;
  const mid = clamp(Math.round(midRaw / step) * step, min, max);

  return (
    <div className="h-full bg-[#FBF9F6] flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-28 no-scrollbar">
        {/* Header */}
        <div className="bg-white rounded-b-[48px] shadow-soft border-b border-white p-6 pb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-[0.03] rotate-12 translate-x-10 -translate-y-10 pointer-events-none grayscale">
            <span className="text-[200px]">{food.image}</span>
          </div>

          <div className="flex justify-between items-center mb-8 relative z-10">
            <Link href={`/catalog/${food.category}`}>
              <button className="w-12 h-12 rounded-[20px] bg-white/80 backdrop-blur-xl shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform border border-white">
                <ArrowLeft size={22} />
              </button>
            </Link>

            <button className="w-12 h-12 rounded-[20px] bg-white/80 backdrop-blur-xl shadow-sm flex items-center justify-center text-red-500 active:scale-95 transition-transform border border-white hover:bg-red-50">
              <Heart size={22} />
            </button>
          </div>

          <div className="flex flex-col items-center relative z-10">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-8xl mb-6 drop-shadow-2xl filter"
            >
              {food.image}
            </motion.div>
            
            <h1 className="text-4xl font-display font-black text-[#1A1A1A] text-center mb-3 leading-tight">
              {food.name}
            </h1>

            {category && (
              <div className="flex items-center gap-2">
                <span
                  className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${category.color} bg-opacity-10 border border-white/50 backdrop-blur-sm`}
                >
                  {category.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 pt-8">
          {/* Status */}
          <div className="bg-white rounded-[40px] p-8 shadow-soft border border-white mb-8 flex flex-col items-center gap-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-50" />
            
            <motion.div
              animate={{ backgroundColor: statusColor }}
              className="w-full h-14 rounded-[24px] flex items-center justify-center text-white font-black text-xl shadow-lg transition-colors relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
              <span className="relative z-10">
                {viewMode === "traffic" ? getStatusText(maxScore) : `x${maxScore.toFixed(2)}`}
              </span>
            </motion.div>

            <div className="flex gap-2 w-full p-1 bg-secondary/10 rounded-[20px]">
              <button
                onClick={() => setViewMode("traffic")}
                className={
                  viewMode === "traffic"
                    ? "flex-1 py-3 text-xs font-black rounded-[16px] bg-white text-[#1A1A1A] shadow-sm transition-all"
                    : "flex-1 py-3 text-xs font-bold rounded-[16px] text-muted-foreground hover:text-[#1A1A1A] transition-all"
                }
              >
                🚦 Светофор
              </button>
              <button
                onClick={() => setViewMode("gradient")}
                className={
                  viewMode === "gradient"
                    ? "flex-1 py-3 text-xs font-black rounded-[16px] bg-white text-[#1A1A1A] shadow-sm transition-all"
                    : "flex-1 py-3 text-xs font-bold rounded-[16px] text-muted-foreground hover:text-[#1A1A1A] transition-all"
                }
              >
                🌈 Градиент
              </button>
            </div>

            <div className="text-[10px] font-bold text-muted-foreground bg-secondary/5 px-3 py-1.5 rounded-lg border border-secondary/10">
              Добавится в: <span className="text-[#1A1A1A] font-black uppercase">{activeSlot}</span>{" "}
              • {activeDate}
            </div>
          </div>

          {/* Portion */}
          <div className="mb-10 px-2">
            <div className="flex justify-between items-end mb-6">
              <label className="text-sm font-black text-muted-foreground uppercase tracking-wider">
                Размер порции
              </label>
              <span className="text-4xl font-display font-black text-[#1A1A1A]">
                {sliderValue} <span className="text-lg text-muted-foreground font-bold">г</span>
              </span>
            </div>

            <div className="relative h-12 flex items-center">
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={sliderValue}
                onChange={(e) =>
                  setPortion(clamp(Number(e.target.value), min, max))
                }
                className="w-full h-4 bg-slate-100 rounded-full appearance-none cursor-pointer accent-[#1A1A1A] z-10 hover:bg-slate-200 transition-colors"
              />
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-between px-1 pointer-events-none">
                <div className="w-1 h-3 bg-slate-300 rounded-full" />
                <div className="w-1 h-3 bg-slate-300 rounded-full" />
                <div className="w-1 h-3 bg-slate-300 rounded-full" />
              </div>
            </div>

            <div className="flex justify-between mt-1 text-xs font-bold text-slate-400 px-1">
              <span>{min}г</span>
              <span>{mid}г</span>
              <span>{max}г</span>
            </div>
          </div>

          {/* FODMAP Bars */}
          <div className="space-y-5 mb-8">
            <h3 className="font-black text-lg text-[#1A1A1A] px-2">Детализация FODMAP</h3>

            <div className="bg-white rounded-[32px] p-6 shadow-soft border border-white space-y-5">
              {GROUPS.map((g) => {
                const score = scores[g.key] ?? 0;
                const isTrigger = score > 1.0;
                const width = clamp(score * 100, 0, 100);
                const barColor = isTrigger ? "#ef4444" : "#4ade80";

                return (
                  <div key={g.key} className="space-y-2">
                    <div className="flex justify-between text-xs font-black tracking-wide">
                      <span
                        className={
                          isTrigger ? "text-red-500" : "text-slate-500"
                        }
                      >
                        {g.label}
                      </span>
                      <span
                        className={
                          isTrigger ? "text-red-500 bg-red-50 px-1.5 py-0.5 rounded-md" : "text-slate-400"
                        }
                      >
                        x{score.toFixed(2)}
                      </span>
                    </div>

                    <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${width}%`, backgroundColor: barColor }}
                        transition={{ duration: 0.5 }}
                        className="h-full rounded-full shadow-sm"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {food.notes && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-[32px] p-6 flex gap-4 text-amber-900/80 text-sm leading-relaxed mb-8 border border-amber-100 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm text-amber-500">
                <Info size={20} />
              </div>
              <div className="pt-1 font-medium">
                {food.notes}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Button */}
      <div className="absolute bottom-8 left-6 right-6 z-20">
        <button
          onClick={onAdd}
          className="w-full h-16 bg-[#1A1A1A] text-white rounded-[32px] font-black text-lg shadow-2xl shadow-black/20 flex items-center justify-center gap-3 active:scale-95 transition-transform hover:bg-black"
        >
          <Plus size={24} /> Добавить в приём
        </button>
      </div>
    </div>
  );
}
