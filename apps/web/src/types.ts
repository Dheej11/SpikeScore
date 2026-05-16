export interface LiveMatch {
  matchKey: string;
  team1: string;
  team2: string;
  team1Score: string;
  team2Score: string;
  map: string;
  mapNumber: string;
  status: string;
  event: string;
  series: string;
  team1Logo: string;
  team2Logo: string;
  url: string;
}

export interface UpcomingMatch {
  matchKey: string;
  team1: string;
  team2: string;
  eta: string;
  unixTimestamp: number | null;
  event: string;
  series: string;
  url: string;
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
