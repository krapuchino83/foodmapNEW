import { useEffect, useState } from "react";
import { getFavorites, toggleFavorite as toggle } from "@/lib/favorites-storage";

export function useFavorites() {
  const [favs, setFavs] = useState<Set<string>>(() => getFavorites());

  useEffect(() => {
    const sync = () => setFavs(getFavorites());
    window.addEventListener("favorites-updated", sync);
    return () => window.removeEventListener("favorites-updated", sync);
  }, []);

  function toggleFavorite(id: string) {
    toggle(id);
    setFavs(getFavorites());
  }

  return { favs, toggleFavorite, isFavorite: (id: string) => favs.has(id) };
}
