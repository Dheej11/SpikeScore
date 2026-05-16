import { useCallback, useEffect, useState } from "react";

const KEY = "spikescore:matchSubs";

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    return [...new Set(arr.map((x) => String(x)))].slice(0, 80);
  } catch {
    return [];
  }
}

export function useMatchSubscriptions() {
  const [matchKeys, setMatchKeys] = useState<string[]>(read);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(matchKeys));
  }, [matchKeys]);

  const toggle = useCallback((matchKey: string) => {
    setMatchKeys((prev) => {
      if (prev.includes(matchKey)) return prev.filter((k) => k !== matchKey);
      return [...prev, matchKey];
    });
  }, []);

  const has = useCallback(
    (matchKey: string) => matchKeys.includes(matchKey),
    [matchKeys]
  );

  return { matchKeys, toggle, has };
}
