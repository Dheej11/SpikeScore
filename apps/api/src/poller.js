const {
  loadState,
  saveState,
  removeByEndpoint,
} = require("./store");
const { sendToSubscription, isConfigured } = require("./push");
const { fetchLiveMatches, fetchUpcomingMatches } = require("./vlr");

function normName(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function teamMatchesFavorite(teamName, favoriteTeams) {
  const t = normName(teamName);
  if (!t) return false;
  for (const fav of favoriteTeams || []) {
    const n = normName(fav.name);
    if (!n) continue;
    if (t === n || t.includes(n) || n.includes(t)) return true;
  }
  return false;
}

function matchInvolvesFavorite(liveOrUpcoming, favoriteTeams) {
  return (
    teamMatchesFavorite(liveOrUpcoming.team1, favoriteTeams) ||
    teamMatchesFavorite(liveOrUpcoming.team2, favoriteTeams)
  );
}

async function runPollCycle() {
  if (!isConfigured()) return;

  let live = [];
  let upcoming = [];
  try {
    live = await fetchLiveMatches();
    upcoming = await fetchUpcomingMatches();
  } catch (e) {
    console.warn("[poller] fetch failed:", e.message);
    return;
  }

  const state = loadState();
  const now = Date.now();
  const staleEndpoints = new Set();

  const notify = async (subRecord, title, body, url) => {
    const pushSub = {
      endpoint: subRecord.endpoint,
      keys: subRecord.keys,
      expirationTime: subRecord.expirationTime,
    };
    const res = await sendToSubscription(pushSub, {
      title,
      body,
      url: url || "/",
      tag: `spikescore-${title}-${body}`.slice(0, 64),
    });
    if (!res.ok && res.status === 410) {
      staleEndpoints.add(subRecord.endpoint);
    }
  };

  const prefsDefaults = () => ({
    scoreUpdates: true,
    favoriteLive: true,
    favoriteUpcoming: true,
    favoriteUpcomingMinutes: 30,
  });

  for (const sub of state.subscriptions) {
    const prefs = { ...prefsDefaults(), ...(sub.prefs || {}) };
    const favs = sub.favoriteTeams || [];
    const matchKeys = new Set(sub.matchKeys || []);

    for (const m of live) {
      if (!m.matchKey) continue;

      const prev = state.lastLive[m.matchKey];
      const subscribed = matchKeys.has(m.matchKey);

      if (subscribed && prefs.scoreUpdates && prev) {
        const scoreChanged =
          prev.team1Score !== m.team1Score ||
          prev.team2Score !== m.team2Score ||
          prev.map !== m.map;
        if (scoreChanged) {
          await notify(
            sub,
            `${m.team1} vs ${m.team2}`,
            `${m.team1Score} — ${m.team2Score}${
              m.map ? ` · ${m.map}` : ""
            }`,
            m.url
          );
        }
      }

      if (
        prefs.favoriteLive &&
        matchInvolvesFavorite(m, favs) &&
        (!prev || prev.status !== "LIVE")
      ) {
        await notify(
          sub,
          "Live now",
          `${m.team1} vs ${m.team2} is live`,
          m.url
        );
      }
    }

    if (prefs.favoriteUpcoming) {
      const windowMs = Math.max(5, prefs.favoriteUpcomingMinutes) * 60 * 1000;
      for (const u of upcoming) {
        if (!u.matchKey || !u.unixTimestamp) continue;
        if (!matchInvolvesFavorite(u, favs)) continue;
        const starts = u.unixTimestamp * 1000;
        const delta = starts - now;
        if (delta > 0 && delta <= windowMs) {
          const key = `${sub.endpoint}:${u.matchKey}:upcoming`;
          if (!state.upcomingRemindersSent[key]) {
            state.upcomingRemindersSent[key] = now;
            await notify(
              sub,
              "Match starting soon",
              `${u.team1} vs ${u.team2} · ${u.eta || "soon"}`,
              u.url
            );
          }
        }
      }
    }
  }

  const nextLast = { ...state.lastLive };
  for (const m of live) {
    if (!m.matchKey) continue;
    nextLast[m.matchKey] = {
      team1Score: m.team1Score,
      team2Score: m.team2Score,
      map: m.map,
      status: "LIVE",
    };
  }

  const pruneAge = 24 * 60 * 60 * 1000;
  const nextReminders = {};
  for (const [k, t] of Object.entries(state.upcomingRemindersSent || {})) {
    if (now - t < pruneAge) nextReminders[k] = t;
  }

  state.lastLive = nextLast;
  state.upcomingRemindersSent = nextReminders;
  for (const ep of staleEndpoints) {
    removeByEndpoint(state, ep);
  }
  saveState(state);
}

function startPoller(intervalMs = 45000) {
  runPollCycle().catch((e) => console.error("[poller]", e));
  return setInterval(() => {
    runPollCycle().catch((e) => console.error("[poller]", e));
  }, intervalMs);
}

module.exports = { startPoller, runPollCycle };
