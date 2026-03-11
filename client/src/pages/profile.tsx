import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Settings, Zap, Target, Activity } from "lucide-react";
import { Link } from "wouter";

const DATA = [
  { name: "Углеводы", value: 400, color: "#F59E0B", g: "210г" }, // amber
  { name: "Белки", value: 300, color: "#FB923C", g: "150г" }, // orange
  { name: "Жиры", value: 300, color: "#22C55E", g: "80г" }, // green
];

export default function ProfileScreen() {
  const total = useMemo(
    () => DATA.reduce((acc, x) => acc + (x.value || 0), 0),
    [],
  );

  return (
    <div className="min-h-screen bg-[#F6F6F7] px-5 pt-5 pb-[140px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
            Профиль
          </div>
          <div className="mt-1 text-2xl font-semibold text-slate-900">
            Данные и цели
          </div>
          <div className="mt-1 text-[12px] font-medium text-slate-500">
            Норма, активность и макро-расклад
          </div>
        </div>

        <Link href="/settings">
          <button
            className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-transform"
            title="Настройки"
          >
            <Settings size={20} />
          </button>
        </Link>
      </div>

      {/* Profile card */}
      <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-4 relative overflow-hidden">
        <div className="absolute -top-6 -right-6 opacity-[0.06]">
          <Activity size={140} className="text-slate-900" />
        </div>

        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-orange-50 border border-orange-100 flex items-center justify-center text-2xl shrink-0">
            👤
          </div>

          <div className="min-w-0">
            <div className="text-base font-semibold text-slate-900 truncate">
              Алексей Иванов
            </div>

            <div className="mt-1 flex items-center gap-2 flex-wrap">
              <span className="inline-flex px-2.5 py-1 rounded-full text-[10px] font-semibold bg-orange-50 text-orange-700 border border-orange-100">
                Premium
              </span>
              <span className="text-[12px] font-medium text-slate-500">
                С нами 1 год
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main card */}
      <div className="mt-4 bg-white rounded-3xl border border-slate-200 p-4">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
              Дневная норма
            </div>

            <div className="mt-1 flex items-baseline gap-2">
              <div className="text-3xl font-semibold text-slate-900">2100</div>
              <div className="text-[12px] font-semibold text-slate-500 uppercase">
                ккал
              </div>
            </div>

            <div className="mt-2 text-[12px] font-medium text-slate-500">
              Подстроим под тебя позже (в v0.2)
            </div>
          </div>

          <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-orange-600 shrink-0">
            <Target size={20} />
          </div>
        </div>

        {/* Chart */}
        <div className="mt-4 bg-slate-50 rounded-3xl border border-slate-200 p-4">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
            Макросы
          </div>

          <div className="mt-3 relative h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={74}
                  outerRadius={98}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={10}
                >
                  {DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-orange-600">
                <Zap size={18} />
              </div>
              <div className="mt-2 text-[12px] font-semibold text-slate-800">
                Активен
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                сегодня
              </div>
            </div>
          </div>

          {/* List */}
          <div className="mt-3 space-y-2">
            {DATA.map((item) => {
              const pct =
                total > 0 ? Math.round((item.value / total) * 100) : 0;

              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 p-3 bg-white rounded-2xl border border-slate-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="text-[13px] font-semibold text-slate-800 truncate">
                      {item.name}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-[13px] font-semibold text-slate-900">
                      {item.g}
                    </div>
                    <div className="text-[10px] font-semibold px-2 py-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-500">
                      {pct}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 text-[11px] font-medium text-slate-500">
            Это пока демо-цифры. Дальше привяжем к твоим продуктам и дневнику.
          </div>
        </div>
      </div>
    </div>
  );
}
