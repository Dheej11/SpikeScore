/* eslint-disable no-undef */
import { clientsClaim } from "workbox-core";
import { precacheAndRoute } from "workbox-precaching";

precacheAndRoute(self.__WB_MANIFEST || []);

self.addEventListener("activate", () => {
  clientsClaim();
});

self.addEventListener("push", (event) => {
  let payload = { title: "SpikeScore", body: "Match update", url: "/" };
  try {
    const text = event.data?.text();
    if (text) Object.assign(payload, JSON.parse(text));
  } catch {
    /* ignore */
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "/icon.svg",
      badge: "/icon.svg",
      tag: payload.tag || "spikescore",
      renotify: true,
      data: { url: payload.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/";
  event.waitUntil(
    (async () => {
      const origin = self.location.origin;
      let absolute = target;
      try {
        absolute = new URL(target, origin).href;
      } catch {
        absolute = origin + (target.startsWith("/") ? target : `/${target}`);
      }
      const all = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const c of all) {
        if (c.url === absolute) {
          await c.focus();
          return;
        }
      }
      await self.clients.openWindow(absolute);
    })()
  );
});
