import { useState, useMemo } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Heart, Plus, AlertCircle, Info } from "lucide-react";
import { FOODS, CATEGORIES } from "@/data/foods";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Helper to calc scores
function calculateScore(limit: number | undefined, portion: number) {
  if (!limit || limit <= 0) return 0;
  return portion / limit;
}

function getStatusColor(score: number) {
  if (score <= 1.0) return "bg-green-500";
  if (score <= 1.4) return "bg-amber-400";
  return "bg-red-500";
}

function getStatusText(score: number) {
  if (score <= 1.0) return "Низкий";
  if (score <= 1.4) return "Средний";
  return "Высокий";
}

function getGradientColor(score: number) {
  // Gradient logic implementation based on request
  // 0.00–0.15 Pure (Green)
  // ...
  // >1.40 Too much (Red)
  if (score <= 0.15) return "#22c55e"; // Pure Green
  if (score <= 0.45) return "#4ade80"; // Safe Green
  if (score <= 0.80) return "#84cc16"; // Lime
  if (score <= 1.00) return "#facc15"; // Yellow edge
  if (score <= 1.40) return "#fb923c"; // Orange Caution
  return "#ef4444"; // Red Too much
}

const GROUPS = [
  { key: "fructans", label: "Fructans" },
  { key: "gos", label: "GOS" },
  { key: "lactose", label: "Lactose" },
  { key: "fructose", label: "Fructose" },
  { key: "sorbitol", label: "Sorbitol" },
  { key: "mannitol", label: "Mannitol" },
];

export default function FoodDetailScreen() {
  const [, params] = useRoute("/food/:id");
  const food = FOODS.find(f => f.id === params?.id);
  const category = CATEGORIES.find(c => c.id === food?.category);

  const [portion, setPortion] = useState(100);
  const [viewMode, setViewMode] = useState<"traffic" | "gradient">("traffic");

  if (!food) return <div>Not Found</div>;

  const scores = useMemo(() => {
    const s: Record<string, number> = {};
    GROUPS.forEach(g => {
      // @ts-ignore
      s[g.key] = calculateScore(food.limits[g.key], portion);
    });
    return s;
  }, [food, portion]);

  const maxScore = Math.max(...Object.values(scores));
  const mainTrigger = GROUPS.reduce((prev, current) => scores[current.key] > scores[prev.key] ? current : prev);

  const statusColor = viewMode === "traffic" ? getStatusColor(maxScore) : getGradientColor(maxScore);

  return (
    <div className="h-full bg-[#FBF9F6] flex flex-col overflow-hidden">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Header Image Area */}
        <div className="bg-white rounded-b-[40px] shadow-soft border-b border-white p-6 pb-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 opacity-5 -rotate-12 transform translate-x-10 -translate-y-5">
              <span className="text-[150px]">{food.image}</span>
           </div>

           <div className="flex justify-between items-center mb-6 relative z-10">
            <Link href={`/catalog/${food.category}`}>
              <button className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform border border-white">
                <ArrowLeft size={20} />
              </button>
            </Link>
            <button className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur shadow-sm flex items-center justify-center text-red-500 active:scale-95 transition-transform border border-white">
                <Heart size={20} />
            </button>
          </div>

          <div className="flex flex-col items-center relative z-10">
             <div className="text-6xl mb-4 drop-shadow-md">{food.image}</div>
             <h1 className="text-3xl font-display font-bold text-[#1A1A1A] text-center mb-2">{food.name}</h1>
             <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${category?.color} bg-opacity-10`}>
                  {category?.name}
                </span>
             </div>
          </div>
        </div>

        <div className="px-6 pt-6">
           {/* Status Badge */}
           <div className="bg-white rounded-[32px] p-6 shadow-soft border border-white mb-6 flex flex-col items-center gap-3">
              <motion.div 
                animate={{ backgroundColor: statusColor }}
                className="w-full h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-inner transition-colors"
              >
                {viewMode === "traffic" ? getStatusText(maxScore) : maxScore.toFixed(2)}
              </motion.div>
              
              <div className="flex gap-2 w-full">
                 <button 
                   onClick={() => setViewMode("traffic")}
                   className={cn("flex-1 py-2 text-xs font-bold rounded-xl transition-colors", viewMode === "traffic" ? "bg-secondary/20 text-foreground" : "text-muted-foreground")}
                 >
                   🚦 Светофор
                 </button>
                 <button 
                   onClick={() => setViewMode("gradient")}
                   className={cn("flex-1 py-2 text-xs font-bold rounded-xl transition-colors", viewMode === "gradient" ? "bg-secondary/20 text-foreground" : "text-muted-foreground")}
                 >
                   🌈 Градиент
                 </button>
              </div>
           </div>

           {/* Portion Slider */}
           <div className="mb-8">
              <div className="flex justify-between items-end mb-4">
                 <label className="text-sm font-bold text-muted-foreground">Размер порции</label>
                 <span className="text-2xl font-display font-bold text-primary">{portion} <span className="text-sm">г</span></span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="500" 
                step="10"
                value={portion} 
                onChange={(e) => setPortion(Number(e.target.value))}
                className="w-full h-2 bg-secondary/20 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
                 <span>0г</span>
                 <span>250г</span>
                 <span>500г</span>
              </div>
           </div>

           {/* FODMAP Bars */}
           <div className="space-y-4 mb-8">
              <h3 className="font-bold text-lg">Детализация</h3>
              {GROUPS.map(group => {
                 const score = scores[group.key];
                 const isTrigger = score > 1.0;
                 return (
                   <div key={group.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                         <span className={cn(isTrigger ? "text-red-500" : "text-muted-foreground")}>{group.label}</span>
                         <span className={isTrigger ? "text-red-500" : "text-muted-foreground"}>
                           {Math.min(Math.round(score * 100), 200)}%
                         </span>
                      </div>
                      <div className="h-3 w-full bg-white rounded-full overflow-hidden shadow-inner">
                         <motion.div 
                           className={cn("h-full rounded-full", isTrigger ? "bg-red-500" : "bg-green-400")}
                           animate={{ width: `${Math.min(score * 100, 100)}%` }}
                         />
                      </div>
                   </div>
                 )
              })}
           </div>
           
           {food.notes && (
             <div className="bg-orange-50 rounded-2xl p-4 flex gap-3 text-orange-800 text-sm leading-relaxed mb-6">
                <Info className="shrink-0 mt-0.5" size={18} />
                {food.notes}
             </div>
           )}
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="absolute bottom-6 left-6 right-6 z-20">
         <button className="w-full h-14 bg-[#1A1A1A] text-white rounded-[24px] font-bold shadow-xl shadow-black/20 flex items-center justify-center gap-2 active:scale-95 transition-transform">
            <Plus size={20} /> Добавить в приём
         </button>
      </div>
    </div>
  );
}
