import { useEffect, useState } from "react";
import {
  getDaysOnDiet,
  getDisplayName,
  getGreenStreak,
  getPhase,
  getTodayGreenMeals,
  setDisplayName,
  setPhase,
  type DietPhase,
} from "@/lib/profile-storage";

export function useProfile() {
  const [phase, setPhaseState] = useState<DietPhase>(() => getPhase());
  const [name, setNameState] = useState(() => getDisplayName());
  const [daysOnDiet, setDaysOnDiet] = useState(() => getDaysOnDiet());
  const [greenStreak, setGreenStreak] = useState(() => getGreenStreak());
  const [todayGreen, setTodayGreen] = useState(() => getTodayGreenMeals());

  function reload() {
    setPhaseState(getPhase());
    setNameState(getDisplayName());
    setDaysOnDiet(getDaysOnDiet());
    setGreenStreak(getGreenStreak());
    setTodayGreen(getTodayGreenMeals());
  }

  useEffect(() => {
    reload();
    const onUpdate = () => reload();
    window.addEventListener("profile-updated", onUpdate);
    window.addEventListener("meal-updated", onUpdate);
    return () => {
      window.removeEventListener("profile-updated", onUpdate);
      window.removeEventListener("meal-updated", onUpdate);
    };
  }, []);

  return {
    phase,
    setPhase: (p: DietPhase) => {
      setPhase(p);
      setPhaseState(p);
    },
    name,
    setName: (n: string) => {
      setDisplayName(n);
      setNameState(getDisplayName());
    },
    daysOnDiet,
    greenStreak,
    todayGreen,
  };
}
