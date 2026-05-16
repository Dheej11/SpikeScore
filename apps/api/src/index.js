require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const {
  loadState,
  saveState,
  normalizeSubscription,
  upsertSubscription,
  removeByEndpoint,
} = require("./store");
const {
  VLRGGAPI_BASE,
  fetchLiveMatches,
  fetchUpcomingMatches,
  fetchSearch,
} = require("./vlr");
const { configure, isConfigured, getPublicKey, sendToSubscription } = require("./push");
const { startPoller } = require("./poller");

const PORT = Number(process.env.PORT) || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

configure();

const app = express();
app.use(
  cors({
    origin: CORS_ORIGIN === "*" ? true : CORS_ORIGIN.split(",").map((s) => s.trim()),
  })
);
app.use(express.json({ limit: "128kb" }));

app.get("/api/health", async (req, res) => {
  const pushReady = isConfigured();
  let vlrOk = false;
  try {
    const r = await axios.get(`${VLRGGAPI_BASE}/v2/health`, { timeout: 5000 });
    vlrOk = r.data?.status === "success";
  } catch {
    vlrOk = false;
  }
  res.json({
    ok: true,
    vlrggapi: { base: VLRGGAPI_BASE, ok: vlrOk },
    push: { configured: pushReady },
  });
});

app.get("/api/matches/live", async (req, res) => {
  try {
    const matches = await fetchLiveMatches();
    res.json({ matches });
  } catch (e) {
    console.error(e);
    res.status(e.status || 500).json({ error: e.message || "Failed to load live matches" });
  }
});

app.get("/api/matches/upcoming", async (req, res) => {
  try {
    const matches = await fetchUpcomingMatches();
    res.json({ matches });
  } catch (e) {
    console.error(e);
    res.status(e.status || 500).json({ error: e.message || "Failed to load upcoming matches" });
  }
});

app.get("/api/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) {
    return res.status(400).json({ error: "Query must be at least 2 characters" });
  }
  try {
    const results = await fetchSearch(q);
    res.json(results);
  } catch (e) {
    console.error(e);
    res.status(e.status || 500).json({ error: e.message || "Search failed" });
  }
});

app.get("/api/push/public-key", (req, res) => {
  res.json({ publicKey: getPublicKey(), enabled: isConfigured() });
});

app.post("/api/push/subscribe", (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({
      error: "Push is not configured. Set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT on the server.",
    });
  }
  const subscription = normalizeSubscription(req.body);
  if (!subscription) {
    return res.status(400).json({ error: "Invalid push subscription payload" });
  }

  const clientId =
    typeof req.body.clientId === "string" && req.body.clientId.length > 0
      ? req.body.clientId
      : null;

  const favoriteTeams = Array.isArray(req.body.favoriteTeams)
    ? req.body.favoriteTeams
        .filter((t) => t && typeof t.name === "string")
        .map((t) => ({
          id: t.id != null ? String(t.id) : "",
          name: String(t.name).slice(0, 120),
        }))
        .slice(0, 40)
    : [];

  const matchKeys = Array.isArray(req.body.matchKeys)
    ? [...new Set(req.body.matchKeys.map((k) => String(k)))].slice(0, 80)
    : [];

  const prefs =
    req.body.prefs && typeof req.body.prefs === "object" ? req.body.prefs : {};

  const state = loadState();
  upsertSubscription(state, {
    ...subscription,
    clientId,
    favoriteTeams,
    matchKeys,
    prefs: {
      scoreUpdates: prefs.scoreUpdates !== false,
      favoriteLive: prefs.favoriteLive !== false,
      favoriteUpcoming: prefs.favoriteUpcoming !== false,
      favoriteUpcomingMinutes: Number(prefs.favoriteUpcomingMinutes) || 30,
    },
    updatedAt: Date.now(),
  });
  saveState(state);

  res.json({ ok: true });
});

app.post("/api/push/unsubscribe", (req, res) => {
  const endpoint = req.body?.endpoint;
  if (!endpoint || typeof endpoint !== "string") {
    return res.status(400).json({ error: "endpoint required" });
  }
  const state = loadState();
  removeByEndpoint(state, endpoint);
  saveState(state);
  res.json({ ok: true });
});

app.post("/api/push/test", async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ error: "Push not configured" });
  }
  const subscription = normalizeSubscription(req.body);
  if (!subscription) {
    return res.status(400).json({ error: "Invalid subscription" });
  }
  const r = await sendToSubscription(subscription, {
    title: "SpikeScore",
    body: "Notifications are working.",
    url: "/",
    tag: "spikescore-test",
  });
  if (!r.ok) return res.status(502).json({ error: r.error || "send failed" });
  res.json({ ok: true });
});

startPoller(Number(process.env.POLL_INTERVAL_MS) || 45000);

app.listen(PORT, () => {
  console.log(`SpikeScore API http://localhost:${PORT}`);
  console.log(`VLRGGAPI_BASE=${VLRGGAPI_BASE}`);
  if (!isConfigured()) {
    console.warn("Web Push disabled — set VAPID_* env vars (npm run gen-vapid -w spikescore-api)");
  }
});
