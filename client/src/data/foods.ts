export interface Food {
  id: string;
  name: string;
  category: string;
  image: string;
  // Thresholds in grams for Green (Low) limit. 
  // If portion <= greenMax, score <= 1.0
  limits: {
    fructans?: number;
    gos?: number;
    lactose?: number;
    fructose?: number;
    sorbitol?: number;
    mannitol?: number;
  };
  notes?: string;
  isFavorite?: boolean;
}

export const CATEGORIES = [
  { id: "vegetables", name: "Овощи", icon: "🥦", color: "bg-green-100 text-green-700" },
  { id: "fruits", name: "Фрукты", icon: "🍎", color: "bg-red-100 text-red-700" },
  { id: "dairy", name: "Молочные", icon: "🧀", color: "bg-yellow-100 text-yellow-700" },
  { id: "grains", name: "Зерновые", icon: "🍞", color: "bg-amber-100 text-amber-700" },
  { id: "protein", name: "Мясо/Яйца", icon: "🥩", color: "bg-rose-100 text-rose-700" },
  { id: "drinks", name: "Напитки", icon: "🥤", color: "bg-blue-100 text-blue-700" },
  { id: "sauces", name: "Соусы", icon: "🧂", color: "bg-orange-100 text-orange-700" },
  { id: "sweets", name: "Сладости", icon: "🍪", color: "bg-pink-100 text-pink-700" },
  { id: "meals", name: "Готовое", icon: "🍱", color: "bg-purple-100 text-purple-700" },
];

export const FOODS: Food[] = [
  // Vegetables
  {
    id: "v1", name: "Баклажан", category: "vegetables", image: "🍆",
    limits: { sorbitol: 182 }, 
    notes: "Содержит сорбит в больших порциях."
  },
  {
    id: "v2", name: "Морковь", category: "vegetables", image: "🥕",
    limits: {}, // No FODMAPs
    notes: "Полностью безопасна."
  },
  {
    id: "v3", name: "Чеснок", category: "vegetables", image: "🧄",
    limits: { fructans: 0.1 }, // Tiny amount triggers
    notes: "Очень высокое содержание фруктанов."
  },
  
  // Fruits
  {
    id: "f1", name: "Яблоко", category: "fruits", image: "🍎",
    limits: { fructose: 20, sorbitol: 20 },
    notes: "Высокое содержание фруктозы и сорбита."
  },
  {
    id: "f2", name: "Банан (спелый)", category: "fruits", image: "🍌",
    limits: { fructans: 35 },
    notes: "Спелые бананы содержат фруктаны."
  },
  {
    id: "f3", name: "Апельсин", category: "fruits", image: "🍊",
    limits: {},
    notes: "Безопасен в обычных порциях."
  },

  // Dairy
  {
    id: "d1", name: "Молоко коровье", category: "dairy", image: "🥛",
    limits: { lactose: 15 }, // approx 1 tbsp might be ok, but cup is high
    notes: "Содержит лактозу."
  },
  {
    id: "d2", name: "Сыр Чеддер", category: "dairy", image: "🧀",
    limits: {},
    notes: "Твердые сыры обычно безопасны."
  },

  // Grains
  {
    id: "g1", name: "Хлеб пшеничный", category: "grains", image: "🍞",
    limits: { fructans: 24 }, // 1 slice is approx 24g
    notes: "Фруктаны в пшенице."
  },
  {
    id: "g2", name: "Рис", category: "grains", image: "🍚",
    limits: {},
    notes: "Отличный гарнир без FODMAP."
  },
  
  // Protein
  {
    id: "p1", name: "Куриная грудка", category: "protein", image: "🍗",
    limits: {},
    notes: "Белок без углеводов (FODMAP)."
  },
  
  // Sweets
  {
    id: "s1", name: "Мёд", category: "sweets", image: "🍯",
    limits: { fructose: 7 }, // 1 tsp
    notes: "Избыток фруктозы."
  },
];
