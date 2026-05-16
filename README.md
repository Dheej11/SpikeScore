# SpikeScore

SpikeScore is a **Progressive Web App** for Valorant esports scores. It reads match data from **[vlrggapi](https://github.com/axsddlr/vlrggapi)** (unofficial VLR.GG API) and adds **favorites**, **per-match subscriptions**, and **Web Push** notifications for score changes and favorite-team reminders.

## Monorepo layout

| Package | Description |
|--------|-------------|
| `apps/web` | Vite + React PWA (live / upcoming / favorites / settings) |
| `apps/api` | Express backend: proxies vlrggapi, stores push subscriptions, polls and notifies |

## Prerequisites

1. **Node.js 20+** and npm.
2. **vlrggapi** running (default `http://127.0.0.1:3001`). Clone and run it from its own repo, or set `VLRGGAPI_BASE` to a reachable deployment.

## Quick start

From this directory (`SpikeScore`):

```bash
npm install
```

### 1) Start vlrggapi

In your vlrggapi project (port **3001** by default):

```bash
# example — follow that repo’s README for the exact command
python -m uvicorn main:app --host 127.0.0.1 --port 3001
```

### 2) Configure Web Push (optional but recommended)

Generate VAPID keys:

```bash
npm run gen-vapid -w spikescore-api
```

Copy the printed values into `apps/api/.env` (see `apps/api/.env.example`). Use a real `VAPID_SUBJECT` (`mailto:…` or `https://…` you control).

Without VAPID keys, the app still loads scores; the server skips push delivery.

### 3) Run API + PWA together

```bash
npm run dev
```

- **Web:** http://localhost:5173 (proxies `/api` to the API)
- **API:** http://localhost:4000

Open the web app, add **favorite teams** (search), tap the **bell** on matches you care about, then in **More** enable **notifications**.

## Production notes

- Serve the **built** web app (`apps/web/dist`) over **HTTPS**. Push subscriptions require a secure context (localhost is exempt).
- Set `VITE_API_URL` when the API is on another origin, and configure `CORS_ORIGIN` on the API accordingly.
- The API persists subscriptions and poller state in `apps/api/data/server-state.json` (created at runtime). Back it up or replace with a real database for multi-instance hosting.

## Features

- **Live** and **upcoming** match lists aligned with vlrggapi’s `/v2/match` scrapers.
- **Favorites** tab: live + upcoming filtered to teams you follow.
- **Match alerts**: subscribe to a match for **map/score change** notifications (server compares consecutive polls).
- **Favorite alerts**: optional **going live** and **starting soon** (within N minutes) reminders; names are matched flexibly to VLR listings.
- **PWA**: offline shell via the service worker, install prompt when the browser supports it.
- **Pull-free updates**: automatic refresh on a short interval plus manual refresh.

## Scripts

| Command | Purpose |
|--------|---------|
| `npm run dev` | Run API + web in watch mode |
| `npm run build` | Build the PWA to `apps/web/dist` |
| `npm run start` | Run the API only (`node apps/api/src/index.js`) |

## License

MIT (same spirit as the upstream ecosystem — confirm licenses for vlrggapi and VLR content in your own deployment).
