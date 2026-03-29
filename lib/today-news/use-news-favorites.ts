"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { NewsItem } from "./group-news";
import {
  FAVORITES_STORAGE_KEY,
  TODAY_NEWS_FAV_CHANGED_EVENT,
  type FavoriteEntry,
  type FavoriteItem,
  type FavoritePlatform,
  clearNewsFromEntries,
  clearPlatformsFromEntries,
  loadFavoritesFromStorage,
  removeNewsFromEntries,
  saveFavoritesToStorage,
  toggleNewsFavoriteInEntries,
  togglePlatformFavoriteInEntries,
} from "./news-favorites";

export function useNewsFavorites() {
  const [entries, setEntries] = useState<FavoriteEntry[]>([]);

  const sync = useCallback(() => {
    setEntries(loadFavoritesFromStorage());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 挂载时从 localStorage 补水，与 what-happen-nuxt 一致
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === FAVORITES_STORAGE_KEY || e.key === null) sync();
    };
    const onCustom = () => sync();
    window.addEventListener("storage", onStorage);
    window.addEventListener(TODAY_NEWS_FAV_CHANGED_EVENT, onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(TODAY_NEWS_FAV_CHANGED_EVENT, onCustom);
    };
  }, [sync]);

  const newsItems = useMemo(
    () =>
      entries
        .filter((e): e is FavoriteItem => e.type === "single")
        .sort((a, b) => b.addedAt - a.addedAt),
    [entries],
  );

  const platforms = useMemo(
    () =>
      entries
        .filter((e): e is FavoritePlatform => e.type === "platform")
        .sort((a, b) => b.addedAt - a.addedAt),
    [entries],
  );

  const persist = useCallback((next: FavoriteEntry[]) => {
    saveFavoritesToStorage(next);
    setEntries(next);
  }, []);

  const isNewsFavorited = useCallback(
    (item: NewsItem) => entries.some((f) => f.type === "single" && f.id === item.id && f.url === item.url),
    [entries],
  );

  const isPlatformFavorited = useCallback(
    (platform: string) => entries.some((f) => f.type === "platform" && f.platform === platform),
    [entries],
  );

  const toggleNewsFavorite = useCallback(
    (item: NewsItem, platform: string, platformTitle: string) => {
      persist(toggleNewsFavoriteInEntries(entries, item, platform, platformTitle));
    },
    [entries, persist],
  );

  const togglePlatformFavorite = useCallback(
    (platform: string, platformTitle: string) => {
      persist(togglePlatformFavoriteInEntries(entries, platform, platformTitle));
    },
    [entries, persist],
  );

  const removeNewsFavorite = useCallback(
    (item: NewsItem) => {
      persist(removeNewsFromEntries(entries, item));
    },
    [entries, persist],
  );

  const clearNewsFavorites = useCallback(() => {
    persist(clearNewsFromEntries(entries));
  }, [entries, persist]);

  const clearPlatformFavorites = useCallback(() => {
    persist(clearPlatformsFromEntries(entries));
  }, [entries, persist]);

  return {
    newsItems,
    platforms,
    newsCount: newsItems.length,
    platformsCount: platforms.length,
    isNewsFavorited,
    isPlatformFavorited,
    toggleNewsFavorite,
    togglePlatformFavorite,
    removeNewsFavorite,
    clearNewsFavorites,
    clearPlatformFavorites,
  };
}
