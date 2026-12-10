import type { SavedBookmark, WatchHistoryItem } from "../types/anime";

const BOOKMARKS_KEY = "anistream_bookmarks_v1";
const HISTORY_KEY = "anistream_history_v1";
const MAX_HISTORY = 24;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-browsing storage errors.
  }
}

export function getBookmarks(): SavedBookmark[] {
  return readJson<SavedBookmark[]>(BOOKMARKS_KEY, []);
}

export function isBookmarked(animeId: string): boolean {
  return getBookmarks().some((item) => item.animeId === animeId);
}

export function toggleBookmark(item: Omit<SavedBookmark, "savedAt">): boolean {
  const current = getBookmarks();
  const exists = current.some((entry) => entry.animeId === item.animeId);
  if (exists) {
    writeJson(
      BOOKMARKS_KEY,
      current.filter((entry) => entry.animeId !== item.animeId)
    );
    return false;
  }
  writeJson(BOOKMARKS_KEY, [{ ...item, savedAt: Date.now() }, ...current]);
  return true;
}

export function removeBookmark(animeId: string): SavedBookmark[] {
  const next = getBookmarks().filter((entry) => entry.animeId !== animeId);
  writeJson(BOOKMARKS_KEY, next);
  return next;
}

export function getWatchHistory(): WatchHistoryItem[] {
  return readJson<WatchHistoryItem[]>(HISTORY_KEY, []);
}

export function recordWatchHistory(
  item: Omit<WatchHistoryItem, "watchedAt">
): WatchHistoryItem[] {
  const current = getWatchHistory().filter(
    (entry) => entry.episodeId !== item.episodeId && entry.animeId !== item.animeId
  );
  const next: WatchHistoryItem[] = [
    { ...item, watchedAt: Date.now() },
    ...current,
  ].slice(0, MAX_HISTORY);
  writeJson(HISTORY_KEY, next);
  return next;
}

export function clearWatchHistory(): void {
  writeJson(HISTORY_KEY, []);
}
