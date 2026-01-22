export interface Food {
  id: string;
  name: string;
  category: string;
  image: string;

  // Параметры порции для UI
  defaultPortion?: number; // стартовое значение слайдера
  maxPortion?: number; // максимум слайдера
  stepPortion?: number; // шаг слайдера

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
  {
    id: "vegetables",
    name: "Овощи",
    icon: "🥦",
    color: "bg-green-100 text-green-700",
  },
  {
    id: "fruits",
    name: "Фрукты",
    icon: "🍎",
    color: "bg-red-100 text-red-700",
  },
  {
    id: "dairy",
    name: "Молочные",
    icon: "🧀",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    id: "grains",
    name: "Зерновые",
    icon: "🍞",
    color: "bg-amber-100 text-amber-700",
  },
  {
    id: "protein",
    name: "Мясо/Яйца",
    icon: "🥩",
    color: "bg-rose-100 text-rose-700",
  },
  {
    id: "drinks",
    name: "Напитки",
    icon: "🥤",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: "sauces",
    name: "Соусы",
    icon: "🧂",
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: "sweets",
    name: "Сладости",
    icon: "🍪",
    color: "bg-pink-100 text-pink-700",
  },
  {
    id: "meals",
    name: "Готовое",
    icon: "🍱",
    color: "bg-purple-100 text-purple-700",
  },
];

export const FOODS: Food[] = [
  // Vegetables
  {
    id: "v1",
    name: "Баклажан",
    category: "vegetables",
    image: "🍆",
    defaultPortion: 100,
    maxPortion: 500,
    stepPortion: 10,
    limits: { sorbitol: 182 },
    notes: "Содержит сорбит в больших порциях.",
  },
  {
    id: "v2",
    name: "Морковь",
    category: "vegetables",
    image: "🥕",
    defaultPortion: 100,
    maxPortion: 500,
    stepPortion: 10,
    limits: {},
    notes: "Полностью безопасна.",
  },
  {
    id: "v3",
    name: "Чеснок",
    category: "vegetables",
    image: "🧄",
    // для чеснока делаем реальную порцию маленькой, иначе 100г по умолчанию бессмысленно
    defaultPortion: 3,
    maxPortion: 30,
    stepPortion: 1,
    // было 0.1 -> давало тысячи (310/0.1 = 3100). Для UI-демо это слишком.
    limits: { fructans: 3 },
    notes: "Очень высокое содержание фруктанов.",
  },

  // Fruits
  {
    id: "f1",
    name: "Яблоко",
    category: "fruits",
    image: "🍎",
    defaultPortion: 100,
    maxPortion: 500,
    stepPortion: 10,
    limits: { fructose: 20, sorbitol: 20 },
    notes: "Высокое содержание фруктозы и сорбита.",
  },
  {
    id: "f2",
    name: "Банан (спелый)",
    category: "fruits",
    image: "🍌",
    defaultPortion: 100,
    maxPortion: 500,
    stepPortion: 10,
    limits: { fructans: 35 },
    notes: "Спелые бананы содержат фруктаны.",
  },
  {
    id: "f3",
    name: "Апельсин",
    category: "fruits",
    image: "🍊",
    defaultPortion: 150,
    maxPortion: 500,
    stepPortion: 10,
    limits: {},
    notes: "Безопасен в обычных порциях.",
  },

  // Dairy
  {
    id: "d1",
    name: "Молоко коровье",
    category: "dairy",
    image: "🥛",
    defaultPortion: 200,
    maxPortion: 500,
    stepPortion: 10,
    limits: { lactose: 15 },
    notes: "Содержит лактозу.",
  },
  {
    id: "d2",
    name: "Сыр Чеддер",
    category: "dairy",
    image: "🧀",
    defaultPortion: 30,
    maxPortion: 200,
    stepPortion: 5,
    limits: {},
    notes: "Твердые сыры обычно безопасны.",
  },

  // Grains
  {
    id: "g1",
    name: "Хлеб пшеничный",
    category: "grains",
    image: "🍞",
    defaultPortion: 30,
    maxPortion: 200,
    stepPortion: 5,
    limits: { fructans: 24 },
    notes: "Фруктаны в пшенице.",
  },
  {
    id: "g2",
    name: "Рис",
    category: "grains",
    image: "🍚",
    defaultPortion: 150,
    maxPortion: 500,
    stepPortion: 10,
    limits: {},
    notes: "Отличный гарнир без FODMAP.",
  },

  // Protein
  {
    id: "p1",
    name: "Куриная грудка",
    category: "protein",
    image: "🍗",
    defaultPortion: 150,
    maxPortion: 500,
    stepPortion: 10,
    limits: {},
    notes: "Белок без углеводов (FODMAP).",
  },

  // Sweets
  {
    id: "s1",
    name: "Мёд",
    category: "sweets",
    image: "🍯",
    defaultPortion: 5,
    maxPortion: 50,
    stepPortion: 1,
    limits: { fructose: 7 },
    notes: "Избыток фруктозы.",
  },
];
