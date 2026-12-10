export interface OtakuGenre {
  title: string;
  genreId: string;
}

export interface OtakuEpisodeLink {
  title: string;
  episodeId: string;
}

export interface OtakuOngoingItem {
  title: string;
  poster: string;
  episodes: string;
  releaseDay: string;
  latestReleaseDate: string;
  animeId: string;
}

export interface OtakuCompletedItem {
  title: string;
  poster: string;
  episodes: string;
  score: string;
  lastReleaseDate: string;
  animeId: string;
}

export interface OtakuHomeData {
  ongoing: OtakuOngoingItem[];
  completed: OtakuCompletedItem[];
}

export interface OtakuSearchItem {
  title: string;
  poster: string;
  status: string;
  score: string;
  animeId: string;
  genreList: OtakuGenre[];
}

export interface OtakuRecommendedItem {
  title: string;
  poster: string;
  animeId: string;
}

export interface OtakuAnimeDetail {
  title: string;
  japanese: string;
  poster: string;
  score: string;
  producers: string;
  type: string;
  status: string;
  episodes: string;
  duration: string;
  aired: string;
  studios: string;
  synopsis: string[];
  genreList: OtakuGenre[];
  episodeList: OtakuEpisodeLink[];
  recommendedAnimeList: OtakuRecommendedItem[];
}

export interface OtakuServerItem {
  title: string;
  serverId: string;
}

export interface OtakuServerQuality {
  title: string;
  serverList: OtakuServerItem[];
}

export interface OtakuDownloadQuality {
  title: string;
  size?: string;
  urls: { title: string; url: string }[];
}

export interface OtakuEpisodeDetail {
  title: string;
  animeId: string;
  releaseTime: string;
  defaultStreamingUrl: string;
  prevEpisode: OtakuEpisodeLink | null;
  nextEpisode: OtakuEpisodeLink | null;
  qualities: OtakuServerQuality[];
  downloads: OtakuDownloadQuality[];
  episodeList: OtakuEpisodeLink[];
}

export type AnimeSeason = "WINTER" | "SPRING" | "SUMMER" | "FALL";

export type SeasonSort = "POPULARITY_DESC" | "SCORE_DESC";

export interface SeasonAnimeItem {
  id: number;
  title: string;
  englishTitle: string;
  poster: string;
  score: string;
  episodes: string;
  format: string;
}

export interface SeasonPageResult {
  items: SeasonAnimeItem[];
  currentPage: number;
  lastPage: number;
  hasNextPage: boolean;
}

export interface SavedBookmark {
  animeId: string;
  title: string;
  poster: string;
  status?: string;
  savedAt: number;
}

export interface WatchHistoryItem {
  episodeId: string;
  episodeTitle: string;
  animeId?: string;
  animeTitle: string;
  poster?: string;
  watchedAt: number;
}
