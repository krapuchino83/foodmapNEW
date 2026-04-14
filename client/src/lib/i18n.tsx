import { createContext, useContext, useState, ReactNode } from "react";

export type Lang = "ru" | "en";

const STORAGE_KEY = "app-lang";

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ru") return saved;
  } catch { /* noop */ }
  return "ru";
}

type LangCtx = { lang: Lang; setLang: (l: Lang) => void };

const LangContext = createContext<LangCtx>({ lang: "ru", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getInitialLang);

  function setLang(l: Lang) {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* noop */ }
  }

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

export function foodName(food: { nameEn: string; nameRu: string }, lang: Lang) {
  return lang === "ru" ? food.nameRu : food.nameEn;
}

export function categoryName(cat: { nameEn: string; nameRu: string }, lang: Lang) {
  return lang === "ru" ? cat.nameRu : cat.nameEn;
}

const UI: Record<string, { ru: string; en: string }> = {
  catalog: { ru: "Каталог", en: "Catalog" },
  products: { ru: "Продукты", en: "Products" },
  searchProducts: { ru: "Поиск продуктов...", en: "Search products..." },
  nothingFound: { ru: "Ничего не найдено", en: "Nothing found" },
  open: { ru: "Открыть", en: "Open" },
  found: { ru: "найдено", en: "found" },
  searchInCategory: { ru: "Поиск в категории…", en: "Search in category…" },
  all: { ru: "Все", en: "All" },
  lowRisk: { ru: "Низкий", en: "Low" },
  portioned: { ru: "Порционно", en: "Moderate" },
  highRisk: { ru: "Высокий", en: "High" },
  favorites: { ru: "Избранное", en: "Favorites" },
  score100g: { ru: "оценка на 100г", en: "score per 100g" },
  riskByPortion: { ru: "Риск по порции", en: "Risk by portion" },
  portion: { ru: "Порция", en: "Portion" },
  details: { ru: "Детализация", en: "Details" },
  addToMeal: { ru: "Добавить в приём", en: "Add to meal" },
  medium: { ru: "Средний", en: "Medium" },
  constructor: { ru: "Конструктор", en: "Meal Builder" },
  ingredients: { ru: "Ингредиенты", en: "Ingredients" },
  addProducts: { ru: "Добавить продукты", en: "Add products" },
  emptyMeal: { ru: "Пока пусто. Добавь продукт из каталога.", en: "Empty. Add a product from the catalog." },
  remove: { ru: "удалить", en: "remove" },
  fodmapTotal: { ru: "Итог по FODMAP (приём)", en: "FODMAP total (meal)" },
  noRisks: { ru: "Рисков нет", en: "No risks" },
  detailsAndFocus: { ru: "Детали и фокус", en: "Details & focus" },
  optional: { ru: "не обязательно", en: "optional" },
  focus: { ru: "Фокус", en: "Focus" },
  none: { ru: "Нет", en: "None" },
  pauseBetween: { ru: "Пауза между приёмами", en: "Pause between meals" },
  pauseHint: { ru: "Ориентир: 2-3ч. Осторожнее: 3-4ч", en: "Target: 2-3h. Careful: 3-4h" },
  mark: { ru: "Отметить", en: "Mark" },
  protocolDay: { ru: "Протокол дня", en: "Day protocol" },
  wait: { ru: "Подожди", en: "Wait" },
  canEat: { ru: "Можно", en: "OK" },
  ok: { ru: "Ок", en: "OK" },
  notMarked: { ru: "Не отмечено", en: "Not marked" },
  breakfast: { ru: "Завтрак", en: "Breakfast" },
  lunch: { ru: "Обед", en: "Lunch" },
  dinner: { ru: "Ужин", en: "Dinner" },
  snack: { ru: "Перекус", en: "Snack" },
  settings: { ru: "Настройки", en: "Settings" },
  notifications: { ru: "Уведомления", en: "Notifications" },
  security: { ru: "Безопасность", en: "Security" },
  darkTheme: { ru: "Тёмная тема", en: "Dark theme" },
  general: { ru: "Общие", en: "General" },
  logout: { ru: "Выйти", en: "Log out" },
  back: { ru: "Назад", en: "Back" },
  toFavorites: { ru: "В избранное", en: "Add to favorites" },
  willBeAdded: { ru: "Добавится в:", en: "Will be added to:" },
  home: { ru: "Главная", en: "Home" },
  catalogTab: { ru: "Каталог", en: "Catalog" },
  constructorTab: { ru: "Конструктор", en: "Builder" },
  protocolTab: { ru: "Протокол", en: "Protocol" },
  profileTab: { ru: "Профиль", en: "Profile" },
  pcs: { ru: "шт", en: "pcs" },
  quickActions: { ru: "Быстрые действия и сводка", en: "Quick actions & summary" },
  startMeal: { ru: "Начать приём", en: "Start meal" },
  dayProtocol: { ru: "Протокол дня", en: "Day protocol" },
  profile: { ru: "Профиль", en: "Profile" },
  fodmapSummary: { ru: "Сводка FODMAP", en: "FODMAP Summary" },
  today: { ru: "сегодня", en: "today" },
  tipOfDay: { ru: "Совет дня", en: "Tip of the day" },
  recently: { ru: "Недавно", en: "Recent" },
  openCatalog: { ru: "Открыть каталог", en: "Open catalog" },
};

export function t(key: string, lang: Lang): string {
  return UI[key]?.[lang] ?? UI[key]?.ru ?? key;
}
