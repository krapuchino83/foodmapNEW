import { motion } from "framer-motion";
import { Filter, Search } from "lucide-react";

const PRODUCTS = [
  { id: 1, name: "Бананы Био", price: "120₽", image: "🍌", color: "bg-yellow-100" },
  { id: 2, name: "Яблоко Ред", price: "80₽", image: "🍎", color: "bg-red-100" },
  { id: 3, name: "Авокадо Хасс", price: "250₽", image: "🥑", color: "bg-green-100" },
  { id: 4, name: "Голубика", price: "300₽", image: "🫐", color: "bg-blue-100" },
  { id: 5, name: "Греческий Йогурт", price: "150₽", image: "🥣", color: "bg-stone-100" },
  { id: 6, name: "Молоко 3.2%", price: "210₽", image: "🥛", color: "bg-blue-50" },
];

export default function CatalogScreen() {
  return (
    <div className="h-full flex flex-col">
      <div className="px-6 pt-6 pb-4 bg-background z-10">
        <h1 className="text-2xl font-display font-bold mb-6">Каталог</h1>
        
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <input 
              className="w-full bg-white h-10 pl-9 pr-4 rounded-xl text-sm shadow-sm outline-none" 
              placeholder="Поиск продуктов..."
            />
          </div>
          <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-foreground">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        <div className="grid grid-cols-2 gap-4">
          {PRODUCTS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="clay-card p-4 flex flex-col items-center gap-3 active:scale-95 transition-transform"
            >
              <div className={`w-24 h-24 ${item.color} rounded-full flex items-center justify-center text-5xl shadow-inner mb-1`}>
                {item.image}
              </div>
              <div className="text-center w-full">
                <h3 className="font-bold text-sm truncate w-full">{item.name}</h3>
                <div className="flex items-center justify-between mt-2 w-full">
                  <span className="text-sm font-semibold text-primary">{item.price}</span>
                  <button className="w-6 h-6 bg-foreground text-white rounded-full flex items-center justify-center text-xs">
                    +
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
