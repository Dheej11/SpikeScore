import { useEffect, useMemo, useState } from "react";
import { MatchCard } from "./components/MatchCard";
import { SearchOverlay } from "./components/SearchOverlay";
import { TabBar } from "./components/TabBar";
import { useClientId } from "./hooks/useClientId";
import { useFavorites } from "./hooks/useFavorites";
import { useMatchSubscriptions } from "./hooks/useMatchSubscriptions";
import { useMatches } from "./hooks/useMatches";
import { useNotifyPrefs, usePushRegistration } from "./hooks/usePushRegistration";
import { formatCountdown, matchTouchesFavorite } from "./lib/matchFilters";
import type { TabId } from "./types";

type InstallPrompt = Event & { prompt: () => Promise<void> };

export default function App() {
  const [tab, setTab] = useState<TabId>("live");
  const [searchOpen, setSearchOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallPrompt | null>(null);

  const clientId = useClientId();
  const { live, upcoming, error, loading, refreshedAt, reload } = useMatches(15000);
  const { favorites, toggle } = useFavorites();
  const { matchKeys, toggle: toggleMatchSub, has: hasMatchSub } = useMatchSubscriptions();
  const { prefs, setPrefs } = useNotifyPrefs();
  const push = usePushRegistration(clientId, favorites, matchKeys, prefs);

  const favoriteNames = useMemo(() => favorites.map((f) => f.name), [favorites]);

  const favLive = useMemo(
    () => live.filter((m) => matchTouchesFavorite(m, favoriteNames)),
    [live, favoriteNames]
  );
  const favUpcoming = useMemo(
    () => upcoming.filter((m) => matchTouchesFavorite(m, favoriteNames)),
    [upcoming, favoriteNames]
  );

  const toggleFavoriteByName = (name: string) => {
    const found = favorites.find((f) => f.name.toLowerCase() === name.toLowerCase());
    toggle(found || { id: "", name });
  };

  const timeLabel = refreshedAt
    ? new Date(refreshedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          Spike<span>Score</span>
        </h1>
        <div className="toolbar">
          <span className="muted">{loading ? "Syncing…" : `Updated ${timeLabel}`}</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => reload()}>
            Refresh
          </button>
        </div>
      </header>

      {installEvent ? (
        <div className="banner banner--info">
          <span>Install SpikeScore for quick access from your home screen.</span>
          <button
            type="button"
            className="btn btn--sm"
            onClick={async () => {
              await installEvent.prompt();
              setInstallEvent(null);
            }}
          >
            Install
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="banner">
          <span>{error}</span>
          <button type="button" className="btn btn--sm" onClick={() => reload()}>
            Retry
          </button>
        </div>
      ) : null}

      <main className="panel">
        {tab === "live" ? (
          <>
            <div className="panel__head">
              <h2>Live matches</h2>
              <span className="pill pill--map">{live.length} live</span>
            </div>
            {live.length === 0 && !loading ? (
              <p className="muted">No live matches right now. Check Upcoming for the next games.</p>
            ) : null}
            {live.map((m) => (
              <MatchCard
                key={m.id || Math.random().toString()}
                match={m}
                variant="live"
                highlight={matchTouchesFavorite(m, favoriteNames)}
                notifyOn={hasMatchSub(m.id || "")}
                onToggleNotify={() => toggleMatchSub(m.id || "")}
                favoriteTeamNames={favoriteNames}
                onToggleFavoriteTeam={toggleFavoriteByName}
              />
            ))}
          </>
        ) : null}

        {tab === "upcoming" ? (
          <>
            <div className="panel__head">
              <h2>Upcoming</h2>
              <button type="button" className="btn btn--sm" onClick={() => setSearchOpen(true)}>
                + Favorite
              </button>
            </div>
            {upcoming.length === 0 && !loading ? (
              <p className="muted">No upcoming matches listed.</p>
            ) : null}
            {upcoming.map((m) => (
              <MatchCard
                key={m.id || Math.random().toString()}
                match={m}
                variant="upcoming"
                highlight={matchTouchesFavorite(m, favoriteNames)}
                notifyOn={hasMatchSub(m.id || "")}
                onToggleNotify={() => toggleMatchSub(m.id || "")}
                favoriteTeamNames={favoriteNames}
                onToggleFavoriteTeam={toggleFavoriteByName}
                countdown={formatCountdown(m.startsAt)}
              />
            ))}
          </>
        ) : null}

        {tab === "favorites" ? (
          <>
            <div className="panel__head">
              <h2>Your teams</h2>
              <button type="button" className="btn btn--sm" onClick={() => setSearchOpen(true)}>
                + Add
              </button>
            </div>
            {favorites.length === 0 ? (
              <p className="muted">
                Add teams you follow. We highlight their matches here and can notify you before they
                play (enable alerts in More).
              </p>
            ) : (
              <ul className="search-list" style={{ marginBottom: 16 }}>
                {favorites.map((f) => (
                  <li key={`${f.id}:${f.name}`} className="search-list__row">
                    <div className="search-list__name">{f.name}</div>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => toggle(f)}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <h3 className="panel__head" style={{ marginTop: 8 }}>
              <span>Live</span>
            </h3>
            {favLive.length === 0 ? (
              <p className="muted">None of your teams are live.</p>
            ) : null}
            {favLive.map((m) => (
              <MatchCard
                key={m.id || Math.random().toString()}
                match={m}
                variant="live"
                highlight
                notifyOn={hasMatchSub(m.id || "")}
                onToggleNotify={() => toggleMatchSub(m.id || "")}
                favoriteTeamNames={favoriteNames}
                onToggleFavoriteTeam={toggleFavoriteByName}
              />
            ))}
            <h3 className="panel__head">
              <span>Upcoming</span>
            </h3>
            {favUpcoming.length === 0 ? (
              <p className="muted">No scheduled matches found for your teams on this feed.</p>
            ) : null}
            {favUpcoming.map((m) => (
              <MatchCard
                key={m.id || Math.random().toString()}
                match={m}
                variant="upcoming"
                highlight
                notifyOn={hasMatchSub(m.id || "")}
                onToggleNotify={() => toggleMatchSub(m.id || "")}
                favoriteTeamNames={favoriteNames}
                onToggleFavoriteTeam={toggleFavoriteByName}
                countdown={formatCountdown(m.startsAt)}
              />
            ))}
          </>
        ) : null}

        {tab === "settings" ? (
          <>
            <div className="panel__head">
              <h2>More</h2>
            </div>
            <section className="settings-block">
              <h3>Notifications</h3>
              <p className="muted" style={{ marginTop: 0 }}>
                Alerts are sent from the SpikeScore server while it runs. Subscribe to individual
                matches for score updates, or favorite teams for live and pre-match reminders.
              </p>
              {!push.serverEnabled ? (
                <p className="err">
                  Server push is off. Add VAPID keys to the API (see README), then restart the
                  backend.
                </p>
              ) : null}
              <div className="row">
                <span>Enable on this device</span>
                {push.subscription ? (
                  <button type="button" className="btn btn--ghost btn--sm" onClick={push.unsubscribeLocal}>
                    Turn off
                  </button>
                ) : (
                  <button type="button" className="btn btn--sm" onClick={push.subscribe}>
                    Enable
                  </button>
                )}
              </div>
              {push.status ? <p className="muted">{push.status}</p> : null}
            </section>

            <section className="settings-block">
              <h3>Alert types</h3>
              <label className="row">
                <span>Subscribed match score changes</span>
                <input
                  type="checkbox"
                  checked={prefs.scoreUpdates}
                  onChange={(e) => setPrefs((p) => ({ ...p, scoreUpdates: e.target.checked }))}
                />
              </label>
              <label className="row">
                <span>Favorite team goes live</span>
                <input
                  type="checkbox"
                  checked={prefs.favoriteLive}
                  onChange={(e) => setPrefs((p) => ({ ...p, favoriteLive: e.target.checked }))}
                />
              </label>
              <label className="row">
                <span>Upcoming reminder (favorites)</span>
                <input
                  type="checkbox"
                  checked={prefs.favoriteUpcoming}
                  onChange={(e) => setPrefs((p) => ({ ...p, favoriteUpcoming: e.target.checked }))}
                />
              </label>
              <label className="row">
                <span>Remind within (minutes)</span>
                <input
                  className="input"
                  style={{ maxWidth: 100, margin: 0 }}
                  type="number"
                  min={5}
                  max={180}
                  value={prefs.favoriteUpcomingMinutes}
                  onChange={(e) =>
                    setPrefs((p) => ({
                      ...p,
                      favoriteUpcomingMinutes: Number(e.target.value) || 30,
                    }))
                  }
                />
              </label>
            </section>

            <section className="settings-block">
              <h3>Data source</h3>
              <p className="muted" style={{ marginTop: 0 }}>
                Match data is read from your{" "}
                <a href="https://github.com/axsddlr/vlrggapi" className="card__link">
                  vlrggapi
                </a>{" "}
                instance (scrapes VLR.GG). Run vlrggapi locally (port 3001) or point{" "}
                <code>VLRGGAPI_BASE</code> at a deployed API.
              </p>
            </section>
          </>
        ) : null}
      </main>

      <TabBar active={tab} onChange={setTab} />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onAddFavorite={(t) => toggle(t)}
        isAlreadyFavorite={(team) =>
          favorites.some(
            (f) =>
              (team.id && f.id === team.id) ||
              f.name.toLowerCase() === team.name.toLowerCase()
          )
        }
      />
    </div>
  );
}
