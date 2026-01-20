import { motion } from "framer-motion";
import { Plus, Minus, ChefHat } from "lucide-react";
import { useState } from "react";

export default function MealBuilderScreen() {
  const [ingredients, setIngredients] = useState([
    { id: 1, name: "Овсяная Основа", amount: 50, unit: "г", cal: 190, color: "bg-amber-100" },
    { id: 2, name: "Миндальное Молоко", amount: 200, unit: "мл", cal: 60, color: "bg-stone-100" },
  ]);

  return (
    <div className="h-full flex flex-col px-6 pt-6 pb-24">
      <h1 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
        <ChefHat className="text-primary" /> Конструктор
      </h1>

      {/* Visual Bowl */}
      <div className="flex-1 flex flex-col items-center justify-center relative mb-8">
         <div className="w-64 h-64 rounded-full border-8 border-white bg-gradient-to-br from-amber-50 to-orange-50 shadow-xl flex items-center justify-center relative overflow-hidden">
            {/* Layers representing ingredients */}
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: "40%" }}
              className="absolute bottom-0 w-full bg-[#EADDCD] opacity-80"
            />
             <motion.div 
              initial={{ height: 0 }}
              animate={{ height: "65%" }}
              transition={{ delay: 0.2 }}
              className="absolute bottom-0 w-full bg-[#FFFBF0] opacity-60 mix-blend-multiply"
            />
            <span className="relative z-10 text-6xl drop-shadow-lg">🥣</span>
         </div>
         
         <div className="absolute top-4 right-0 bg-white px-4 py-2 rounded-xl shadow-lg">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Итого</span>
            <div className="text-xl font-bold text-primary">250 ккал</div>
         </div>
      </div>

      {/* Ingredient Controls */}
      <div className="space-y-4">
        {ingredients.map((ing) => (
          <motion.div
            key={ing.id}
            layout
            className="bg-white p-4 rounded-2xl shadow-sm border border-border/50 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${ing.color} rounded-full flex items-center justify-center text-sm font-bold text-foreground/70`}>
                {ing.name[0]}
              </div>
              <div>
                <h4 className="font-bold text-sm">{ing.name}</h4>
                <p className="text-xs text-muted-foreground">{ing.cal} ккал / {ing.amount}{ing.unit}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-secondary/20 rounded-lg p-1">
              <button className="w-6 h-6 rounded bg-white shadow-sm flex items-center justify-center text-foreground hover:bg-white/80">
                <Minus size={12} />
              </button>
              <span className="text-xs font-bold w-8 text-center">{ing.amount}</span>
              <button className="w-6 h-6 rounded bg-primary text-white shadow-sm flex items-center justify-center hover:bg-primary/90">
                <Plus size={12} />
              </button>
            </div>
          </motion.div>
        ))}

        <button className="w-full py-4 rounded-2xl border-2 border-dashed border-primary/30 text-primary font-bold text-sm hover:bg-primary/5 transition-colors flex items-center justify-center gap-2">
          <Plus size={16} /> Добавить ингредиент
        </button>
      </div>
    </div>
  );
}
