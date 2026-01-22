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
    <div className="h-full px-6 pt-10 pb-24 bg-[#FBF9F6] flex flex-col">
      <h1 className="text-3xl font-display font-black text-[#1A1A1A] mb-8">Каталог</h1>

      {/* Search */}
      <div className="relative mb-10 z-20">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
        <input 
          className="w-full bg-white h-16 pl-14 pr-6 rounded-[28px] shadow-soft border border-white text-foreground font-bold placeholder:text-muted-foreground placeholder:font-medium outline-none focus:ring-4 focus:ring-primary/10 transition-all text-lg" 
          placeholder="Поиск продуктов..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        {/* Search Results Dropdown */}
        <AnimatePresence>
          {search && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full left-0 right-0 mt-4 bg-white/90 backdrop-blur-xl rounded-[32px] shadow-2xl border border-white/50 max-h-[60vh] overflow-y-auto p-3 z-30"
            >
              {filteredFoods.length > 0 ? (
                filteredFoods.map(food => (
                  <Link key={food.id} href={`/food/${food.id}`}>
                    <div className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-[24px] cursor-pointer transition-colors group">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                        {food.image}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-black text-base text-[#1A1A1A]">{food.name}</h4>
                        <span className="text-xs font-bold text-muted-foreground">
                          {CATEGORIES.find(c => c.id === food.category)?.name}
                        </span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-300 group-hover:text-[#1A1A1A] transition-colors shadow-sm">
                        <ChevronRight size={18} />
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground font-bold">
                  Ничего не найдено 😔
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 gap-5 pb-4 overflow-y-auto no-scrollbar">
        {CATEGORIES.map((cat, index) => (
          <Link key={cat.id} href={`/catalog/${cat.id}`}>
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="w-full aspect-[4/3.5] bg-white rounded-[32px] p-6 flex flex-col items-center justify-center gap-4 shadow-soft border border-white active:scale-95 transition-all hover:shadow-lg group relative overflow-hidden"
            >
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity ${cat.color.split(" ")[0]}`} />
              
              <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center text-4xl ${cat.color} bg-opacity-20 shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                {cat.icon}
              </div>
              <span className="font-black text-[#1A1A1A] text-sm tracking-wide">{cat.name}</span>
            </motion.button>
          </Link>
        ))}
      </div>
    </div>
  );
}
