import { motion } from "framer-motion";
import {
  Play,
  FileText,
  Activity,
  Plus,
  Wheat,
  Milk,
  Apple,
  Candy,
  Leaf,
} from "lucide-react";
import { Link } from "wouter";

// Mock Data for FODMAP Groups (демо)
const FODMAP_GROUPS = [
  { id: 1, name: "Fructans", progress: 65, status: "moderate", icon: Wheat },
  { id: 2, name: "GOS", progress: 20, status: "safe", icon: Leaf },
  { id: 3, name: "Lactose", progress: 10, status: "safe", icon: Milk },
  { id: 4, name: "Fructose", progress: 85, status: "high", icon: Apple },
  { id: 5, name: "Sorbitol", progress: 30, status: "safe", icon: Candy },
  { id: 6, name: "Mannitol", progress: 0, status: "safe", icon: Candy },
] as const;

const RECENT_ITEMS = [
  { id: 1, name: "Овсянка", portion: "50г", safety: "safe", icon: "🥣" },
  { id: 2, name: "Яблоко", portion: "1 шт", safety: "high", icon: "🍎" },
  { id: 3, name: "Миндаль", portion: "10 шт", safety: "moderate", icon: "🥜" },
] as const;

type Level = "safe" | "moderate" | "high";

function badgeClass(level: Level) {
  if (level === "safe") return "bg-green-50 text-green-700 border-green-200";
  if (level === "moderate")
    return "bg-yellow-50 text-yellow-800 border-yellow-200";
  return "bg-red-50 text-red-700 border-red-200";
}

function badgeText(level: Level) {
  if (level === "safe") return "Ок";
  if (level === "moderate") return "Порционно";
  return "Высокий";
}

function levelColor(level: Level) {
  if (level === "safe") return "#22c55e";
  if (level === "moderate") return "#facc15";
  return "#ef4444";
}

export default function HomeScreen() {
  return (
    <div className="min-h-full bg-[#F6F6F7] px-5 pt-5 pb-16">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[13px] font-medium text-slate-600">
            Быстрые действия и сводка
          </div>
        </div>

        <button
          className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center active:scale-95 transition-transform"
          title="Тема"
        >
          <span className="text-xl">☀️</span>
        </button>
      </header>

      {/* Quick actions */}
      <section className="mt-4">
        <div className="grid grid-cols-3 gap-3">
          <Link href="/builder">
            <button className="w-full rounded-3xl border border-slate-200 bg-primary/10 hover:bg-primary/15 active:scale-[0.99] transition-transform px-3 py-3.5 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <Play size={14} />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-medium text-slate-900 leading-tight">
                  Начать
                </div>
                <div className="text-[11px] font-normal text-slate-600 leading-tight">
                  приём
                </div>
              </div>
            </button>
          </Link>

          <Link href="/protocol">
            <button className="w-full rounded-3xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.99] transition-transform px-3 py-3.5 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <FileText size={14} className="text-blue-600" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-medium text-slate-900 leading-tight">
                  Протокол
                </div>
                <div className="text-[11px] font-normal text-slate-600 leading-tight">
                  дня
                </div>
              </div>
            </button>
          </Link>

          <Link href="/profile">
            <button className="w-full rounded-3xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.99] transition-transform px-3 py-3.5 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <Activity size={14} className="text-emerald-600" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[11px] font-medium text-slate-900 leading-tight">
                  Профиль
                </div>
              </div>
            </button>
          </Link>
        </div>
      </section>

      {/* Overview */}
      <section className="mt-6">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-widest">
            Сводка FODMAP
          </div>
          <div className="text-xs font-normal text-slate-400">сегодня</div>
        </div>

        <div className="mt-3 bg-white rounded-3xl border border-slate-200 p-4">
          <div className="grid grid-cols-2 gap-3">
            {FODMAP_GROUPS.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <g.icon
                        size={14}
                        style={{ color: levelColor(g.status as any) }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-slate-900 truncate">
                        {g.name}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`px-2 py-1 rounded-full text-[10px] font-medium border ${badgeClass(g.status as any)}`}
                  >
                    {badgeText(g.status as any)}
                  </div>
                </div>

                <div className="mt-2 h-2 w-full bg-white rounded-full overflow-hidden border border-slate-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${g.progress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: levelColor(g.status as any) }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-[12px] font-normal text-slate-500">
            Демо-блок. Позже заменим на итог по текущему приёму и подсказки.
          </div>
        </div>
      </section>

      {/* Tip */}
      <section className="mt-5">
        <div className="bg-[#F7EADF] rounded-3xl border border-[#EBD3C2] p-4">
          <div className="text-xs font-medium text-slate-700 uppercase tracking-widest">
            Совет дня
          </div>
          <div className="mt-2 text-[13px] font-normal text-slate-800 leading-relaxed">
            Если хочется фруктов, попробуй заменить яблоко на цитрусовые или
            ягоды, чтобы снизить риск по фруктозе.
          </div>

          <Link href="/catalog">
            <button className="mt-3 w-full h-11 rounded-2xl bg-[#F79A3E] text-white font-medium text-sm active:scale-[0.99] transition-transform">
              Открыть каталог
            </button>
          </Link>
        </div>
      </section>

      {/* Recent */}
      <section className="mt-6">
        <div className="flex items-center justify-between px-1">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-widest">
            Недавно
          </div>
        </div>

        <div className="mt-3 space-y-3">
          {RECENT_ITEMS.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200 p-3 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl shrink-0">
                {item.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-900 truncate">
                  {item.name}
                </div>
                <div className="text-[11px] font-normal text-slate-500">
                  {item.portion}
                </div>
              </div>

              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor:
                    item.safety === "safe"
                      ? "#22c55e"
                      : item.safety === "moderate"
                        ? "#facc15"
                        : "#ef4444",
                }}
                title={item.safety}
              />

              <button className="w-9 h-9 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-900 active:scale-95 transition-transform">
                <Plus size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
