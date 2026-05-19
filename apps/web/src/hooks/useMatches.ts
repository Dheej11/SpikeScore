import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "../lib/api";
import type { MatchSummary } from "../types";

interface MatchRes {
  data: MatchSummary[];
  meta?: any;
}

export function useMatches(pollMs = 15000) {
  const [live, setLive] = useState<MatchSummary[]>([]);
  const [upcoming, setUpcoming] = useState<MatchSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshedAt, setRefreshedAt] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [l, u] = await Promise.all([
        fetchJson<MatchRes>("/api/v1/matches/live"),
        fetchJson<MatchRes>("/api/v1/matches/upcoming"),
      ]);
      setLive(l.data || []);
      setUpcoming(u.data || []);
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
