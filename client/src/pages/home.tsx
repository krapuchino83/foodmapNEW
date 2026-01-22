import { motion } from "framer-motion";
import { 
  Play, 
  FileText, 
  Activity, 
  Lightbulb, 
  Plus, 
  ChevronRight,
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
    <div className="px-6 pb-24 pt-6 bg-[#FBF9F6] min-h-full">
      {/* 1. Header */}
      <header className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-display font-bold text-[#1A1A1A] leading-tight mb-1">
            Привет, <span className="text-primary">Алексей</span>!
          </h1>
          <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Сегодняшний прогресс по FODMAP
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white shadow-soft flex items-center justify-center text-primary border border-white">
          <span className="text-2xl">☀️</span>
        </div>
      </header>

      {/* 2. Quick Actions */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <Link href="/builder">
          <button className="flex flex-col items-center gap-2 group w-full">
            <div className="w-full aspect-square rounded-[24px] bg-primary text-white flex items-center justify-center shadow-lg shadow-orange-200 group-active:scale-95 transition-transform">
              <Play size={28} fill="currentColor" className="ml-1" />
            </div>
            <span className="text-[11px] font-bold text-center leading-tight text-foreground/80">Начать<br/>приём</span>
          </button>
        </Link>
        
        <Link href="/protocol">
          <button className="flex flex-col items-center gap-2 group w-full">
            <div className="w-full aspect-square rounded-[24px] bg-white text-primary flex items-center justify-center shadow-soft border border-white group-active:scale-95 transition-transform">
              <FileText size={28} />
            </div>
            <span className="text-[11px] font-bold text-center leading-tight text-foreground/80">Продолжить<br/>протокол</span>
          </button>
        </Link>

        <Link href="/profile">
          <button className="flex flex-col items-center gap-2 group w-full">
            <div className="w-full aspect-square rounded-[24px] bg-white text-primary flex items-center justify-center shadow-soft border border-white group-active:scale-95 transition-transform">
              <Activity size={28} />
            </div>
            <span className="text-[11px] font-bold text-center leading-tight text-foreground/80">Профиль<br/>толерантности</span>
          </button>
        </Link>
      </div>

      {/* 3. Progress Overview */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-lg font-bold text-[#1A1A1A]">FODMAP Нагрузка</h2>
          <span className="text-xs font-bold text-muted-foreground bg-white px-2 py-1 rounded-lg border border-border/50">Сегодня</span>
        </div>
        
        <div className="bg-white rounded-[32px] p-5 shadow-soft border border-white grid grid-cols-2 gap-x-6 gap-y-6">
          {FODMAP_GROUPS.map((group) => (
            <div key={group.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <group.icon size={14} className={group.color} />
                  <span className="text-xs font-bold text-foreground/90">{group.name}</span>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full 
                  ${group.status === 'safe' ? 'bg-green-100 text-green-700' : 
                    group.status === 'moderate' ? 'bg-amber-100 text-amber-700' : 
                    'bg-red-100 text-red-700'}`}>
                  {group.status === 'safe' ? 'OK' : group.status === 'moderate' ? '1 порц' : 'High'}
                </span>
              </div>
              <div className="h-2 w-full bg-secondary/10 rounded-full overflow-hidden">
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
      <section className="mb-8">
        <div className="bg-gradient-to-br from-primary to-orange-400 rounded-[24px] p-5 text-white shadow-lg shadow-orange-200/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Lightbulb size={80} />
          </div>
          <div className="relative z-10 flex gap-4 items-start">
            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
              <Lightbulb size={20} className="text-white fill-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">Совет дня</h3>
              <p className="text-sm font-medium text-orange-50 leading-relaxed">
                Попробуйте заменить яблоки на цитрусовые, чтобы снизить уровень фруктозы сегодня.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Recent Items */}
      <section>
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-lg font-bold text-[#1A1A1A]">Недавно добавлено</h2>
        </div>

        <div className="space-y-3">
          {RECENT_ITEMS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-3 pr-4 rounded-[20px] shadow-sm border border-white flex items-center gap-4 active:scale-[0.99] transition-transform"
            >
              <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center text-2xl">
                {item.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm text-[#1A1A1A]">{item.name}</h3>
                <p className="text-xs text-muted-foreground font-medium">{item.portion}</p>
              </div>
              
              <div className={`w-3 h-3 rounded-full 
                ${item.safety === 'safe' ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 
                  item.safety === 'moderate' ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 
                  'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]'}`} 
              />
              
              <button className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-foreground hover:bg-primary hover:text-white transition-colors ml-2">
                <Plus size={16} />
              </button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
