import { useEffect, useState } from "react";
import { fetchJson } from "../lib/api";
import type { FavoriteTeam, TeamSummary } from "../types";

export function SearchOverlay(props: {
  open: boolean;
  onClose: () => void;
  onAddFavorite: (t: FavoriteTeam) => void;
  isAlreadyFavorite: (team: FavoriteTeam) => boolean;
}) {
  const { open, onClose, onAddFavorite, isAlreadyFavorite } = props;
  const [q, setQ] = useState("");
  const [teams, setTeams] = useState<TeamSummary[]>([]);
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
      fetchJson<{ data: { teams: any[] } }>(`/api/v1/search?q=${encodeURIComponent(t)}`)
        .then((r) => {
          const rawTeams = r.data?.teams || [];
          setTeams(rawTeams.map(t => ({
            id: t.vlrId || t.id,
            name: t.name,
            tag: t.tag,
            logoUrl: t.logoUrl,
            region: t.region,
            country: t.country
          })));
        })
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
          {teams.map((team) => {
            // we use team.id (which is vlrId) to add to favorites
            const favTeam: FavoriteTeam = { id: team.id || "", name: team.name };
            return (
              <li key={team.id || team.name} className="search-list__row">
                {team.logoUrl ? <img src={team.logoUrl} alt="" className="search-list__img" /> : null}
                <div>
                  <div className="search-list__name">{team.name} {team.tag ? `[${team.tag}]` : ""}</div>
                  {team.region ? (
                    <div className="search-list__desc">{team.region}</div>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="btn btn--sm"
                  disabled={isAlreadyFavorite(favTeam)}
                  onClick={() => {
                    onAddFavorite(favTeam);
                    onClose();
                  }}
                >
                  {isAlreadyFavorite(favTeam) ? "Added" : "Add"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
