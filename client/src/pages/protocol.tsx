import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Plus,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

import { FOODS } from "@/data/foods";
import {
  MealSlot,
  clearMeal,
  getActiveDate,
  getMeal,
  setActiveDate,
  setActiveSlot,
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

const SLOTS: { key: MealSlot; label: string; emoji: string; time: string }[] = [
  { key: "breakfast", label: "Завтрак", emoji: "🍳", time: "09:00" },
  { key: "lunch", label: "Обед", emoji: "🍲", time: "13:00" },
  { key: "snack", label: "Перекус", emoji: "🍎", time: "16:00" },
  { key: "dinner", label: "Ужин", emoji: "🍛", time: "19:00" },
];

function clampN(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function safeScore(limit: number | undefined, portion: number) {
  if (!limit || limit <= 0) return 0;
  return portion / limit;
}

function statusMeta(score: number) {
  if (score <= 1.0)
    return {
      label: "Низкий",
      color: "#16a34a",
      chip: "bg-green-50 text-green-700 border-green-100",
    };
  if (score <= 1.4)
    return {
      label: "Порционно",
      color: "#f59e0b",
      chip: "bg-amber-50 text-amber-800 border-amber-200",
    };
  return {
    label: "Высокий",
    color: "#ef4444",
    chip: "bg-red-50 text-red-600 border-red-100",
  };
}

function isoAddDays(iso: string, deltaDays: number) {
  const [y, m, d] = iso.split("-").map((x) => Number(x));
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function formatDateRu(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

function mealMaxScore(items: { foodId: string; portion: number }[]) {
  const totals: Record<GroupKey, number> = {
    fructans: 0,
    gos: 0,
    lactose: 0,
    fructose: 0,
    sorbitol: 0,
    mannitol: 0,
  };

  for (const it of items) {
    const food: any = FOODS.find((f: any) => f.id === it.foodId);
    if (!food) continue;
    for (const g of GROUPS) {
      totals[g.key] += safeScore(food?.limits?.[g.key], it.portion);
    }
  }

  return Math.max(0, ...GROUPS.map((g) => totals[g.key] ?? 0));
}

export default function ProtocolScreen() {
  const [, setLocation] = useLocation();
  const [dateISO, setDateISO] = useState<string>(() => getActiveDate());

  useEffect(() => {
    setActiveDate(dateISO);
  }, [dateISO]);

  const meals = useMemo(() => {
    return SLOTS.map((s) => {
      const items = getMeal(s.key, dateISO) as any[];
      const max = mealMaxScore(items ?? []);
      return {
        slot: s.key,
        label: s.label,
        emoji: s.emoji,
        time: s.time,
        items: items ?? [],
        count: (items ?? []).length,
        maxScore: max,
        meta: statusMeta(max),
      };
    });
  }, [dateISO]);

  const filledCount = meals.filter((m) => m.count > 0).length;
  const progress = clampN((filledCount / SLOTS.length) * 100, 0, 100);

  function clearDay() {
    for (const s of SLOTS) clearMeal(s.key, dateISO);
    window.dispatchEvent(new Event("meal-updated"));
  }

  function openSlot(slot: MealSlot) {
    setActiveSlot(slot);
    setLocation("/builder");
  }

  // высота таббара + небольшой запас (под твой UI)
  const stickyBottom = "calc(86px + env(safe-area-inset-bottom))";

  return (
    <div className="min-h-screen bg-[#F6F6F7] overflow-x-hidden">
      <div className="mx-auto w-full max-w-[420px] px-5 pt-5 pb-[140px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium tracking-widest text-slate-500 uppercase">
              Протокол дня
            </div>
            <div className="mt-1 text-2xl font-semibold text-slate-900 leading-tight">
              {formatDateRu(dateISO)}
            </div>
            <div className="mt-1 text-sm font-normal text-slate-500">
              Заполняй приёмы и держи порции в зелёной зоне
            </div>
          </div>

          <button
            onClick={clearDay}
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform"
            title="Очистить день"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Date + progress */}
        <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => setDateISO((d) => isoAddDays(d, -1))}
              className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-transform"
              title="Предыдущий день"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="text-center">
              <div className="text-[11px] font-medium text-slate-500">Дата</div>
              <div className="text-sm font-semibold text-slate-900">
                {formatDateRu(dateISO)}
              </div>
            </div>

            <button
              onClick={() => setDateISO((d) => isoAddDays(d, 1))}
              className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-transform"
              title="Следующий день"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-xs font-medium text-slate-600">
              Заполнено приёмов
            </div>
            <div className="text-xs font-semibold text-slate-900">
              {filledCount}/{SLOTS.length}
            </div>
          </div>

          <div className="mt-2 h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ backgroundColor: "#f59e0b" }}
            />
          </div>

          <div className="mt-2 text-[11px] font-normal text-slate-500">
            Нажми на приём, чтобы добавить продукты или поправить порции.
          </div>
        </div>

        {/* Meals list */}
        <div className="mt-5 space-y-3">
          {meals.map((m) => (
            <button
              key={m.slot}
              onClick={() => openSlot(m.slot)}
              className="w-full text-left bg-white rounded-3xl border border-slate-200 p-4 active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl shrink-0">
                    {m.emoji}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="text-base font-semibold text-slate-900 truncate">
                        {m.label}
                      </div>
                      <div className="text-xs font-normal text-slate-400">
                        {m.time}
                      </div>
                    </div>

                    <div className="mt-1 flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-normal text-slate-500">
                        {m.count ? `${m.count} продукт(ов)` : "пусто"}
                      </span>

                      {m.count > 0 ? (
                        <span
                          className={`px-2 py-1 rounded-xl text-[10px] border ${m.meta.chip}`}
                          title="Риск по приёму"
                        >
                          {m.meta.label}{" "}
                          <span className="opacity-60">
                            x{m.maxScore.toFixed(2)}
                          </span>
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-xl text-[10px] border bg-slate-50 text-slate-500 border-slate-200">
                          Нет данных
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {m.count > 0 ? (
                    <div
                      className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center"
                      title="Заполнено"
                    >
                      <CheckCircle2 size={18} style={{ color: m.meta.color }} />
                    </div>
                  ) : (
                    <div
                      className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center"
                      title="Пока пусто"
                    >
                      <Clock3 size={18} className="text-slate-400" />
                    </div>
                  )}

                  <div className="w-10 h-10 rounded-2xl bg-[#fff7ed] border border-[#fed7aa] flex items-center justify-center text-[#ea580c]">
                    <Plus size={18} />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Bottom CTA (sticky внутри экрана, не fixed к окну IDE) */}
        <div className="sticky z-20 mt-4" style={{ bottom: stickyBottom }}>
          <div className="-mx-5 px-5 pt-3 pb-4 bg-gradient-to-t from-[#F6F6F7] via-[#F6F6F7] to-transparent rounded-t-[32px]">
            <button
              onClick={() => openSlot("breakfast")}
              className="w-full h-14 rounded-3xl font-semibold text-white flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg"
              style={{ backgroundColor: "#f59e0b" }}
              title="Быстро начать (завтрак)"
            >
              <Plus size={18} /> Быстро добавить продукты
            </button>

            <div className="mt-2 text-[11px] font-normal text-slate-500 text-center">
              (по умолчанию откроется “Завтрак”, дальше можно переключить)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
