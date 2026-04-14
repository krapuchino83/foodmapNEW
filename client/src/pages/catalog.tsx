import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Search, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORIES, FOODS } from "@/data/foods";
import { useLang, foodName, categoryName, t } from "@/lib/i18n";

export default function CatalogScreen() {
  const { lang } = useLang();
  const [search, setSearch] = useState("");

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return FOODS.filter((f) => foodName(f, lang).toLowerCase().includes(q)).slice(0, 30);
  }, [search, lang]);

  return (
    <div className="min-h-full bg-[#F6F6F7] px-5 pt-5 pb-4 flex flex-col">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[11px] font-semibold text-slate-500 tracking-widest uppercase">
            {t("catalog", lang)}
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {t("products", lang)}
          </h1>
        </div>
      </div>

      {/* Search */}
      <div className="mt-5 relative z-20">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
        <input
          className="w-full h-12 pl-11 pr-4 rounded-3xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-slate-200"
          placeholder={t("searchProducts", lang)}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <AnimatePresence>
          {!!search.trim() && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-3xl shadow-xl max-h-[60vh] overflow-y-auto p-2"
            >
              {filteredFoods.length > 0 ? (
                filteredFoods.map((food) => (
                  <Link key={food.id} href={`/food/${food.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 cursor-pointer">
                      <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl">
                        {food.image}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold text-slate-900 truncate">
                          {foodName(food, lang)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {(() => { const c = CATEGORIES.find((c) => c.id === food.category); return c ? categoryName(c, lang) : ""; })()}
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-400" />
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-4 text-center text-slate-500 text-sm">
                  {t("nothingFound", lang)}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Categories */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        {CATEGORIES.map((cat, index) => (
          <Link key={cat.id} href={`/catalog/${cat.id}`}>
            <motion.button
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              className="w-full rounded-3xl bg-white border border-slate-200 p-4 flex flex-col items-start gap-3 active:scale-[0.99] transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl">
                {cat.icon}
              </div>
              <div className="text-[13px] font-semibold text-slate-900 leading-tight">
                {categoryName(cat, lang)}
              </div>
              <div className="text-[11px] text-slate-500">{t("open", lang)}</div>
            </motion.button>
          </Link>
        ))}
      </div>
    </div>
  );
}
