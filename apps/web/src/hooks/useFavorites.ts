import { useCallback, useEffect, useState } from "react";
import type { FavoriteTeam } from "../types";

const KEY = "spikescore:favorites";

function read(): FavoriteTeam[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as FavoriteTeam[];
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x.name === "string")
      .map((x) => ({ id: String(x.id || ""), name: String(x.name) }))
      .slice(0, 40);
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteTeam[]>(read);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggle = useCallback((team: FavoriteTeam) => {
    setFavorites((prev) => {
      const i = prev.findIndex((t) => t.id === team.id || t.name === team.name);
      if (i >= 0) return prev.filter((_, j) => j !== i);
      return [...prev, team];
    });
  }, []);

  const hasTeam = useCallback(
    (id: string, name: string) =>
      favorites.some((t) => t.id === id || t.name === name),
    [favorites]
  );

  return { favorites, setFavorites, toggle, hasTeam };
}
