const API_PREFIX = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function apiPath(path: string): string {
  if (!path.startsWith("/")) path = `/${path}`;
  return `${API_PREFIX}${path}`;
}

export async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(apiPath(path));
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || res.statusText);
  }
  return res.json() as Promise<T>;
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(apiPath(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || res.statusText);
  }
  return res.json() as Promise<T>;
}
