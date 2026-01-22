import { motion } from "framer-motion";
import { 
  Play, 
  FileText, 
  Activity, 
  Lightbulb, 
  Plus, 
  Droplet,
  Wheat,
  Milk,
  Apple,
  Candy,
  Leaf
} from "lucide-react";
import { Link } from "wouter";

// Mock Data for FODMAP Groups
const FODMAP_GROUPS = [
  { id: 1, name: "Fructans", progress: 65, status: "moderate", icon: Wheat, color: "text-amber-500", barColor: "bg-amber-400" },
  { id: 2, name: "GOS", progress: 20, status: "safe", icon: Leaf, color: "text-green-500", barColor: "bg-green-400" },
  { id: 3, name: "Lactose", progress: 10, status: "safe", icon: Milk, color: "text-blue-500", barColor: "bg-blue-400" },
  { id: 4, name: "Fructose", progress: 85, status: "high", icon: Apple, color: "text-red-500", barColor: "bg-red-400" },
  { id: 5, name: "Sorbitol", progress: 30, status: "safe", icon: Candy, color: "text-purple-500", barColor: "bg-purple-400" },
  { id: 6, name: "Mannitol", progress: 0, status: "safe", icon: Droplet, color: "text-cyan-500", barColor: "bg-cyan-400" },
];

const RECENT_ITEMS = [
  { id: 1, name: "Овсянка", portion: "50г", safety: "safe", icon: "🥣" },
  { id: 2, name: "Яблоко", portion: "1 шт", safety: "high", icon: "🍎" },
  { id: 3, name: "Миндаль", portion: "10 шт", safety: "moderate", icon: "🥜" },
];

export default function HomeScreen() {
  return (
    <div className="px-6 pb-24 pt-10 bg-[#FBF9F6] min-h-full">
      {/* 1. Header */}
      <header className="mb-10 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-display font-black text-[#1A1A1A] leading-tight mb-2">
            Привет, <span className="text-primary">Алексей</span>!
          </h1>
          <p className="text-sm text-muted-foreground font-bold flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
            Ваш FODMAP статус в норме
          </p>
        </div>
        <div className="w-14 h-14 rounded-[22px] bg-white shadow-soft flex items-center justify-center text-primary border border-white">
          <span className="text-3xl">☀️</span>
        </div>
      </header>

      {/* 2. Quick Actions */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <Link href="/builder">
          <button className="flex flex-col items-center gap-3 group w-full">
            <div className="w-full aspect-square rounded-[32px] bg-[#1A1A1A] text-white flex items-center justify-center shadow-2xl group-active:scale-90 transition-transform">
              <Play size={32} fill="currentColor" className="ml-1" />
            </div>
            <span className="text-[11px] font-black text-center leading-tight text-foreground uppercase tracking-wide">Начать<br/>приём</span>
          </button>
        </Link>
        
        <Link href="/protocol">
          <button className="flex flex-col items-center gap-3 group w-full">
            <div className="w-full aspect-square rounded-[32px] bg-white text-[#1A1A1A] flex items-center justify-center shadow-soft border border-white group-active:scale-90 transition-transform hover:shadow-lg">
              <FileText size={32} />
            </div>
            <span className="text-[11px] font-bold text-center leading-tight text-muted-foreground uppercase tracking-wide">Мой<br/>протокол</span>
          </button>
        </Link>

        <Link href="/profile">
          <button className="flex flex-col items-center gap-3 group w-full">
            <div className="w-full aspect-square rounded-[32px] bg-white text-[#1A1A1A] flex items-center justify-center shadow-soft border border-white group-active:scale-90 transition-transform hover:shadow-lg">
              <Activity size={32} />
            </div>
            <span className="text-[11px] font-bold text-center leading-tight text-muted-foreground uppercase tracking-wide">Профиль<br/>рисков</span>
          </button>
        </Link>
      </div>

      {/* 3. Progress Overview */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-5 px-2">
          <h2 className="text-lg font-black text-[#1A1A1A]">FODMAP Нагрузка</h2>
          <span className="text-[10px] font-bold text-muted-foreground bg-white px-3 py-1.5 rounded-full border border-white shadow-sm uppercase tracking-wider">Сегодня</span>
        </div>
        
        <div className="bg-white rounded-[40px] p-6 shadow-soft border border-white grid grid-cols-2 gap-x-8 gap-y-8">
          {FODMAP_GROUPS.map((group) => (
            <div key={group.id} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <group.icon size={16} className={group.color} />
                  <span className="text-xs font-black text-foreground/90">{group.name}</span>
                </div>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg border 
                  ${group.status === 'safe' ? 'bg-green-50 text-green-600 border-green-100' : 
                    group.status === 'moderate' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                    'bg-red-50 text-red-600 border-red-100'}`}>
                  {group.status === 'safe' ? 'OK' : group.status === 'moderate' ? '1.5x' : 'HIGH'}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${group.progress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${group.barColor}`} 
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Tip / Motivation */}
      <section className="mb-10">
        <div className="bg-gradient-to-br from-[#1A1A1A] to-stone-800 rounded-[32px] p-6 text-white shadow-xl shadow-stone-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12 scale-150">
            <Lightbulb size={120} />
          </div>
          <div className="relative z-10 flex gap-5 items-start">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/10">
              <Lightbulb size={24} className="text-amber-300 fill-amber-300" />
            </div>
            <div>
              <h3 className="font-black text-lg mb-2 text-amber-50">Совет дня</h3>
              <p className="text-sm font-medium text-stone-300 leading-relaxed">
                Замените яблоки на цитрусовые, чтобы снизить уровень фруктозы сегодня. Это поможет избежать дискомфорта к вечеру.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Recent Items */}
      <section>
        <div className="flex justify-between items-center mb-5 px-2">
          <h2 className="text-lg font-black text-[#1A1A1A]">Недавно добавлено</h2>
        </div>

        <div className="space-y-4">
          {RECENT_ITEMS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 pr-5 rounded-[28px] shadow-sm border border-white flex items-center gap-5 active:scale-[0.98] transition-transform hover:shadow-md"
            >
              <div className="w-14 h-14 bg-slate-50 rounded-[20px] flex items-center justify-center text-3xl shadow-inner">
                {item.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-black text-base text-[#1A1A1A]">{item.name}</h3>
                <p className="text-xs text-muted-foreground font-bold mt-0.5">{item.portion}</p>
              </div>
              
              <div className={`w-3 h-3 rounded-full border-2 border-white shadow-sm 
                ${item.safety === 'safe' ? 'bg-green-400' : 
                  item.safety === 'moderate' ? 'bg-amber-400' : 
                  'bg-red-400'}`} 
              />
              
              <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-foreground hover:bg-[#1A1A1A] hover:text-white transition-colors ml-2 border border-slate-100">
                <Plus size={20} />
              </button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
