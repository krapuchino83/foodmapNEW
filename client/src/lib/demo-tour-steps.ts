import type { Lang } from "@/lib/i18n";

export type DemoTourStep =
  | {
      id: string;
      kind: "tap";
      target: string;
      text: Record<Lang, string>;
      hint?: Record<Lang, string>;
      /** Default: advance on tap. Use "external" when another control advances the step. */
      advanceOn?: "click" | "external";
    }
  | {
      id: string;
      kind: "done";
      text: Record<Lang, string>;
      hint?: Record<Lang, string>;
    };

export const DEMO_TOUR_STEPS: DemoTourStep[] = [
  {
    id: "find-food",
    kind: "tap",
    target: "find-food",
    text: {
      ru: "Нажмите сюда",
      en: "Tap here",
    },
    hint: {
      ru: "Откроем каталог продуктов",
      en: "We'll open the food catalog",
    },
  },
  {
    id: "pick-fruits",
    kind: "tap",
    target: "cat-fruits",
    text: {
      ru: "Теперь сюда",
      en: "Now tap here",
    },
    hint: {
      ru: "Категория «Фрукты»",
      en: "Fruits category",
    },
  },
  {
    id: "pick-apple",
    kind: "tap",
    target: "demo-food",
    text: {
      ru: "Выберите яблоко",
      en: "Pick the apple",
    },
    hint: {
      ru: "Откроется карточка продукта",
      en: "You'll see the product card",
    },
  },
  {
    id: "gram-slider",
    kind: "tap",
    target: "gram-slider",
    advanceOn: "external",
    text: {
      ru: "Выберите граммы",
      en: "Pick the grams",
    },
    hint: {
      ru: "Потяните ползунок или нажмите + / −. Цвет подскажет нагрузку.",
      en: "Drag the slider or tap + / −. The color shows the load.",
    },
  },
  {
    id: "add-meal",
    kind: "tap",
    target: "add-meal",
    text: {
      ru: "Добавьте в приём",
      en: "Add to a meal",
    },
    hint: {
      ru: "Когда граммы подобраны — нажмите эту кнопку",
      en: "When grams look right — tap this button",
    },
  },
  {
    id: "pick-breakfast",
    kind: "tap",
    target: "meal-breakfast",
    text: {
      ru: "Выберите завтрак",
      en: "Choose breakfast",
    },
    hint: {
      ru: "Можно любой приём — для примера возьмём завтрак",
      en: "Any meal works — let's pick breakfast",
    },
  },
  {
    id: "meal-status",
    kind: "tap",
    target: "meal-status",
    text: {
      ru: "Следите за показателями",
      en: "Watch the indicators",
    },
    hint: {
      ru: "Зелёный — в норме, жёлтый — на грани, красный — перебор. Добавляйте продукты и смотрите, чтобы приём не выходил за безопасные границы.",
      en: "Green is safe, yellow is borderline, red is over the limit. Add foods and keep the meal in the safe zone.",
    },
  },
  {
    id: "done",
    kind: "done",
    text: {
      ru: "Отлично! Вы прошли основы",
      en: "Great! You've learned the basics",
    },
    hint: {
      ru: "Так же собирайте обед, ужин и перекусы. Приложение всё посчитает за вас.",
      en: "Build lunch, dinner, and snacks the same way. The app does the math for you.",
    },
  },
];
