import { motion } from "framer-motion";
import { Search, Flame, Clock, Star, ArrowRight } from "lucide-react";
import { useState } from "react";

// Mock Data
const POPULAR_MEALS = [
  { id: 1, name: "Авокадо Тост", cals: 320, time: "10 мин", rating: 4.8, image: "🥑" },
  { id: 2, name: "Ягодный Боул", cals: 240, time: "5 мин", rating: 4.9, image: "🫐" },
  { id: 3, name: "Салат с Лососем", cals: 450, time: "25 мин", rating: 4.7, image: "🥗" },
];

const CATEGORIES = [
  { id: 1, name: "Завтрак", icon: "🥐" },
  { id: 2, name: "Обед", icon: "🥪" },
  { id: 3, name: "Ужин", icon: "🍝" },
  { id: 4, name: "Перекус", icon: "🥨" },
];

export default function HomeScreen() {
  const [activeCategory, setActiveCategory] = useState("Завтрак");

  return (
    <div className="px-6 pb-24 pt-2">
      {/* Header */}
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground leading-tight">
            Вкусная и <br />
            <span className="text-primary">Полезная Еда</span>
          </h1>
        </div>
        <div className="w-12 h-12 rounded-full bg-secondary/30 flex items-center justify-center border border-white">
          <span className="text-xl">👩‍🍳</span>
        </div>
      </header>

      {/* Search Bar */}
      <div className="relative mb-8 group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Найти рецепт..."
          className="w-full bg-white h-14 pl-12 pr-4 rounded-2xl shadow-sm border-none focus:ring-2 focus:ring-primary/20 text-foreground placeholder:text-muted-foreground outline-none transition-all"
        />
      </div>

      {/* Categories */}
      <div className="mb-8">
        <h2 className="text-lg font-bold mb-4 px-1">Категории</h2>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.name)}
              className={`flex items-center gap-2 px-4 py-3 rounded-full whitespace-nowrap transition-all duration-300 ${
                activeCategory === cat.name
                  ? "bg-primary text-white shadow-lg shadow-primary/30"
                  : "bg-white text-foreground shadow-sm"
              }`}
            >
              <span className="text-lg">{cat.icon}</span>
              <span className="font-medium text-sm">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Popular Section */}
      <div>
        <div className="flex justify-between items-end mb-4 px-1">
          <h2 className="text-xl font-bold">Популярное</h2>
          <button className="text-primary text-sm font-medium flex items-center gap-1">
            Все <ArrowRight size={14} />
          </button>
        </div>

        <div className="space-y-4">
          {POPULAR_MEALS.map((meal, index) => (
            <motion.div
              key={meal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="clay-card p-4 flex gap-4 items-center group active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="w-20 h-20 bg-secondary/20 rounded-xl flex items-center justify-center text-4xl shadow-inner">
                {meal.image}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-1">{meal.name}</h3>
                <div className="flex gap-3 text-xs text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">
                    <Flame size={12} className="text-orange-400" /> {meal.cals} ккал
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-blue-400" /> {meal.time}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg shadow-sm text-xs font-bold">
                  <Star size={10} className="fill-yellow-400 text-yellow-400" />
                  {meal.rating}
                </div>
                <div className="w-8 h-8 rounded-full bg-foreground text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
