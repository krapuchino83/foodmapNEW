import { useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Search, Heart, ChevronRight } from "lucide-react";
import { FOODS, CATEGORIES, Food } from "@/data/foods";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLang, foodName, categoryName, t } from "@/lib/i18n";

type FilterType = "all" | "low" | "portion" | "high" | "favorites";

function getStatus(food: Food): "low" | "portion" | "high" {
  // Быстрая оценка: считаем maxScore на стандартные 100г
  const maxScore = Math.max(
    ...Object.values(food.limits).map((limit) =>
      limit && limit > 0 ? 100 / limit : 0,
    ),
  );

  if (maxScore <= 1.0) return "low";
  if (maxScore <= 1.4) return "portion";
  return "high";
}

function pillClass(status: "low" | "portion" | "high") {
  if (status === "low") return "bg-green-50 text-green-700 border-green-200";
  if (status === "portion")
    return "bg-yellow-50 text-yellow-800 border-yellow-200";
  return "bg-red-50 text-red-700 border-red-200";
}

function dotColor(status: "low" | "portion" | "high") {
  if (status === "low") return "#22c55e";
  if (status === "portion") return "#facc15";
  return "#ef4444";
}

export default function FoodListScreen() {
  const { lang } = useLang();
  const [, params] = useRoute("/catalog/:categoryId");
  const categoryId = params?.categoryId;
  const category = CATEGORIES.find((c) => c.id === categoryId);

  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();

    return FOODS.filter((food) => {
      if (categoryId && food.category !== categoryId) return false;
      if (q && !foodName(food, lang).toLowerCase().includes(q)) return false;

      const status = getStatus(food);
      if (filter === "favorites" && !food.isFavorite) return false;
      if (filter === "low" && status !== "low") return false;
      if (filter === "portion" && status !== "portion") return false;
      if (filter === "high" && status !== "high") return false;

      return true;
    });
  }, [categoryId, filter, search, lang]);

  return (
    <div className="h-full bg-[#F6F6F7] px-5 pt-5 pb-4 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/catalog">
          <button
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-900 active:scale-95 transition-transform"
            title="Назад"
          >
            <ArrowLeft size={18} />
          </button>
        </Link>

        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
            {category?.icon ?? "🍽️"}
          </div>
          <div className="min-w-0">
            <div className="text-lg font-black text-slate-900 truncate">
              {category ? categoryName(category, lang) : t("products", lang)}
            </div>
            <div className="text-[11px] font-bold text-slate-500">
              {filteredFoods.length} {t("found", lang)}
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
        <input
          className="w-full bg-white h-12 pl-10 pr-4 rounded-2xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-slate-900/5 transition-all"
          placeholder={t("searchInCategory", lang)}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-2">
        {[
          { id: "all", label: t("all", lang) },
          { id: "low", label: "🟢 " + t("lowRisk", lang) },
          { id: "portion", label: "🟡 " + t("portioned", lang) },
          { id: "high", label: "🔴 " + t("highRisk", lang) },
          { id: "favorites", label: "❤️ " + t("favorites", lang) },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as FilterType)}
            className={cn(
              "px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-colors border",
              filter === f.id
                ? "bg-[#111827] text-white border-[#111827]"
                : "bg-white text-slate-800 border-slate-200",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto pb-2 space-y-2">
        {filteredFoods.map((food, index) => {
          const status = getStatus(food);
          const pill = pillClass(status);
          const dot = dotColor(status);

          return (
            <Link key={food.id} href={`/food/${food.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 12) * 0.02 }}
                className="bg-white rounded-3xl border border-slate-200 p-4 flex items-center gap-3 active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                  {food.image}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-black text-slate-900 text-sm truncate">
                      {foodName(food, lang)}
                    </div>

                    {food.isFavorite && (
                      <Heart
                        size={18}
                        className="text-red-500 fill-red-500 shrink-0"
                      />
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: dot }}
                    />
                    <span
                      className={`px-2 py-1 rounded-xl text-[10px] font-extrabold border ${pill}`}
                    >
                      {t(status === "low" ? "lowRisk" : status === "portion" ? "portioned" : "highRisk", lang)}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {t("score100g", lang)}
                    </span>
                  </div>
                </div>

                <ChevronRight size={16} className="text-slate-300" />
              </motion.div>
            </Link>
          );
        })}

        {filteredFoods.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 text-sm font-bold text-slate-500 text-center">
            {t("nothingFound", lang)}
          </div>
        )}
      </div>
    </div>
  );
}
