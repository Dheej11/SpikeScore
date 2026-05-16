import { useMemo } from "react";

const KEY = "spikescore:clientId";

function getOrCreate(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export function useClientId() {
  return useMemo(() => getOrCreate(), []);
}
