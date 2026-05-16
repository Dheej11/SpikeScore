import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "../lib/api";
import type { LiveMatch, UpcomingMatch } from "../types";

interface LiveRes {
  matches: LiveMatch[];
}

interface UpcomingRes {
  matches: UpcomingMatch[];
}

export function useMatches(pollMs = 15000) {
  const [live, setLive] = useState<LiveMatch[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingMatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [l, u] = await Promise.all([
        fetchJson<LiveRes>("/api/matches/live"),
        fetchJson<UpcomingRes>("/api/matches/upcoming"),
      ]);
      setLive(l.matches || []);
      setUpcoming(u.matches || []);
      setRefreshedAt(Date.now());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = window.setInterval(load, pollMs);
    return () => window.clearInterval(id);
  }, [load, pollMs]);

  return { live, upcoming, error, loading, refreshedAt, reload: load };
}
