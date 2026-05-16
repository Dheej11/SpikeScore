import { useCallback, useEffect, useState } from "react";
import { fetchJson, postJson } from "../lib/api";
import { urlBase64ToUint8Array } from "../lib/vapid";
import type { FavoriteTeam, NotifyPrefs } from "../types";

const PREFS_KEY = "spikescore:notifyPrefs";

const defaultPrefs: NotifyPrefs = {
  scoreUpdates: true,
  favoriteLive: true,
  favoriteUpcoming: true,
  favoriteUpcomingMinutes: 30,
};

function readPrefs(): NotifyPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaultPrefs;
    const p = JSON.parse(raw) as Partial<NotifyPrefs>;
    return { ...defaultPrefs, ...p };
  } catch {
    return defaultPrefs;
  }
}

export function useNotifyPrefs() {
  const [prefs, setPrefs] = useState<NotifyPrefs>(readPrefs);

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs]);

  return { prefs, setPrefs };
}

export function usePushRegistration(
  clientId: string,
  favorites: FavoriteTeam[],
  matchKeys: string[],
  prefs: NotifyPrefs
) {
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [serverEnabled, setServerEnabled] = useState(false);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    fetchJson<{ publicKey: string; enabled: boolean }>("/api/push/public-key")
      .then((r) => {
        setPublicKey(r.publicKey || null);
        setServerEnabled(!!r.enabled && !!r.publicKey);
      })
      .catch(() => {
        setPublicKey(null);
        setServerEnabled(false);
      });
  }, []);

  const subscribe = useCallback(async () => {
    if (!serverEnabled || !publicKey) {
      setStatus("Push is not configured on the server.");
      return;
    }
    if (!("Notification" in window)) {
      setStatus("Notifications are not supported in this browser.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      setStatus("Notification permission was not granted.");
      return;
    }
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
    setSubscription(sub);
    setStatus("Subscribed on this device.");
  }, [publicKey, serverEnabled]);

  const unsubscribeLocal = useCallback(async () => {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      try {
        await postJson("/api/push/unsubscribe", { endpoint: sub.endpoint });
      } catch {
        /* ignore */
      }
      await sub.unsubscribe();
    }
    setSubscription(null);
    setStatus("Notifications turned off.");
  }, []);

  useEffect(() => {
    if (!subscription) return;
    const json = subscription.toJSON();
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) return;

    const body = {
      subscription: {
        endpoint: json.endpoint,
        keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
        expirationTime: json.expirationTime,
      },
      clientId,
      favoriteTeams: favorites,
      matchKeys,
      prefs,
    };

    postJson("/api/push/subscribe", body).catch(() => {
      setStatus("Could not sync preferences with the server.");
    });
  }, [subscription, clientId, favorites, matchKeys, prefs]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription();
      setSubscription(sub);
    });
  }, []);

  return {
    subscription,
    serverEnabled,
    subscribe,
    unsubscribeLocal,
    status,
    setStatus,
  };
}
