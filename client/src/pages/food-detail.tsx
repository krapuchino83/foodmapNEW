import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Heart, Plus, Info } from "lucide-react";
import { motion } from "framer-motion";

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
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Header */}
        <div className="bg-white rounded-b-[40px] shadow-soft border-b border-white p-6 pb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-5 -rotate-12 translate-x-10 -translate-y-5">
            <span className="text-[150px]">{food.image}</span>
          </div>

          <div className="flex justify-between items-center mb-6 relative z-10">
            <Link href={`/catalog/${food.category}`}>
              <button className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform border border-white">
                <ArrowLeft size={20} />
              </button>
            </Link>

            <button className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur shadow-sm flex items-center justify-center text-red-500 active:scale-95 transition-transform border border-white">
              <Heart size={20} />
            </button>
          </div>

          <div className="flex flex-col items-center relative z-10">
            <div className="text-6xl mb-4 drop-shadow-md">{food.image}</div>
            <h1 className="text-3xl font-display font-bold text-[#1A1A1A] text-center mb-2">
              {food.name}
            </h1>

            {category && (
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${category.color} bg-opacity-10`}
                >
                  {category.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 pt-8 space-y-8">
          {/* Status Badge */}
          <div className="bg-white rounded-[40px] p-8 shadow-soft border border-white flex flex-col items-center gap-5">
            <motion.div
              animate={{ backgroundColor: statusColor }}
              className="w-full h-14 rounded-3xl flex items-center justify-center text-white font-bold text-xl shadow-inner transition-colors"
            >
              {viewMode === "traffic"
                ? getStatusText(maxScore)
                : `x${maxScore.toFixed(2)}`}
            </motion.div>

            <div className="flex gap-3 w-full">
              <button
                onClick={() => setViewMode("traffic")}
                className={
                  viewMode === "traffic"
                    ? "flex-1 py-3 text-sm font-bold rounded-2xl bg-secondary/20 text-foreground transition-colors"
                    : "flex-1 py-3 text-sm font-bold rounded-2xl text-muted-foreground hover:bg-secondary/10 transition-colors"
                }
              >
                🚦 Светофор
              </button>
              <button
                onClick={() => setViewMode("gradient")}
                className={
                  viewMode === "gradient"
                    ? "flex-1 py-3 text-sm font-bold rounded-2xl bg-secondary/20 text-foreground transition-colors"
                    : "flex-1 py-3 text-sm font-bold rounded-2xl text-muted-foreground hover:bg-secondary/10 transition-colors"
                }
              >
                🌈 Градиент
              </button>
            </div>

            <div className="text-xs font-bold text-muted-foreground bg-secondary/5 px-4 py-2 rounded-full">
              Добавится в: <span className="text-[#1A1A1A]">{activeSlot}</span>{" "}
              • {activeDate}
            </div>
          </div>

          {/* Portion */}
          <div className="space-y-4">
            <div className="flex justify-between items-end px-1">
              <label className="text-base font-bold text-muted-foreground">
                Размер порции
              </label>
              <span className="text-3xl font-display font-bold text-primary">
                {sliderValue} <span className="text-lg text-muted-foreground font-medium">г</span>
              </span>
            </div>

            <div className="h-14 bg-white rounded-3xl p-2 shadow-sm border border-white flex items-center">
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={sliderValue}
                onChange={(e) =>
                  setPortion(clamp(Number(e.target.value), min, max))
                }
                className="w-full h-4 bg-secondary/20 rounded-xl appearance-none cursor-pointer accent-primary hover:accent-primary/80 transition-all"
              />
            </div>

            <div className="flex justify-between px-2 text-xs font-bold text-muted-foreground/60">
              <span>{min}г</span>
              <span>{mid}г</span>
              <span>{max}г</span>
            </div>
          </div>

          {/* FODMAP Bars */}
          <div className="space-y-6">
            <h3 className="font-bold text-xl px-1">Детализация</h3>

            <div className="grid gap-5">
              {GROUPS.map((g) => {
                const score = scores[g.key] ?? 0;
                const isTrigger = score > 1.0;
                const width = clamp(score * 100, 0, 100);
                const barColor = isTrigger ? "#ef4444" : "#4ade80";

                return (
                  <div key={g.key} className="space-y-2">
                    <div className="flex justify-between text-sm font-bold px-1">
                      <span
                        className={
                          isTrigger ? "text-red-500" : "text-muted-foreground"
                        }
                      >
                        {g.label}
                      </span>
                      <span
                        className={
                          isTrigger ? "text-red-500" : "text-muted-foreground"
                        }
                      >
                        x{score.toFixed(2)}
                      </span>
                    </div>

                    <div className="h-4 w-full bg-white rounded-full overflow-hidden shadow-inner ring-1 ring-black/5">
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${width}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {food.notes && (
            <div className="bg-orange-50/80 backdrop-blur-sm rounded-[32px] p-6 flex gap-4 text-orange-800 text-sm font-medium leading-relaxed shadow-sm border border-orange-100/50">
              <Info className="shrink-0 mt-0.5 text-orange-600" size={20} />
              <span>{food.notes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Button */}
      <div className="absolute bottom-6 left-6 right-6 z-20">
        <button
          onClick={onAdd}
          className="w-full h-14 bg-[#1A1A1A] text-white rounded-[24px] font-bold shadow-xl shadow-black/20 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <Plus size={20} /> Добавить в приём
        </button>
      </div>
    </div>
  );
}
