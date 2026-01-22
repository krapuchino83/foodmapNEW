import { useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Search, Heart, Filter } from "lucide-react";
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
    <div className="h-full px-6 pt-6 pb-24 bg-[#FBF9F6] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/catalog">
          <button className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#1A1A1A] active:scale-95 transition-transform border border-white hover:bg-secondary/10">
            <ArrowLeft size={20} />
          </button>
        </Link>
        <h1 className="text-2xl font-display font-bold text-[#1A1A1A] flex items-center gap-2">
          {category?.icon} {category?.name || "Продукты"}
        </h1>
      </div>

      {/* Search & Filter */}
      <div className="space-y-4 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <input 
            className="w-full bg-white h-12 pl-10 pr-4 rounded-2xl shadow-sm border border-white text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all" 
            placeholder={`Поиск в категории ${category?.name}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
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
                "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border shadow-sm",
                filter === f.id 
                  ? "bg-primary text-white border-primary shadow-lg shadow-orange-200" 
                  : "bg-white text-foreground border-white hover:bg-secondary/10"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-24 -mx-6 px-6 pt-2">
        {filteredFoods.map((food, index) => {
          const status = getStatus(food);
          const statusColor = 
            status === 'low' ? 'bg-green-500 shadow-green-200' :
            status === 'portion' ? 'bg-amber-400 shadow-amber-200' :
            'bg-red-500 shadow-red-200';
            
          return (
            <Link key={food.id} href={`/food/${food.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-5 rounded-[28px] shadow-sm border border-white flex items-center gap-5 active:scale-[0.98] transition-transform hover:shadow-md cursor-pointer"
              >
                <div className="w-16 h-16 bg-secondary/10 rounded-3xl flex items-center justify-center text-4xl shrink-0">
                  {food.image}
                </div>
                
                <div className="flex-1 min-w-0 py-1">
                  <h3 className="font-bold text-[#1A1A1A] truncate text-lg">{food.name}</h3>
                  <div className="flex items-center gap-2.5 mt-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${statusColor} shadow-[0_0_8px_currentColor]`} />
                    <span className="text-sm font-bold text-muted-foreground">
                      {status === 'low' ? 'Без ограничений' : status === 'portion' ? 'Осторожно' : 'Высокий риск'}
                    </span>
                  </div>
                </div>

                {food.isFavorite && <Heart size={24} className="text-red-500 fill-red-500" />}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
