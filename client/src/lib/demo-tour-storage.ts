const DONE_KEY = "foodmap.demoTour.done.v1";
const PENDING_KEY = "foodmap.demoTour.pending.v1";

export const DEMO_TOUR_FOOD_ID = "apple_granny_smith_fresh";
export const DEMO_TOUR_CATEGORY_ID = "fruits";

export function isDemoTourDone(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}

export function isDemoTourPending(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

export function scheduleDemoTour() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PENDING_KEY, "1");
    localStorage.removeItem(DONE_KEY);
  } catch {
    /* noop */
  }
}

export function markDemoTourDone() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DONE_KEY, "1");
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* noop */
  }
}

export function resetDemoTour() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DONE_KEY);
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* noop */
  }
}
