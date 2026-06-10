const KEY = "fodmap.favorites.v1";

function read(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function write(favs: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(Array.from(favs)));
    window.dispatchEvent(new Event("favorites-updated"));
  } catch {
    /* noop */
  }
}

export function getFavorites(): Set<string> {
  return read();
}

export function isFavorite(foodId: string): boolean {
  return read().has(foodId);
}

export function toggleFavorite(foodId: string): boolean {
  const favs = read();
  if (favs.has(foodId)) {
    favs.delete(foodId);
    write(favs);
    return false;
  }
  favs.add(foodId);
  write(favs);
  return true;
}
