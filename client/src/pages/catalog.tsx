import { useState } from "react";
import { Link } from "wouter";
import { Search } from "lucide-react";
import { CATEGORIES } from "@/data/foods";
import { motion } from "framer-motion";

export default function CatalogScreen() {
  const [search, setSearch] = useState("");

  return (
    <div className="h-full px-6 pt-6 pb-24 bg-[#FBF9F6]">
      <h1 className="text-3xl font-display font-bold text-[#1A1A1A] mb-6">Каталог</h1>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
        <input 
          className="w-full bg-white h-14 pl-12 pr-4 rounded-[20px] shadow-sm border border-white text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/10 transition-all" 
          placeholder="Поиск продуктов..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 gap-4">
        {CATEGORIES.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map((cat, index) => (
          <Link key={cat.id} href={`/catalog/${cat.id}`}>
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="w-full aspect-[4/3] bg-white rounded-[24px] p-4 flex flex-col items-center justify-center gap-3 shadow-sm border border-white active:scale-95 transition-transform hover:shadow-md"
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl ${cat.color} shadow-inner`}>
                {cat.icon}
              </div>
              <span className="font-bold text-[#1A1A1A] text-sm">{cat.name}</span>
            </motion.button>
          </Link>
        ))}
      </div>
    </div>
  );
}
