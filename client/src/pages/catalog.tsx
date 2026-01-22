import { useState } from "react";
import { Link } from "wouter";
import { Search, ChevronRight } from "lucide-react";
import { CATEGORIES, FOODS } from "@/data/foods";
import { motion, AnimatePresence } from "framer-motion";

export default function CatalogScreen() {
  const [search, setSearch] = useState("");

  const filteredFoods = search 
    ? FOODS.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div className="h-full px-6 pt-6 pb-24 bg-[#FBF9F6] flex flex-col">
      <h1 className="text-3xl font-display font-bold text-[#1A1A1A] mb-6">Каталог</h1>

      {/* Search */}
      <div className="relative mb-8 z-20">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
        <input 
          className="w-full bg-white h-14 pl-12 pr-4 rounded-[20px] shadow-sm border border-white text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/10 transition-all" 
          placeholder="Поиск продуктов..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        {/* Search Results Dropdown */}
        <AnimatePresence>
          {search && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-white rounded-[24px] shadow-xl border border-white/50 max-h-[60vh] overflow-y-auto p-2"
            >
              {filteredFoods.length > 0 ? (
                filteredFoods.map(food => (
                  <Link key={food.id} href={`/food/${food.id}`}>
                    <div className="flex items-center gap-3 p-3 hover:bg-secondary/10 rounded-xl cursor-pointer transition-colors">
                      <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center text-xl">
                        {food.image}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm text-[#1A1A1A]">{food.name}</h4>
                        <span className="text-xs text-muted-foreground">
                          {CATEGORIES.find(c => c.id === food.category)?.name}
                        </span>
                      </div>
                      <ChevronRight size={16} className="text-muted-foreground" />
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  Ничего не найдено
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 gap-6 pb-4 overflow-y-auto">
        {CATEGORIES.map((cat, index) => (
          <Link key={cat.id} href={`/catalog/${cat.id}`}>
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="w-full aspect-[4/3] bg-white rounded-[32px] p-6 flex flex-col items-center justify-center gap-4 shadow-sm border border-white active:scale-95 transition-transform hover:shadow-md group"
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl ${cat.color} shadow-inner group-hover:scale-110 transition-transform`}>
                {cat.icon}
              </div>
              <span className="font-bold text-[#1A1A1A] text-base">{cat.name}</span>
            </motion.button>
          </Link>
        ))}
      </div>
    </div>
  );
}
