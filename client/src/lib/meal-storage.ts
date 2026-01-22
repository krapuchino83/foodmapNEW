// client/src/lib/meal-storage.ts
// Локальное хранилище приёмов пищи (FODMAP) + служебные хелперы для "экрана дня"

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export type MealItem = {
  foodId: string;
  portion: number; // граммы/мл (пока просто число)
};

export const ALL_MEAL_SLOTS: MealSlot[] = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
];

const KEY_ACTIVE_SLOT = "fodmap.activeSlot.v1";
const KEY_ACTIVE_DATE = "fodmap.activeDate.v1";

const KEY_PREFIX = "fodmap.meal.v1"; // fodmap.meal.v1.<YYYY-MM-DD>.<slot>
const KEY_LAST_EATEN_PREFIX = "fodmap.lastEaten.v1"; // fodmap.lastEaten.v1.<YYYY-MM-DD> => timestamp ms

function safeParse<T>(raw: string | null, fallback: T): T {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function emitUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("meal-updated"));
}

// Локальная дата YYYY-MM-DD (не UTC)
export function getTodayLocalISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getActiveDate(): string {
  if (typeof window === "undefined") return getTodayLocalISO();
  const stored = localStorage.getItem(KEY_ACTIVE_DATE);
  return stored && stored.length === 10 ? stored : getTodayLocalISO();
}

export function setActiveDate(dateISO: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY_ACTIVE_DATE, dateISO);
  emitUpdated();
}

export function getActiveSlot(): MealSlot {
  if (typeof window === "undefined") return "breakfast";
  const raw = localStorage.getItem(KEY_ACTIVE_SLOT) as MealSlot | null;
  if (
    raw === "breakfast" ||
    raw === "lunch" ||
    raw === "dinner" ||
    raw === "snack"
  )
    return raw;
  return "breakfast";
}

export function setActiveSlot(slot: MealSlot) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY_ACTIVE_SLOT, slot);
  emitUpdated();
}

function keyFor(dateISO: string, slot: MealSlot) {
  return `${KEY_PREFIX}.${dateISO}.${slot}`;
}

function lastEatenKey(dateISO: string) {
  return `${KEY_LAST_EATEN_PREFIX}.${dateISO}`;
}

// --- Таймер паузы (по дню) ---

export function getLastEatenTime(dateISO = getActiveDate()): number | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(lastEatenKey(dateISO));
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function setLastEatenTimeNow(dateISO = getActiveDate()) {
  if (typeof window === "undefined") return;
  localStorage.setItem(lastEatenKey(dateISO), String(Date.now()));
  emitUpdated();
}

// --- Meals (по слоту) ---

export function getMeal(slot: MealSlot, dateISO = getActiveDate()): MealItem[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(keyFor(dateISO, slot));
  return safeParse<MealItem[]>(raw, []);
}

export function setMeal(
  slot: MealSlot,
  items: MealItem[],
  dateISO = getActiveDate(),
) {
  if (typeof window === "undefined") return;
  localStorage.setItem(keyFor(dateISO, slot), JSON.stringify(items));
  emitUpdated();
}

export function clearMeal(slot: MealSlot, dateISO = getActiveDate()) {
  setMeal(slot, [], dateISO);
}

export function addToMeal(
  foodId: string,
  portion: number,
  slot: MealSlot = getActiveSlot(),
  dateISO: string = getActiveDate(),
) {
  const items = getMeal(slot, dateISO);
  const idx = items.findIndex((x) => x.foodId === foodId);

  if (idx >= 0) items[idx] = { ...items[idx], portion };
  else items.push({ foodId, portion });

  setMeal(slot, items, dateISO);
}

export function updateMealItem(
  foodId: string,
  portion: number,
  slot: MealSlot = getActiveSlot(),
  dateISO: string = getActiveDate(),
) {
  const items = getMeal(slot, dateISO).map((x) =>
    x.foodId === foodId ? { ...x, portion } : x,
  );
  setMeal(slot, items, dateISO);
}

export function removeMealItem(
  foodId: string,
  slot: MealSlot = getActiveSlot(),
  dateISO: string = getActiveDate(),
) {
  const items = getMeal(slot, dateISO).filter((x) => x.foodId !== foodId);
  setMeal(slot, items, dateISO);
}

// --- Хелперы для "экрана дня" (stacking) ---

export function getDayMeals(
  dateISO = getActiveDate(),
): Record<MealSlot, MealItem[]> {
  const out = {} as Record<MealSlot, MealItem[]>;
  for (const s of ALL_MEAL_SLOTS) out[s] = getMeal(s, dateISO);
  return out;
}

export function clearDay(dateISO = getActiveDate()) {
  for (const s of ALL_MEAL_SLOTS) {
    localStorage.removeItem(keyFor(dateISO, s));
  }
  // last eaten тоже логично сбросить
  localStorage.removeItem(lastEatenKey(dateISO));
  emitUpdated();
}

export function getDayCount(dateISO = getActiveDate()): number {
  const day = getDayMeals(dateISO);
  return ALL_MEAL_SLOTS.reduce((sum, s) => sum + (day[s]?.length ?? 0), 0);
}
