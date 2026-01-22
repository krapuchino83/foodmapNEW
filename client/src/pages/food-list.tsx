import { useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Search, Heart } from "lucide-react";
import { FOODS, CATEGORIES, Food } from "@/data/foods";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type FilterType = "all" | "low" | "portion" | "high" | "favorites";

function getStatus(food: Food, portion = 100): "low" | "portion" | "high" {
  // Simplified logic for list view (assuming standard 100g portion for quick check)
  // Real app might use a standard serving size defined in data
  const maxScore = Math.max(
    ...Object.values(food.limits).map(limit => (limit && limit > 0) ? 100 / limit : 0)
  );
  
  if (maxScore <= 1.0) return "low";
  if (maxScore <= 1.4) return "portion";
  return "high";
}

export default function FoodListScreen() {
  const [, params] = useRoute("/catalog/:categoryId");
  const categoryId = params?.categoryId;
  const category = CATEGORIES.find(c => c.id === categoryId);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  const filteredFoods = FOODS.filter(food => {
    if (categoryId && food.category !== categoryId) return false;
    if (search && !food.name.toLowerCase().includes(search.toLowerCase())) return false;
    
    // Logic for filters
    const status = getStatus(food);
    if (filter === "favorites" && !food.isFavorite) return false;
    if (filter === "low" && status !== "low") return false;
    if (filter === "portion" && status !== "portion") return false;
    if (filter === "high" && status !== "high") return false;
    
    return true;
  });

  return (
    <div className="h-full px-6 pt-10 pb-24 bg-[#FBF9F6] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-6 mb-8">
        <Link href="/catalog">
          <button className="w-12 h-12 rounded-[20px] bg-white shadow-soft flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform border border-white hover:bg-secondary/10">
            <ArrowLeft size={22} />
          </button>
        </Link>
        <h1 className="text-3xl font-display font-black text-[#1A1A1A] flex items-center gap-3">
          <span className="text-4xl">{category?.icon}</span> {category?.name || "Продукты"}
        </h1>
      </div>

      {/* Search & Filter */}
      <div className="space-y-6 mb-8">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <input 
            className="w-full bg-white h-14 pl-12 pr-6 rounded-[24px] shadow-sm border border-white text-base font-bold outline-none focus:ring-4 focus:ring-primary/10 transition-all placeholder:font-medium" 
            placeholder={`Поиск в категории ${category?.name}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-6 px-6">
          {[
            { id: "all", label: "Все" },
            { id: "low", label: "🟢 Низкий" },
            { id: "portion", label: "🟡 Порционно" },
            { id: "high", label: "🔴 Высокий" },
            { id: "favorites", label: "❤️ Избранное" },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as FilterType)}
              className={cn(
                "px-5 py-2.5 rounded-[18px] text-xs font-black whitespace-nowrap transition-all border flex items-center justify-center",
                filter === f.id 
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-lg scale-105" 
                  : "bg-white text-foreground border-white shadow-sm hover:scale-105"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-20 -mx-6 px-6 no-scrollbar">
        {filteredFoods.map((food, index) => {
          const status = getStatus(food);
          const statusColor = 
            status === 'low' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' :
            status === 'portion' ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]' :
            'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]';
            
          return (
            <Link key={food.id} href={`/food/${food.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-5 rounded-[32px] shadow-sm border border-white flex items-center gap-5 active:scale-[0.98] transition-transform hover:shadow-lg cursor-pointer group"
              >
                <div className="w-16 h-16 bg-slate-50 rounded-[22px] flex items-center justify-center text-4xl shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-300">
                  {food.image}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-[#1A1A1A] truncate text-lg mb-1">{food.name}</h3>
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${statusColor}`} />
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                      {status === 'low' ? 'Без ограничений' : status === 'portion' ? 'Осторожно' : 'Высокий риск'}
                    </span>
                  </div>
                </div>

                {food.isFavorite && (
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                    <Heart size={20} className="text-red-500 fill-red-500" />
                  </div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
