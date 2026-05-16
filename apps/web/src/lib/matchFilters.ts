import type { LiveMatch, UpcomingMatch } from "../types";

function norm(s: string) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

export function matchTouchesFavorite(
  m: LiveMatch | UpcomingMatch,
  favoriteNames: string[]
): boolean {
  const f = favoriteNames.map(norm).filter(Boolean);
  const a = norm(m.team1);
  const b = norm(m.team2);
  for (const x of f) {
    if (!x) continue;
    if (a === x || b === x || a.includes(x) || b.includes(x) || x.includes(a) || x.includes(b))
      return true;
  }
  return false;
}

export function formatCountdown(unix: number | null): string | null {
  if (unix == null || unix <= 0) return null;
  const ms = unix * 1000 - Date.now();
  if (ms <= 0) return "Starting";
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  const min = m % 60;
  if (h > 48) return null;
  if (h > 0) return `${h}h ${min}m`;
  return `${m}m`;
}
