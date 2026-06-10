import { ensureDietStartDate } from "@/lib/profile-storage";

const KEY = "foodmap.onboarded.v1";

export function isOnboarded(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markOnboarded() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, "1");
    ensureDietStartDate();
  } catch {
    /* noop */
  }
}

/** Сброс для тестирования онбординга снова */
export function resetOnboarding() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}
