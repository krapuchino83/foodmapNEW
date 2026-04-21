import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Heart, Plus, Info, Minus } from "lucide-react";
import { motion } from "framer-motion";

import { FOODS, CATEGORIES } from "@/data/foods";
import { addToMeal, getActiveDate, getActiveSlot } from "@/lib/meal-storage";
import { useLang, foodName, categoryName, t } from "@/lib/i18n";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function calculateScore(limitPct: number | undefined, portion: number, testedServe: number) {
  if (!limitPct || limitPct <= 0 || !testedServe || testedServe <= 0) return 0;
  return (portion / testedServe) * limitPct / 100;
}

function statusColor(score: number) {
  if (score <= 1.0) return "#22c55e";
  if (score <= 1.4) return "#facc15";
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

function pickStepFromFood(food: any) {
  const stepFromFood =
    food?.stepPortion ?? food?.portionStep ?? food?.step ?? food?.portion_step;

  const limits = GROUPS.map((g) => Number(food?.limits?.[g.key])).filter(
    (n) => Number.isFinite(n) && n > 0,
  ) as number[];

  const minLimit = limits.length ? Math.min(...limits) : null;
  const heuristicStep =
    minLimit == null ? 10 : minLimit <= 10 ? 1 : minLimit <= 50 ? 5 : 10;

  return stepFromFood ?? heuristicStep;
}

function pickMaxFromFood(food: any) {
  return (
    food?.maxPortion ??
    food?.portionMax ??
    food?.max ??
    food?.portion_max ??
    500
  );
}

function pickDefaultPortion(food: any, step: number, max: number) {
  const limits = GROUPS.map((g) => Number(food?.limits?.[g.key])).filter(
    (n) => Number.isFinite(n) && n > 0,
  ) as number[];
  const minLimit = limits.length ? Math.min(...limits) : null;

  if (minLimit != null) {
    const target = Math.round((minLimit * 0.8) / step) * step;
    return clamp(Math.max(step, target), 0, max);
  }

  return clamp(100, 0, max);
}

export default function FoodDetailScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/food/:id");

  const food: any = FOODS.find((f: any) => f.id === params?.id);
  const category: any = CATEGORIES.find((c: any) => c.id === food?.category);

  if (!food) return <div className="p-6">Not Found</div>;

  const step = useMemo(() => pickStepFromFood(food), [food]);
  const max = useMemo(() => pickMaxFromFood(food), [food]);

  const [portion, setPortion] = useState<number>(() =>
    pickDefaultPortion(food, step, max),
  );

  useEffect(() => {
    setPortion(pickDefaultPortion(food, step, max));
  }, [food?.id, step, max]);

  const scores = useMemo(() => {
    const s: Record<string, number> = {};
    GROUPS.forEach((g) => {
      s[g.key] = calculateScore(food?.limits?.[g.key], portion, food?.defaultPortion);
    });
    return s;
  }, [food, portion]);

  const maxScore = Math.max(...Object.values(scores));
  const statusCol = statusColor(maxScore);

  const activeSlot = getActiveSlot();
  const activeDate = getActiveDate();

  function onAdd() {
    addToMeal(food.id, portion, activeSlot, activeDate);
    setLocation("/builder");
  }

  return (
    <div className="h-full bg-[#F6F6F7] flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Header (compact) */}
        <div className="bg-white border-b border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <Link href={`/catalog/${food.category}`}>
              <button
                className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-900 active:scale-95 transition-transform"
                title={t("back", lang)}
              >
                <ArrowLeft size={18} />
              </button>
            </Link>

            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                {food.image}
              </div>

              <div className="min-w-0">
                <h1 className="text-base font-semibold text-slate-900 truncate">
                  {foodName(food, lang)}
                </h1>

                {category && (
                  <div className="mt-0.5">
                    <span className="inline-flex px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-slate-50 border border-slate-200 text-slate-700">
                      {categoryName(category, lang)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <button
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-red-500 active:scale-95 transition-transform"
              title={t("toFavorites", lang)}
            >
              <Heart size={18} />
            </button>
          </div>
        </div>

        <div className="px-5 pt-5 space-y-4">
          {/* Status */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
              {t("riskByPortion", lang)}
            </div>

            <motion.div
              animate={{ backgroundColor: statusCol }}
              className="mt-2 w-full h-12 rounded-2xl flex items-center justify-center text-white font-semibold text-lg shadow-inner transition-colors"
            >
              {t(maxScore <= 1.0 ? "lowRisk" : maxScore <= 1.4 ? "medium" : "highRisk", lang)}
              <span className="ml-2 text-sm opacity-90">
                {Math.round(maxScore * 100)}%
              </span>
            </motion.div>

            <div className="mt-2 text-[11px] font-medium text-slate-500">
              {t("willBeAdded", lang)}{" "}
              <span className="text-slate-900">{activeSlot}</span>{" "}
              • {activeDate}
            </div>
          </div>

          {/* Portion */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4">
            <div className="flex justify-between items-end">
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                  {t("portion", lang)}
                </div>
                <div className="text-sm font-medium text-slate-600 mt-1">
                  шаг: {step}г • max: {max}г
                </div>
              </div>

              <div className="text-2xl font-semibold text-slate-900">
                {portion} <span className="text-sm text-slate-500">г</span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => setPortion((p) => clamp(p - step, 0, max))}
                className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center active:scale-95 transition-transform"
                title={`- ${step}г`}
              >
                <Minus size={16} />
              </button>

              <input
                type="range"
                min="0"
                max={max}
                step={step}
                value={portion}
                onChange={(e) => setPortion(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
              />

              <button
                onClick={() => setPortion((p) => clamp(p + step, 0, max))}
                className="w-10 h-10 rounded-2xl bg-[#111827] text-white flex items-center justify-center active:scale-95 transition-transform"
                title={`+ ${step}г`}
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="flex justify-between mt-2 text-xs font-medium text-slate-400">
              <span>0</span>
              <span>{Math.round(max / 2)}</span>
              <span>{max}</span>
            </div>
          </div>

          {/* Details */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4">
            <div className="text-sm font-semibold text-slate-900">
              {t("details", lang)}
            </div>

            <div className="mt-3 space-y-3">
              {GROUPS.map((g) => {
                const score = scores[g.key] ?? 0;
                const width = clamp(score * 100, 0, 100);
                const col = statusColor(score);

                return (
                  <div key={g.key}>
                    <div className="flex justify-between text-[11px] font-medium">
                      <span className="text-slate-600">{g.label}</span>
                      <span className="text-slate-600">
                        {Math.round(score * 100)}%
                      </span>
                    </div>

                    <div className="mt-1 h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${width}%`, backgroundColor: col }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {food.notes && (
              <div className="mt-4 bg-slate-50 rounded-2xl border border-slate-200 p-3 flex gap-2 text-slate-700 text-sm leading-relaxed">
                <Info className="shrink-0 mt-0.5" size={16} />
                <span>{food.notes}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Button */}
      <div className="absolute bottom-6 left-5 right-5 z-20">
        <button
          onClick={onAdd}
          className="w-full h-14 bg-[#111827] text-white rounded-3xl font-semibold shadow-xl shadow-black/10 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <Plus size={18} /> {t("addToMeal", lang)}
        </button>
      </div>
    </div>
  );
}
