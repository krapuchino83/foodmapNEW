import { motion } from "framer-motion";
import { Play, FileText, Activity, Plus } from "lucide-react";
import { Link, useLocation } from "wouter";

/**
 * Главная (облегчённая типографика + больше воздуха)
 * Сейчас блок "Сводка FODMAP" и "Недавно" демо.
 * Позже можно подключить реальные данные из meal-storage.
 */

const FODMAP_GROUPS = [
  { id: 1, name: "Fructans", progress: 65, status: "moderate" as const },
  { id: 2, name: "GOS", progress: 20, status: "safe" as const },
  { id: 3, name: "Lactose", progress: 10, status: "safe" as const },
  { id: 4, name: "Fructose", progress: 85, status: "high" as const },
  { id: 5, name: "Sorbitol", progress: 30, status: "safe" as const },
  { id: 6, name: "Mannitol", progress: 0, status: "safe" as const },
];

const RECENT_ITEMS = [
  {
    id: 1,
    name: "Овсянка",
    portion: "50г",
    safety: "safe" as const,
    icon: "🥣",
  },
  {
    id: 2,
    name: "Яблоко",
    portion: "1шт",
    safety: "high" as const,
    icon: "🍎",
  },
  {
    id: 3,
    name: "Миндаль",
    portion: "10шт",
    safety: "moderate" as const,
    icon: "🥜",
  },
];

function chipStatus(status: "safe" | "moderate" | "high") {
  if (status === "safe") return "bg-green-50 text-green-700 border-green-100";
  if (status === "moderate")
    return "bg-yellow-50 text-yellow-800 border-yellow-200";
  return "bg-red-50 text-red-700 border-red-100";
}

function barColor(status: "safe" | "moderate" | "high") {
  if (status === "safe") return "bg-green-400";
  if (status === "moderate") return "bg-yellow-400";
  return "bg-red-400";
}

function dotColor(safety: "safe" | "moderate" | "high") {
  if (safety === "safe") return "bg-green-400";
  if (safety === "moderate") return "bg-yellow-400";
  return "bg-red-400";
}

export default function HomeScreen() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-full bg-[#F6F6F7] px-5 pt-5 pb-24">
      {/* Header */}
      <header className="flex items-start justify-between">
        <div>
          <div className="text-[11px] font-semibold text-slate-500 tracking-widest uppercase">
            Главная
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Сегодня
          </h1>
          <div className="mt-1 text-sm text-slate-500">
            Быстрые действия и сводка
          </div>
        </div>

        <button
          className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-transform"
          title="Тема/настройки позже"
        >
          ☀️
        </button>
      </header>

      {/* Quick actions */}
      <div className="mt-5">
        <div className="bg-white border border-slate-200 rounded-3xl p-2">
          <div className="grid grid-cols-3 gap-2">
            <Link href="/builder">
              <button className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-left active:scale-[0.99] transition-transform">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-orange-100 flex items-center justify-center">
                    <Play size={16} className="text-orange-700" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-slate-900 leading-tight">
                      Начать
                    </div>
                    <div className="text-[11px] text-slate-500 leading-tight">
                      приём
                    </div>
                  </div>
                </div>
              </button>
            </Link>

            <Link href="/protocol">
              <button className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-left active:scale-[0.99] transition-transform">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-blue-50 flex items-center justify-center">
                    <FileText size={16} className="text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-slate-700 leading-tight">
                      Протокол
                    </div>
                    <div className="text-[11px] text-slate-500 leading-tight">
                      дня
                    </div>
                  </div>
                </div>
              </button>
            </Link>

            <Link href="/profile">
              <button className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-left active:scale-[0.99] transition-transform">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-green-50 flex items-center justify-center">
                    <Activity size={16} className="text-green-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-slate-700 leading-tight">
                      Профиль
                    </div>
                  </div>
                </div>
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Summary */}
      <section className="mt-5">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            Сводка FODMAP
          </div>
          <div className="text-xs text-slate-500">сегодня</div>
        </div>

        <div className="mt-3 bg-white border border-slate-200 rounded-3xl p-4">
          <div className="grid grid-cols-2 gap-3">
            {FODMAP_GROUPS.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[12px] font-semibold text-slate-900 truncate">
                    {g.name}
                  </div>
                  <div
                    className={`text-[10px] px-2 py-1 rounded-full border ${chipStatus(g.status)}`}
                  >
                    {g.status === "safe"
                      ? "Ок"
                      : g.status === "moderate"
                        ? "Порционно"
                        : "Высокий"}
                  </div>
                </div>

                <div className="mt-2 h-2 w-full rounded-full bg-white border border-slate-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${g.progress}%` }}
                    transition={{ duration: 0.8 }}
                    className={`h-full ${barColor(g.status)}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-[11px] text-slate-500">
            Демо-блок. Позже заменим на итоги по текущему приёму и подсказки.
          </div>
        </div>
      </section>

      {/* Tip */}
      <section className="mt-5">
        <div className="bg-[#F3E6D9] border border-[#EAD7C5] rounded-3xl p-4">
          <div className="text-[12px] font-semibold text-slate-800 tracking-widest uppercase">
            Совет дня
          </div>
          <div className="mt-2 text-sm text-slate-800 leading-relaxed">
            Если хочется фруктов, попробуй заменить яблоко на цитрусовые или
            ягоды, чтобы снизить риск по фруктозе.
          </div>

          <button
            onClick={() => setLocation("/catalog")}
            className="mt-4 w-full h-11 rounded-2xl bg-orange-500 text-white font-semibold active:scale-95 transition-transform"
          >
            Открыть каталог
          </button>
        </div>
      </section>

      {/* Recent */}
      <section className="mt-6">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-1">
          Недавно
        </div>

        <div className="mt-3 space-y-2">
          {RECENT_ITEMS.map((it, idx) => (
            <motion.div
              key={it.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-slate-200 rounded-3xl p-3 flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl">
                {it.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-slate-900 truncate">
                  {it.name}
                </div>
                <div className="text-[11px] text-slate-500">{it.portion}</div>
              </div>

              <div
                className={`w-2.5 h-2.5 rounded-full ${dotColor(it.safety)}`}
              />
              <button className="w-9 h-9 rounded-2xl bg-white border border-slate-200 flex items-center justify-center active:scale-95 transition-transform">
                <Plus size={16} className="text-slate-700" />
              </button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
