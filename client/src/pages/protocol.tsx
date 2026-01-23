import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Trash2,
  CalendarDays,
} from "lucide-react";

import {
  MealSlot,
  clearMeal,
  getActiveDate,
  getMeal,
  getTodayLocalISO,
  setActiveDate,
  setActiveSlot,
} from "@/lib/meal-storage";

const SLOTS: { key: MealSlot; label: string; emoji: string }[] = [
  { key: "breakfast", label: "Завтрак", emoji: "🍳" },
  { key: "lunch", label: "Обед", emoji: "🍲" },
  { key: "dinner", label: "Ужин", emoji: "🍛" },
  { key: "snack", label: "Перекус", emoji: "🍎" },
];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function addDaysISO(dateISO: string, deltaDays: number) {
  // чтобы не ловить DST-косяки, ставим "полдень"
  const d = new Date(`${dateISO}T12:00:00`);
  d.setDate(d.getDate() + deltaDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function prettyDate(dateISO: string) {
  // YYYY-MM-DD -> DD.MM
  const [y, m, d] = dateISO.split("-");
  if (!y || !m || !d) return dateISO;
  return `${d}.${m}`;
}

export default function ProtocolScreen() {
  const [, setLocation] = useLocation();

  const [dateISO, setDateISO] = useState<string>(() => getActiveDate());
  const [tick, setTick] = useState(0);

  // если где-то (в конструкторе) поменяли дату/слот и заэмитили meal-updated
  useEffect(() => {
    const onUpdate = () => {
      setDateISO(getActiveDate());
      setTick((x) => x + 1);
    };
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, []);

  const steps = useMemo(() => {
    return SLOTS.map((s) => {
      const items = getMeal(s.key, dateISO);
      const count = items?.length ?? 0;
      const done = count > 0;
      return { ...s, done, count };
    });
    // tick нужен, чтобы пересчитать после очистки/добавления
  }, [dateISO, tick]);

  const doneCount = steps.filter((s) => s.done).length;
  const progress = clamp(doneCount / steps.length, 0, 1);

  function goToday() {
    const t = getTodayLocalISO();
    setActiveDate(t);
    setDateISO(t);
    setTick((x) => x + 1);
  }

  function goDay(delta: number) {
    const next = addDaysISO(dateISO, delta);
    setActiveDate(next);
    setDateISO(next);
    setTick((x) => x + 1);
  }

  function openMeal(slot: MealSlot) {
    setActiveDate(dateISO);
    setActiveSlot(slot);
    setLocation("/builder");
  }

  function clearSlot(slot: MealSlot) {
    clearMeal(slot, dateISO);
    setTick((x) => x + 1);
  }

  return (
    <div className="min-h-full bg-[#F6F6F7] px-5 pt-5 pb-16">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
            Протокол
          </div>
          <div className="mt-1 text-xl font-semibold text-slate-900">
            День: {prettyDate(dateISO)}
          </div>
          <div className="mt-1 text-[12px] font-medium text-slate-500">
            Прогресс: {doneCount}/{steps.length}
          </div>
        </div>

        <button
          onClick={goToday}
          className="h-11 px-3 rounded-2xl bg-white border border-slate-200 text-slate-800 flex items-center gap-2 active:scale-95 transition-transform"
          title="Сегодня"
        >
          <CalendarDays size={16} className="text-slate-600" />
          <span className="text-[12px] font-semibold">Сегодня</span>
        </button>
      </header>

      {/* Date nav */}
      <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-2 flex items-center justify-between">
        <button
          onClick={() => goDay(-1)}
          className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center active:scale-95 transition-transform"
          title="Вчера"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="px-2 text-center">
          <div className="text-[12px] font-semibold text-slate-700">
            {dateISO}
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            листай день
          </div>
        </div>

        <button
          onClick={() => goDay(1)}
          className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center active:scale-95 transition-transform"
          title="Завтра"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-4">
        <div className="flex items-center justify-between">
          <div className="text-[12px] font-semibold text-slate-700">
            Заполнено приёмов
          </div>
          <div className="text-[12px] font-semibold text-slate-600">
            {Math.round(progress * 100)}%
          </div>
        </div>

        <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="mt-5 space-y-3">
        {steps.map((s) => (
          <div
            key={s.key}
            className="bg-white rounded-3xl border border-slate-200 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                  {s.emoji}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {s.done ? (
                      <CheckCircle2 size={16} className="text-green-600" />
                    ) : (
                      <Circle size={16} className="text-slate-400" />
                    )}
                    <div className="text-[14px] font-semibold text-slate-900 truncate">
                      {s.label}
                    </div>
                  </div>

                  <div className="mt-1 text-[12px] font-medium text-slate-500">
                    {s.count > 0 ? `Добавлено: ${s.count}` : "Пока пусто"}
                  </div>
                </div>
              </div>

              <button
                onClick={() => clearSlot(s.key)}
                className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform"
                title="Очистить этот приём"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="mt-3">
              <button
                onClick={() => openMeal(s.key)}
                className="w-full h-11 rounded-2xl bg-slate-900 text-white text-[13px] font-semibold active:scale-95 transition-transform"
              >
                Открыть конструктор
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div className="mt-5 text-[11px] font-medium text-slate-500">
        В v0.1 протокол = список приёмов по дням. Позже можно добавить привычки
        и напоминания, если понадобится.
      </div>
    </div>
  );
}
