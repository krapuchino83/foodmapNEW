import { motion } from "framer-motion";
import { Plus, Minus, ChefHat, Info, Sparkles } from "lucide-react";
import { useState } from "react";

export default function MealBuilderScreen() {
  const [ingredients, setIngredients] = useState([
    { id: 1, name: "Овсяная Основа", amount: 50, unit: "г", cal: 190, color: "bg-amber-100", icon: "🌾" },
    { id: 2, name: "Миндальное Молоко", amount: 200, unit: "мл", cal: 60, color: "bg-stone-100", icon: "🥛" },
  ]);

  return (
    <div className="h-full flex flex-col px-6 pt-6 pb-24 bg-[#FBF9F6]">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-display font-bold flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
            <ChefHat size={22} />
          </div>
          Конструктор
        </h1>
        <button className="text-primary hover:bg-orange-50 p-2 rounded-xl transition-colors">
          <Info size={20} />
        </button>
      </div>

      {/* Visual Bowl Section */}
      <div className="relative mb-12 py-10 flex flex-col items-center">
         <div className="absolute inset-0 bg-gradient-to-b from-orange-50/50 to-transparent rounded-full opacity-50 blur-3xl scale-125" />
         
         <div className="w-72 h-72 rounded-full border-[12px] border-white bg-white shadow-clay flex items-center justify-center relative overflow-hidden z-10">
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: "45%" }}
              className="absolute bottom-0 w-full bg-[#F4E8D1] opacity-90"
            />
             <motion.div 
              initial={{ height: 0 }}
              animate={{ height: "70%" }}
              transition={{ delay: 0.2 }}
              className="absolute bottom-0 w-full bg-[#FFFDF7] opacity-60 mix-blend-multiply"
            />
            <div className="relative z-10 flex flex-col items-center">
              <span className="text-7xl drop-shadow-2xl mb-2">🥣</span>
              <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full border border-white/50 flex items-center gap-1.5 shadow-sm">
                <Sparkles size={12} className="text-orange-400" />
                <span className="text-[10px] font-bold text-orange-800 uppercase tracking-widest">Perfect Mix</span>
              </div>
            </div>
         </div>
         
         <div className="absolute -bottom-4 bg-white px-6 py-3 rounded-[24px] shadow-soft border border-white flex flex-col items-center min-w-[140px] z-20">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-extrabold mb-0.5">Всего калорий</span>
            <div className="text-2xl font-display font-black text-primary">250 <span className="text-xs">ккал</span></div>
         </div>
      </div>

      {/* Ingredient Controls */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2 mb-2">
          <h3 className="font-bold text-sm text-muted-foreground">Ингредиенты</h3>
          <span className="text-[10px] font-bold text-primary bg-orange-50 px-2 py-1 rounded-lg">2 добавлено</span>
        </div>

        {ingredients.map((ing) => (
          <motion.div
            key={ing.id}
            layout
            className="bg-white p-5 rounded-[28px] shadow-sm border border-white flex items-center justify-between group hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 ${ing.color} rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform`}>
                {ing.icon}
              </div>
              <div>
                <h4 className="font-extrabold text-[#1A1A1A] text-sm">{ing.name}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                   <span className="text-[10px] font-bold text-orange-500">{ing.cal} ккал</span>
                   <div className="w-1 h-1 rounded-full bg-slate-200" />
                   <span className="text-[10px] font-bold text-muted-foreground">{ing.amount}{ing.unit}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1 bg-[#FBF9F6] rounded-2xl p-1.5 border border-white shadow-inner">
              <button className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#1A1A1A] hover:bg-orange-50 active:scale-90 transition-all border border-white">
                <Minus size={14} />
              </button>
              <span className="text-sm font-black w-10 text-center text-[#1A1A1A]">{ing.amount}</span>
              <button className="w-8 h-8 rounded-xl bg-primary text-white shadow-md flex items-center justify-center hover:bg-orange-600 active:scale-90 transition-all">
                <Plus size={14} />
              </button>
            </div>
          </motion.div>
        ))}

        <button className="w-full py-5 rounded-[28px] border-2 border-dashed border-primary/20 bg-white/50 text-primary font-bold text-sm hover:bg-primary/5 hover:border-primary/40 transition-all flex items-center justify-center gap-2 group">
          <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus size={16} />
          </div>
          Добавить ингредиент
        </button>
      </div>
    </div>
  );
}
