import { getMeal, getTodayLocalISO, type MealSlot } from "@/lib/meal-storage";
import { maxGroup, MEAL_SLOTS, totalsForItems } from "@/lib/fodmap-engine";

export type DietPhase = "elimination" | "reintroduction" | "personalization";

const KEY_PHASE = "fodmap.phase.v1";
const KEY_DIET_START = "fodmap.dietStart.v1";
const KEY_DISPLAY_NAME = "fodmap.displayName.v1";

export const PHASE_OPTIONS: {
  key: DietPhase;
  ru: string;
  en: string;
}[] = [
  { key: "elimination", ru: "Элиминация", en: "Elimination" },
  { key: "reintroduction", ru: "Реинтродукция", en: "Reintroduction" },
  { key: "personalization", ru: "Персонализация", en: "Personalization" },
];

export function getPhase(): DietPhase {
  if (typeof window === "undefined") return "elimination";
  const raw = localStorage.getItem(KEY_PHASE);
  if (
    raw === "elimination" ||
    raw === "reintroduction" ||
    raw === "personalization"
  )
    return raw;
  return "elimination";
}

export function setPhase(phase: DietPhase) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY_PHASE, phase);
  window.dispatchEvent(new Event("profile-updated"));
}

export function getDisplayName(): string {
  if (typeof window === "undefined") return "Мария";
  return localStorage.getItem(KEY_DISPLAY_NAME) || "Мария";
}

export function setDisplayName(name: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY_DISPLAY_NAME, name.trim() || "Мария");
  window.dispatchEvent(new Event("profile-updated"));
}

export function getDietStartDate(): string {
  if (typeof window === "undefined") return getTodayLocalISO();
  const stored = localStorage.getItem(KEY_DIET_START);
  return stored && stored.length === 10 ? stored : getTodayLocalISO();
}

export function ensureDietStartDate() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(KEY_DIET_START)) {
    localStorage.setItem(KEY_DIET_START, getTodayLocalISO());
    window.dispatchEvent(new Event("profile-updated"));
  }
}

function isoAddDays(iso: string, delta: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function daysBetween(startISO: string, endISO: string) {
  const [y1, m1, d1] = startISO.split("-").map(Number);
  const [y2, m2, d2] = endISO.split("-").map(Number);
  const a = new Date(y1, m1 - 1, d1);
  const b = new Date(y2, m2 - 1, d2);
  return Math.max(1, Math.floor((b.getTime() - a.getTime()) / 86400000) + 1);
}

export function getDaysOnDiet(today = getTodayLocalISO()) {
  return daysBetween(getDietStartDate(), today);
}

function dayTotals(dateISO: string) {
  const all = MEAL_SLOTS.flatMap((m) => getMeal(m.key, dateISO));
  return totalsForItems(all);
}

function isDayGreen(dateISO: string) {
  const slots: MealSlot[] = MEAL_SLOTS.map((m) => m.key);
  const hasAny = slots.some((s) => getMeal(s, dateISO).length > 0);
  if (!hasAny) return false;
  return maxGroup(dayTotals(dateISO)).val <= 100;
}

/** Подряд идущие «зелёные» дни, считая от сегодня назад */
export function getGreenStreak(today = getTodayLocalISO()) {
  let streak = 0;
  let cursor = today;
  for (let i = 0; i < 366; i++) {
    if (isDayGreen(cursor)) {
      streak++;
      cursor = isoAddDays(cursor, -1);
    } else break;
  }
  return streak;
}

/** Сегодня: сколько приёмов в зелёной зоне / сколько заполнено */
export function getTodayGreenMeals(dateISO = getTodayLocalISO()) {
  let green = 0;
  let filled = 0;
  for (const m of MEAL_SLOTS) {
    const items = getMeal(m.key, dateISO);
    if (!items.length) continue;
    filled++;
    if (maxGroup(totalsForItems(items)).val <= 100) green++;
  }
  return { green, filled };
}

export function phaseLabel(phase: DietPhase, lang: "ru" | "en") {
  const p = PHASE_OPTIONS.find((x) => x.key === phase);
  return lang === "en" ? p!.en : p!.ru;
}
