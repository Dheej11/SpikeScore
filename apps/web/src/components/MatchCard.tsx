import type { MatchSummary } from "../types";

export function MatchCard(props: {
  match: MatchSummary;
  variant: "live" | "upcoming";
  highlight?: boolean;
  notifyOn?: boolean;
  onToggleNotify?: () => void;
  favoriteTeamNames: string[];
  onToggleFavoriteTeam?: (name: string) => void;
  countdown?: string | null;
}) {
  const {
    match,
    variant,
    highlight,
    notifyOn,
    onToggleNotify,
    favoriteTeamNames,
    onToggleFavoriteTeam,
    countdown,
  } = props;

  const isLive = variant === "live";
  
  // Try to find current map name
  const currentMap = match.maps && match.maps.length > 0 ? match.maps[match.maps.length - 1].name : null;

  const team1 = match.teams?.[0];
  const team2 = match.teams?.[1];

  return (
    <article
      className={`card ${highlight ? "card--hi" : ""} ${isLive ? "card--live" : ""}`}
    >
      <div className="card__top">
        <div className="card__meta">
          <span className="pill">{match.event || "Event TBA"}</span>
          {isLive && currentMap ? (
            <span className="pill pill--map">{currentMap}</span>
          ) : null}
          {!isLive && countdown ? (
            <span className="pill pill--time">{countdown}</span>
          ) : null}
        </div>
        {onToggleNotify ? (
          <button
            type="button"
            className={`icon-btn ${notifyOn ? "icon-btn--on" : ""}`}
            title={notifyOn ? "Stop match alerts" : "Alert me for this match"}
            onClick={onToggleNotify}
          >
            {notifyOn ? "🔔" : "🔕"}
          </button>
        ) : null}
      </div>
      <div className="card__series">{match.tournament}</div>
      <div className="card__teams">
        <TeamSide
          name={team1?.name || "TBD"}
          logo={team1?.logoUrl || undefined}
          score={isLive ? match.score?.team1?.toString() : undefined}
          favoriteTeamNames={favoriteTeamNames}
          onStar={onToggleFavoriteTeam}
        />
        <div className="vs">vs</div>
        <TeamSide
          name={team2?.name || "TBD"}
          logo={team2?.logoUrl || undefined}
          score={isLive ? match.score?.team2?.toString() : undefined}
          favoriteTeamNames={favoriteTeamNames}
          onStar={onToggleFavoriteTeam}
        />
      </div>
      {match.sourceUrl ? (
        <a className="card__link" href={match.sourceUrl} target="_blank" rel="noreferrer">
          Open on VLR ↗
        </a>
      ) : null}
    </article>
  );
}

function TeamSide(props: {
  name: string;
  logo?: string;
  score?: string;
  favoriteTeamNames: string[];
  onStar?: (name: string) => void;
}) {
  const { name, logo, score, favoriteTeamNames, onStar } = props;
  const starred = favoriteTeamNames.some(
    (f) => f.toLowerCase() === name.toLowerCase()
  );
  return (
    <div className="team">
      {logo ? <img className="team__logo" src={logo} alt="" loading="lazy" /> : null}
      <div className="team__block">
        <div className="team__name">{name}</div>
        {score !== undefined ? <div className="team__score">{score || "—"}</div> : null}
      </div>
      {onStar ? (
        <button
          type="button"
          className={`star ${starred ? "star--on" : ""}`}
          title={starred ? "Remove favorite" : "Favorite team"}
          onClick={() => onStar(name)}
        >
          ★
        </button>
      ) : null}
    </div>
  );
}
