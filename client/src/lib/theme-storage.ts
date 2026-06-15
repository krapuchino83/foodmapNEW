export type AppTheme = "light" | "midnight";

const KEY = "foodmap.theme.v1";

export function getStoredTheme(): AppTheme {
  if (typeof window === "undefined") return "light";
  try {
    const raw = localStorage.getItem(KEY);
    return raw === "midnight" ? "midnight" : "light";
  } catch {
    return "light";
  }
}

export function setStoredTheme(theme: AppTheme) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* noop */
  }
}

export function applyTheme(theme: AppTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("theme-midnight", theme === "midnight");
}
