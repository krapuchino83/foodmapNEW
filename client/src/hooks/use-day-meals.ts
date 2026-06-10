import { useEffect, useState } from "react";
import {
  getActiveDate,
  getMeal,
  type MealItem,
  type MealSlot,
} from "@/lib/meal-storage";
import { MEAL_SLOTS } from "@/lib/fodmap-engine";

export function useDayMeals(dateISO = getActiveDate()) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onUpdate = () => setTick((n) => n + 1);
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, []);

  const day: Record<MealSlot, MealItem[]> = {
    breakfast: getMeal("breakfast", dateISO),
    lunch: getMeal("lunch", dateISO),
    dinner: getMeal("dinner", dateISO),
    snack: getMeal("snack", dateISO),
  };

  void tick;
  return { day, dateISO, meals: MEAL_SLOTS };
}
