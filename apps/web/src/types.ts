export type MatchStatus = "live" | "upcoming" | "completed" | "unknown";

export interface TeamSummary {
  id: string | null;
  name: string;
  tag: string | null;
  logoUrl: string | null;
  region: string | null;
  country: string | null;
}

export interface MatchSummary {
  id: string | null;
  status: MatchStatus;
  event: string | null;
  tournament: string | null;
  stage: string | null;
  startsAt: string | null;
  vodUrl: string | null;
  sourceUrl: string | null;
  teams: [TeamSummary, TeamSummary] | TeamSummary[];
  score: {
    team1: number | null;
    team2: number | null;
  };
  maps: Array<{
    name: string | null;
    score: {
      team1: number | null;
      team2: number | null;
    };
  }>;
}

export interface FavoriteTeam {
  id: string;
  name: string;
}

export interface SearchTeam {
  id: string;
  name: string;
  img?: string;
  description?: string;
}

export type TabId = "live" | "upcoming" | "favorites" | "settings";

export interface NotifyPrefs {
  scoreUpdates: boolean;
  favoriteLive: boolean;
  favoriteUpcoming: boolean;
  favoriteUpcomingMinutes: number;
}
