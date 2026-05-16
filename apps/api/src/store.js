const fs = require("fs");
const path = require("path");
const { DATA_DIR, STATE_PATH } = require("./paths");

const defaultState = () => ({
  subscriptions: [],
  lastLive: {},
  upcomingRemindersSent: {},
});

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadState() {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(STATE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      ...defaultState(),
      ...parsed,
      subscriptions: Array.isArray(parsed.subscriptions)
        ? parsed.subscriptions
        : [],
    };
  } catch {
    return defaultState();
  }
}

function saveState(state) {
  ensureDataDir();
  const tmp = `${STATE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), "utf8");
  fs.renameSync(tmp, STATE_PATH);
}

function normalizeSubscription(body) {
  const sub = body?.subscription;
  if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) {
    return null;
  }
  return {
    endpoint: sub.endpoint,
    keys: {
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
    },
    expirationTime: sub.expirationTime ?? null,
  };
}

function upsertSubscription(state, record) {
  const idx = state.subscriptions.findIndex(
    (s) => s.endpoint === record.endpoint
  );
  if (idx >= 0) {
    state.subscriptions[idx] = { ...state.subscriptions[idx], ...record };
  } else {
    state.subscriptions.push(record);
  }
}

function removeByEndpoint(state, endpoint) {
  state.subscriptions = state.subscriptions.filter((s) => s.endpoint !== endpoint);
}

module.exports = {
  loadState,
  saveState,
  normalizeSubscription,
  upsertSubscription,
  removeByEndpoint,
};
