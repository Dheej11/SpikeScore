import { useEffect, useState } from "react";
import { fetchJson } from "../lib/api";
import type { FavoriteTeam, SearchTeam } from "../types";

export function SearchOverlay(props: {
  open: boolean;
  onClose: () => void;
  onAddFavorite: (t: FavoriteTeam) => void;
  isAlreadyFavorite: (team: SearchTeam) => boolean;
}) {
  const { open, onClose, onAddFavorite, isAlreadyFavorite } = props;
  const [q, setQ] = useState("");
  const [teams, setTeams] = useState<SearchTeam[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = q.trim();
    if (t.length < 2) {
      setTeams([]);
      return;
    }
    setLoading(true);
    setErr(null);
    const id = window.setTimeout(() => {
      fetchJson<{ teams: SearchTeam[] }>(`/api/search?q=${encodeURIComponent(t)}`)
        .then((r) => setTeams(r.teams || []))
        .catch((e) => setErr(e instanceof Error ? e.message : "Search failed"))
        .finally(() => setLoading(false));
    }, 280);
    return () => window.clearTimeout(id);
  }, [q, open]);

  if (!open) return null;

  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="overlay__backdrop" onClick={onClose} />
      <div className="overlay__panel">
        <header className="overlay__head">
          <h2>Add favorite team</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        <input
          className="input"
          placeholder="Search team name…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
        />
        {loading ? <p className="muted">Searching…</p> : null}
        {err ? <p className="err">{err}</p> : null}
        <ul className="search-list">
          {teams.map((team) => (
            <li key={team.id} className="search-list__row">
              {team.img ? <img src={team.img} alt="" className="search-list__img" /> : null}
              <div>
                <div className="search-list__name">{team.name}</div>
                {team.description ? (
                  <div className="search-list__desc">{team.description}</div>
                ) : null}
              </div>
              <button
                type="button"
                className="btn btn--sm"
                disabled={isAlreadyFavorite(team)}
                onClick={() => {
                  onAddFavorite({ id: team.id, name: team.name });
                  onClose();
                }}
              >
                {isAlreadyFavorite(team) ? "Added" : "Add"}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
