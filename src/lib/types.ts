export type EpisodeId = string; // "S01E04"

export const ALL_TAGS = [
  "canon",
  "classic",
  "season-finale",
  "interdimensional-cable",
  "evil-morty",
  "citadel",
  "anthology",
  "bottle-episode",
  "multiverse",
  "holiday",
  "movie-length",
  "meta",
] as const;

export type EpisodeTag = (typeof ALL_TAGS)[number];

export type Episode = {
  id: EpisodeId;
  season: number;
  episode: number;
  title: string;
  watchUrl: string;
  airDate: string;
  description: string;
  characters: string[];
  tags: EpisodeTag[];
  imdbRating?: number;
};

export type FilterState = {
  seasonRange: [number, number];
  characters: string[];
  tags: EpisodeTag[];
  excludeSeen: boolean;
};

export type AppState = {
  currentEpisode: Episode | null;
  filters: FilterState;
  isSpinning: boolean;
  seenEpisodeIds: Set<EpisodeId>;
};

export const WATCH_BASE = "https://www.wcoflix.tv";
export const WCO_BASE = "https://www.wco.tv";

export const toWcoUrl = (watchUrl: string): string =>
  watchUrl.replace(WATCH_BASE, WCO_BASE);
// Rick and Morty runs 9 seasons. wco.tv and wcoflix.tv share the identical
// episode slug (only the domain differs), so we store one wcoflix `watchUrl`
// with the exact captured slug and derive the wco.tv link via `toWcoUrl`.
// There is deliberately NO `toWatchUrl` slug builder: the real slugs are not
// formula-generatable (Season 1 omits `season-1`; S6E1 "Solaricks" has no
// title slug; apostrophes are a hyphen in S1-5 but deleted in S6+), so slugs
// are captured per-episode in scripts/seed-episodes.ts, never regenerated.
export const MAX_SEASON = 9;

export const formatEpisodeId = (season: number, episode: number): EpisodeId =>
  `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`;

export const TOP_CHARACTERS = [
  "Rick",
  "Morty",
  "Summer",
  "Beth",
  "Jerry",
  "Mr. Poopybutthole",
  "Birdperson",
  "Squanchy",
  "Mr. Meeseeks",
  "Evil Morty",
  "Space Beth",
  "Unity",
] as const;
