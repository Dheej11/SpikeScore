import type { LiveMatch, UpcomingMatch } from "../types";

type Match = LiveMatch | UpcomingMatch;

export function MatchCard(props: {
  match: Match;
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
  const lm = match as LiveMatch;

  return (
    <article
      className={`card ${highlight ? "card--hi" : ""} ${isLive ? "card--live" : ""}`}
    >
      <div className="card__top">
        <div className="card__meta">
          <span className="pill">{match.event || "Event TBA"}</span>
          {isLive && lm.map ? (
            <span className="pill pill--map">{lm.map}</span>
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
      <div className="card__series">{match.series}</div>
      <div className="card__teams">
        <TeamSide
          name={match.team1}
          logo={isLive ? lm.team1Logo : undefined}
          score={isLive ? lm.team1Score : undefined}
          favoriteTeamNames={favoriteTeamNames}
          onStar={onToggleFavoriteTeam}
        />
        <div className="vs">vs</div>
        <TeamSide
          name={match.team2}
          logo={isLive ? lm.team2Logo : undefined}
          score={isLive ? lm.team2Score : undefined}
          favoriteTeamNames={favoriteTeamNames}
          onStar={onToggleFavoriteTeam}
        />
      </div>
      {match.url ? (
        <a className="card__link" href={match.url} target="_blank" rel="noreferrer">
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
