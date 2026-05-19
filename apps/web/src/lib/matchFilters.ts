import type { MatchSummary } from "../types";

function norm(s: string) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

export function matchTouchesFavorite(
  m: MatchSummary,
  favoriteNames: string[]
): boolean {
  const f = favoriteNames.map(norm).filter(Boolean);
  const a = norm(m.teams?.[0]?.name || "");
  const b = norm(m.teams?.[1]?.name || "");
  for (const x of f) {
    if (!x) continue;
    if (a === x || b === x || a.includes(x) || b.includes(x) || x.includes(a) || x.includes(b))
      return true;
  }
  return false;
}

export function formatCountdown(startsAt: string | null): string | null {
  if (!startsAt) return null;
  const d = new Date(startsAt).getTime();
  if (isNaN(d)) return null;
  const ms = d - Date.now();
  if (ms <= 0) return "Starting";
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  const min = m % 60;
  if (h > 48) return null;
  if (h > 0) return `${h}h ${min}m`;
  return `${m}m`;
}
