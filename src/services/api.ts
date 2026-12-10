import type {
  AnimeSeason,
  OtakuAnimeDetail,
  OtakuCompletedItem,
  OtakuDownloadQuality,
  OtakuEpisodeDetail,
  OtakuEpisodeLink,
  OtakuGenre,
  OtakuHomeData,
  OtakuOngoingItem,
  OtakuRecommendedItem,
  OtakuSearchItem,
  OtakuServerQuality,
  SeasonPageResult,
  SeasonSort,
} from "../types/anime";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "https://www.sankavollerei.web.id/anime";

const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map<string, { expiresAt: number; value: unknown }>();

interface OtakuEnvelope<T> {
  status?: string;
  statusCode?: number;
  message?: string;
  ok?: boolean;
  data?: T | null;
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

function formatEpisodeLabel(title: string, episodeId = ""): string {
  const fromTitle = title.match(/(?:episode|eps?)\s*([0-9]+(?:\.[0-9]+)?)/i);
  if (fromTitle?.[1]) {
    return `Episode ${fromTitle[1]}`;
  }
  const fromId = episodeId.match(/episode-([0-9]+(?:\.[0-9]+)?)/i);
  if (fromId?.[1]) {
    return `Episode ${fromId[1]}`;
  }
  const cleaned = title.replace(/\s*sub(?:title)?\s+indonesia\s*/i, "").trim();
  return cleaned || title;
}

async function requestOtaku<T>(
  path: string,
  signal?: AbortSignal,
  useCache = true
): Promise<T> {
  const url = `${API_BASE}${path}`;
  if (useCache) {
    const cached = responseCache.get(url);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value as T;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      "Tidak dapat terhubung ke Otakudesu API. Periksa koneksi internet Anda lalu coba lagi."
    );
  }

  if (response.status === 429) {
    throw new Error(
      "Batas permintaan API tercapai (rate limit). Tunggu sekitar satu menit lalu muat ulang."
    );
  }

  let payload: OtakuEnvelope<T>;
  try {
    payload = (await response.json()) as OtakuEnvelope<T>;
  } catch {
    throw new Error("Respons server tidak valid. Coba muat ulang beberapa saat lagi.");
  }

  if (
    !response.ok ||
    (typeof payload.statusCode === "number" && payload.statusCode >= 400) ||
    payload.ok === false ||
    payload.data === undefined ||
    payload.data === null
  ) {
    throw new Error(
      payload.message || `Gagal memuat data dari Otakudesu (kode ${response.status}).`
    );
  }

  if (useCache) {
    responseCache.set(url, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      value: payload.data,
    });
  }

  return payload.data;
}

export async function fetchHome(signal?: AbortSignal): Promise<OtakuHomeData> {
  const data = await requestOtaku<{
    ongoing?: {
      animeList?: (Omit<OtakuOngoingItem, "episodes"> & {
        episodes?: string | number | null;
      })[];
    };
    completed?: {
      animeList?: (Omit<OtakuCompletedItem, "episodes"> & {
        episodes?: string | number | null;
      })[];
    };
  }>("/home", signal);

  return {
    ongoing: (data.ongoing?.animeList ?? []).map((item) => ({
      ...item,
      episodes: toText(item.episodes),
    })),
    completed: (data.completed?.animeList ?? []).map((item) => ({
      ...item,
      episodes: toText(item.episodes),
    })),
  };
}

export async function fetchSearch(
  query: string,
  signal?: AbortSignal
): Promise<OtakuSearchItem[]> {
  const data = await requestOtaku<{ animeList?: OtakuSearchItem[] }>(
    `/search/${encodeURIComponent(query)}`,
    signal
  );

  return (data.animeList ?? []).filter(
    (item) =>
      Boolean(item.animeId) &&
      !item.title.toLowerCase().includes("[batch]") &&
      !item.animeId.toLowerCase().includes("-batch")
  );
}

export async function fetchAnimeDetail(
  animeId: string,
  signal?: AbortSignal
): Promise<OtakuAnimeDetail> {
  const data = await requestOtaku<{
    title?: string;
    japanese?: string;
    poster?: string;
    score?: string;
    producers?: string;
    type?: string;
    status?: string;
    episodes?: string | number | null;
    duration?: string;
    aired?: string;
    studios?: string;
    synopsis?: { paragraphs?: string[]; paragraphList?: string[] };
    genreList?: OtakuGenre[];
    episodeList?: OtakuEpisodeLink[];
    recommendedAnimeList?: OtakuRecommendedItem[];
  }>(`/anime/${encodeURIComponent(animeId)}`, signal);

  return {
    title: toText(data.title),
    japanese: toText(data.japanese),
    poster: toText(data.poster),
    score: toText(data.score),
    producers: toText(data.producers),
    type: toText(data.type),
    status: toText(data.status),
    episodes: toText(data.episodes),
    duration: toText(data.duration),
    aired: toText(data.aired),
    studios: toText(data.studios),
    synopsis: data.synopsis?.paragraphs ?? data.synopsis?.paragraphList ?? [],
    genreList: data.genreList ?? [],
    episodeList: (data.episodeList ?? []).map((ep) => ({
      ...ep,
      title: formatEpisodeLabel(toText(ep.title), ep.episodeId),
    })),
    recommendedAnimeList: data.recommendedAnimeList ?? [],
  };
}

export async function fetchEpisodeDetail(
  episodeId: string,
  signal?: AbortSignal
): Promise<OtakuEpisodeDetail> {
  const data = await requestOtaku<{
    title?: string;
    animeId?: string;
    releaseTime?: string;
    defaultStreamingUrl?: string;
    hasPrevEpisode?: boolean;
    prevEpisode?: OtakuEpisodeLink | null;
    hasNextEpisode?: boolean;
    nextEpisode?: OtakuEpisodeLink | null;
    server?: {
      qualities?: OtakuServerQuality[];
      qualityList?: OtakuServerQuality[];
    };
    downloadUrl?: {
      qualities?: {
        title: string;
        size?: string;
        urls?: { title: string; url: string }[];
        urlList?: { title: string; url: string }[];
      }[];
    };
    info?: {
      episodeList?: OtakuEpisodeLink[];
    };
  }>(`/episode/${encodeURIComponent(episodeId)}`, signal);

  const rawQualities = data.server?.qualities ?? data.server?.qualityList ?? [];
  const qualities: OtakuServerQuality[] = rawQualities
    .filter((q) => (q.serverList?.length ?? 0) > 0)
    .map((q) => ({
      title: q.title.trim(),
      serverList: q.serverList ?? [],
    }));

  const downloads: OtakuDownloadQuality[] = (data.downloadUrl?.qualities ?? [])
    .map((q) => ({
      title: q.title,
      size: q.size,
      urls: q.urls ?? q.urlList ?? [],
    }))
    .filter((q) => q.urls.length > 0);

  return {
    title: toText(data.title),
    animeId: toText(data.animeId),
    releaseTime: toText(data.releaseTime),
    defaultStreamingUrl: toText(data.defaultStreamingUrl),
    prevEpisode:
      data.hasPrevEpisode && data.prevEpisode?.episodeId ? data.prevEpisode : null,
    nextEpisode:
      data.hasNextEpisode && data.nextEpisode?.episodeId ? data.nextEpisode : null,
    qualities,
    downloads,
    episodeList: (data.info?.episodeList ?? []).map((ep) => ({
      ...ep,
      title: formatEpisodeLabel(toText(ep.title), ep.episodeId),
    })),
  };
}

export async function fetchServerUrl(
  serverId: string,
  signal?: AbortSignal
): Promise<string> {
  const data = await requestOtaku<{ url?: string; details?: { url?: string } }>(
    `/server/${encodeURIComponent(serverId)}`,
    signal,
    false
  );
  return toText(data.url ?? data.details?.url);
}

const ANILIST_ENDPOINT = "https://graphql.anilist.co";
const SEASON_CACHE_TTL_MS = 10 * 60 * 1000;
const seasonCache = new Map<
  string,
  { expiresAt: number; value: SeasonPageResult }
>();

const SEASON_QUERY = `
  query ($season: MediaSeason, $year: Int, $page: Int, $sort: [MediaSort]) {
    Page(page: $page, perPage: 20) {
      pageInfo {
        currentPage
        lastPage
        hasNextPage
      }
      media(
        type: ANIME
        season: $season
        seasonYear: $year
        sort: $sort
        isAdult: false
      ) {
        id
        title {
          romaji
          english
        }
        coverImage {
          large
        }
        averageScore
        episodes
        format
      }
    }
  }
`;

export async function fetchSeasonAnimes(
  season: AnimeSeason,
  year: number,
  page = 1,
  sort: SeasonSort = "POPULARITY_DESC",
  signal?: AbortSignal
): Promise<SeasonPageResult> {
  const cacheKey = `${season}-${year}-${page}-${sort}`;
  const cached = seasonCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  let response: Response;
  try {
    response = await fetch(ANILIST_ENDPOINT, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: SEASON_QUERY,
        variables: { season, year, page, sort: [sort] },
      }),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      "Tidak dapat terhubung ke katalog musim AniList. Periksa koneksi internet Anda lalu coba lagi."
    );
  }

  if (!response.ok) {
    throw new Error(`Gagal memuat katalog musim (kode ${response.status}).`);
  }

  const json = (await response.json()) as {
    data?: {
      Page?: {
        pageInfo?: {
          currentPage?: number;
          lastPage?: number;
          hasNextPage?: boolean;
        };
        media?: {
          id: number;
          title?: { romaji?: string; english?: string };
          coverImage?: { large?: string };
          averageScore?: number | null;
          episodes?: number | null;
          format?: string | null;
        }[];
      };
    };
  };

  const pageData = json.data?.Page;
  const result: SeasonPageResult = {
    items: (pageData?.media ?? []).map((m) => ({
      id: m.id,
      title: m.title?.romaji || m.title?.english || "Tanpa Judul",
      englishTitle: m.title?.english || "",
      poster: m.coverImage?.large || "",
      score: m.averageScore ? (m.averageScore / 10).toFixed(1) : "",
      episodes: m.episodes ? String(m.episodes) : "",
      format: m.format ? m.format.replace(/_/g, " ") : "",
    })),
    currentPage: pageData?.pageInfo?.currentPage ?? page,
    lastPage: pageData?.pageInfo?.lastPage ?? page,
    hasNextPage: Boolean(pageData?.pageInfo?.hasNextPage),
  };

  seasonCache.set(cacheKey, {
    expiresAt: Date.now() + SEASON_CACHE_TTL_MS,
    value: result,
  });

  return result;
}
