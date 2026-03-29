import { getPlatformTitle } from "@/lib/today-news/platform-meta";

import type { NewsItem } from "./group-news";

export type FavoriteItem = NewsItem & {
  platform: string;
  platformTitle: string;
  addedAt: number;
  type: "single";
};

export type FavoritePlatform = {
  platform: string;
  platformTitle: string;
  addedAt: number;
  type: "platform";
};

export type FavoriteEntry = FavoriteItem | FavoritePlatform;

/** 与 what-happen-nuxt `useFavorites` 一致，便于数据互通 */
export const FAVORITES_STORAGE_KEY = "news-favorites";

/** 本站早期仅用此键存平台标星；启动时合并进 FAVORITES_STORAGE_KEY 后删除 */
const LEGACY_PLATFORM_FAV_KEY = "today-news-platform-favs";

export const TODAY_NEWS_FAV_CHANGED_EVENT = "today-news-favorites-changed";

function newsIdentity(item: NewsItem): string {
  return `${String(item.id)}\u0000${item.url}`;
}

function broadcastFavoritesChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(TODAY_NEWS_FAV_CHANGED_EVENT));
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function normalizeEntries(raw: unknown): FavoriteEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: FavoriteEntry[] = [];
  for (const x of raw) {
    if (!isRecord(x) || (x.type !== "single" && x.type !== "platform")) continue;
    if (x.type === "platform") {
      const platform = typeof x.platform === "string" ? x.platform : "";
      const platformTitle = typeof x.platformTitle === "string" ? x.platformTitle : getPlatformTitle(platform);
      const addedAt = typeof x.addedAt === "number" && Number.isFinite(x.addedAt) ? x.addedAt : Date.now();
      if (!platform) continue;
      out.push({ type: "platform", platform, platformTitle, addedAt });
      continue;
    }
    const title = typeof x.title === "string" ? x.title : "";
    const url = typeof x.url === "string" ? x.url : "";
    if (!title || !url) continue;
    if (x.id === undefined || x.id === null) continue;
    const id = typeof x.id === "string" || typeof x.id === "number" ? x.id : String(x.id);
    const platform = typeof x.platform === "string" ? x.platform : "";
    const platformTitleM =
      typeof x.platformTitle === "string" ? x.platformTitle : getPlatformTitle(platform);
    const addedAt = typeof x.addedAt === "number" && Number.isFinite(x.addedAt) ? x.addedAt : Date.now();
    if (!platform) continue;
    let extra: NewsItem["extra"] | undefined;
    if (x.extra === undefined || x.extra === null) {
      extra = undefined;
    } else if (isRecord(x.extra)) {
      extra = { ...x.extra } as NewsItem["extra"];
    } else {
      extra = undefined;
    }
    out.push({
      type: "single",
      id,
      title,
      url,
      extra,
      platform,
      platformTitle: platformTitleM,
      addedAt,
    });
  }
  return dedupeEntries(out);
}

export function dedupeEntries(entries: FavoriteEntry[]): FavoriteEntry[] {
  const seenNews = new Set<string>();
  const seenPlat = new Set<string>();
  const out: FavoriteEntry[] = [];
  for (const e of entries) {
    if (e.type === "single") {
      const k = newsIdentity(e);
      if (seenNews.has(k)) continue;
      seenNews.add(k);
      out.push(e);
    } else {
      if (seenPlat.has(e.platform)) continue;
      seenPlat.add(e.platform);
      out.push(e);
    }
  }
  return out;
}

function readParsedBucket(): FavoriteEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    return normalizeEntries(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

function mergeLegacyPlatformFavs(entries: FavoriteEntry[]): FavoriteEntry[] {
  if (typeof window === "undefined") return entries;
  try {
    const legacyRaw = localStorage.getItem(LEGACY_PLATFORM_FAV_KEY);
    if (!legacyRaw) return entries;
    const parsed = JSON.parse(legacyRaw) as unknown;
    localStorage.removeItem(LEGACY_PLATFORM_FAV_KEY);
    if (!Array.isArray(parsed)) return entries;
    const existing = new Set(entries.filter((e) => e.type === "platform").map((e) => e.platform));
    const next = [...entries];
    for (const x of parsed) {
      if (typeof x !== "string" || !x) continue;
      if (existing.has(x)) continue;
      next.unshift({
        type: "platform",
        platform: x,
        platformTitle: getPlatformTitle(x),
        addedAt: Date.now(),
      });
      existing.add(x);
    }
    return dedupeEntries(next);
  } catch {
    return entries;
  }
}

/**
 * 从 localStorage 读取收藏；首次会合并旧的平台标星键并写回。
 */
export function loadFavoritesFromStorage(): FavoriteEntry[] {
  const entries = readParsedBucket();
  const merged = mergeLegacyPlatformFavs(entries);
  if (merged.length !== entries.length || JSON.stringify(merged) !== JSON.stringify(entries)) {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(merged));
      broadcastFavoritesChanged();
    } catch {
      /* noop */
    }
    return merged;
  }
  return entries;
}

export function saveFavoritesToStorage(entries: FavoriteEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(dedupeEntries(entries)));
    broadcastFavoritesChanged();
  } catch {
    /* noop */
  }
}

function isNewsFavoritedIn(entries: FavoriteEntry[], item: NewsItem): boolean {
  return entries.some((f) => f.type === "single" && f.id === item.id && f.url === item.url);
}

function isPlatformFavoritedIn(entries: FavoriteEntry[], platform: string): boolean {
  return entries.some((f) => f.type === "platform" && f.platform === platform);
}

export function toggleNewsFavoriteInEntries(
  entries: FavoriteEntry[],
  item: NewsItem,
  platform: string,
  platformTitle: string,
): FavoriteEntry[] {
  if (isNewsFavoritedIn(entries, item)) {
    return entries.filter((f) => !(f.type === "single" && f.id === item.id && f.url === item.url));
  }
  const fav: FavoriteItem = {
    ...item,
    platform,
    platformTitle,
    addedAt: Date.now(),
    type: "single",
  };
  return dedupeEntries([fav, ...entries]);
}

export function togglePlatformFavoriteInEntries(
  entries: FavoriteEntry[],
  platform: string,
  platformTitle: string,
): FavoriteEntry[] {
  if (isPlatformFavoritedIn(entries, platform)) {
    return entries.filter((f) => !(f.type === "platform" && f.platform === platform));
  }
  const fav: FavoritePlatform = {
    type: "platform",
    platform,
    platformTitle,
    addedAt: Date.now(),
  };
  return dedupeEntries([fav, ...entries]);
}

export function removeNewsFromEntries(entries: FavoriteEntry[], item: NewsItem): FavoriteEntry[] {
  return entries.filter((f) => !(f.type === "single" && f.id === item.id && f.url === item.url));
}

export function clearNewsFromEntries(entries: FavoriteEntry[]): FavoriteEntry[] {
  return entries.filter((f) => f.type !== "single");
}

export function clearPlatformsFromEntries(entries: FavoriteEntry[]): FavoriteEntry[] {
  return entries.filter((f) => f.type !== "platform");
}
