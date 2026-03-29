"use client";

import {
  Bookmark,
  EllipsisVertical,
  ExternalLink,
  Heart,
  RefreshCw,
  Shield,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { StockLeaderboardRow } from "@/components/today-news/stock-leaderboard-row";
import { TodayNewsFeedPanel } from "@/components/today-news/today-news-feed-panel";
import { PlatformSourceIcon } from "@/components/today-news/platform-source-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FAVORITES_NAV_IDS,
  TODAY_NAV_ITEMS,
  allDistinctPlatformKeys,
  isFavoritesNavId,
  isValidNavId,
  navItemById,
  nuxtPlatformCountLine,
  sidebarBadgeForNavItem,
} from "@/lib/today-news/nav-sections";
import type { FavoriteItem, FavoritePlatform } from "@/lib/today-news/news-favorites";
import { useNewsFavorites } from "@/lib/today-news/use-news-favorites";
import type { NewsItem } from "@/lib/today-news/group-news";
import { getPlatformTitle } from "@/lib/today-news/platform-meta";
import { platformRowKind } from "@/lib/today-news/platform-row-kind";
import { TIMELINE_PLATFORMS } from "@/lib/today-news/timeline-config";
import {
  formatArticleReadStatsLine,
  getStructuredMetaLabel,
  getTimelineTimeLabel,
} from "@/lib/today-news/time-label";
import { cn } from "@/lib/utils";

const MAX_CARD_ITEMS = 50;
const CARD_BODY_CLASS =
  "min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-1.5 py-1.5 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border";

type PlatformState = {
  data: NewsItem[];
  loading: boolean;
  error: string | null;
};

type CardConfig = {
  key: string;
  title: string;
};

async function fetchPlatformNews(platform: string, order?: "asc" | "desc"): Promise<NewsItem[]> {
  const q = new URLSearchParams({ platform });
  if (order) q.set("order", order);
  const res = await fetch(`/api/news?${q.toString()}`);
  const json = (await res.json()) as { code: number; msg?: string; data?: unknown };
  if (!res.ok || json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error(json.msg || "请求失败");
  }
  return json.data as NewsItem[];
}

function buildInitialPlatformState(): Record<string, PlatformState> {
  const keys = new Set<string>([...allDistinctPlatformKeys(), ...TIMELINE_PLATFORMS.map((p) => p.key)]);
  const initial: Record<string, PlatformState> = {};
  keys.forEach((k) => {
    initial[k] = { data: [], loading: false, error: null };
  });
  return initial;
}

export function TodayNewsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeNavId = isValidNavId(tabParam) ? tabParam : "feed";

  const [platformsData, setPlatformsData] = useState<Record<string, PlatformState>>(buildInitialPlatformState);
  const {
    newsItems: savedNewsItems,
    platforms: savedPlatforms,
    newsCount,
    platformsCount,
    isNewsFavorited,
    isPlatformFavorited,
    toggleNewsFavorite,
    togglePlatformFavorite,
    removeNewsFavorite,
    clearNewsFavorites,
    clearPlatformFavorites,
  } = useNewsFavorites();
  const runIdRef = useRef(0);
  const leaderboardOrdersRef = useRef<Record<string, "asc" | "desc">>({});
  const [leaderboardOrders, setLeaderboardOrders] = useState<Record<string, "asc" | "desc">>({});

  const favNewsTab = activeNavId === "fav-news";
  const favPlatTab = activeNavId === "fav-platforms";
  const catalogNav = useMemo(
    () => (!isFavoritesNavId(activeNavId) ? navItemById(activeNavId) ?? TODAY_NAV_ITEMS[0]! : null),
    [activeNavId],
  );

  const ActiveNavIcon = favNewsTab ? Heart : favPlatTab ? Bookmark : catalogNav!.icon;
  const headerTitle = favNewsTab ? "收藏的新闻" : favPlatTab ? "收藏的平台" : catalogNav!.label;
  const headerDescription = favNewsTab
    ? "您收藏的新闻内容"
    : favPlatTab
      ? "您收藏的平台内容"
      : catalogNav!.description;

  const favPlatformKeysLine = useMemo(() => savedPlatforms.map((p) => p.platform).join("\n"), [savedPlatforms]);

  const setNav = useCallback(
    (id: string) => {
      router.replace(`/today-news?tab=${encodeURIComponent(id)}`, { scroll: false });
    },
    [router],
  );

  const flushPending = useRef<Map<string, Partial<PlatformState>>>(new Map());
  const rafRef = useRef<number | null>(null);

  const scheduleFlush = useCallback((runId: number) => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const pending = flushPending.current;
      flushPending.current = new Map();
      setPlatformsData((prev) => {
        if (runIdRef.current !== runId) return prev;
        const next = { ...prev };
        pending.forEach((upd, key) => {
          const cur = next[key];
          if (!cur) return;
          next[key] = {
            data: upd.data !== undefined ? upd.data : cur.data,
            loading: upd.loading !== undefined ? upd.loading : cur.loading,
            error: upd.error !== undefined ? upd.error : cur.error,
          };
        });
        return next;
      });
    });
  }, []);

  const fetchKeys = useCallback(
    (keys: string[]) => {
      if (keys.length === 0) return;
      const runId = ++runIdRef.current;
      for (const key of keys) {
        setPlatformsData((prev) => {
          const cur = prev[key];
          if (!cur) return prev;
          return { ...prev, [key]: { ...cur, loading: true, error: null } };
        });
      }
      const orderForKey = (platformKey: string): "asc" | "desc" | undefined => {
        if (platformRowKind(platformKey) !== "stock_board") return undefined;
        return leaderboardOrdersRef.current[platformKey] ?? "desc";
      };
      const requests = keys.map((platformKey) =>
        fetchPlatformNews(platformKey, orderForKey(platformKey))
          .then((data) => {
            if (runIdRef.current !== runId) return;
            flushPending.current.set(platformKey, { data, loading: false, error: null });
            scheduleFlush(runId);
          })
          .catch((e: unknown) => {
            if (runIdRef.current !== runId) return;
            const msg = e instanceof Error ? e.message : "网络错误";
            flushPending.current.set(platformKey, { loading: false, error: msg });
            scheduleFlush(runId);
          }),
      );
      void Promise.allSettled(requests).then(() => {
        if (runIdRef.current === runId) scheduleFlush(runId);
      });
    },
    [scheduleFlush],
  );

  const keysForCurrentNav = useCallback((): string[] => {
    if (!catalogNav) return [];
    if (catalogNav.mode === "feed") return TIMELINE_PLATFORMS.map((p) => p.key);
    return catalogNav.platformKeys ?? [];
  }, [catalogNav]);

  const refreshCurrent = useCallback(() => {
    fetchKeys(keysForCurrentNav());
  }, [fetchKeys, keysForCurrentNav]);

  const refreshFavPlatforms = useCallback(() => {
    const keys = savedPlatforms.map((p) => p.platform);
    if (keys.length) fetchKeys(keys);
  }, [fetchKeys, savedPlatforms]);

  const refreshOne = useCallback(
    (platformKey: string) => {
      fetchKeys([platformKey]);
    },
    [fetchKeys],
  );

  const patchLeaderboardOrder = useCallback(
    (platformKey: string, order: "asc" | "desc") => {
      const next = { ...leaderboardOrdersRef.current, [platformKey]: order };
      leaderboardOrdersRef.current = next;
      setLeaderboardOrders(next);
      fetchKeys([platformKey]);
    },
    [fetchKeys],
  );

  useEffect(() => {
    if (isFavoritesNavId(activeNavId)) return;
    const keys = keysForCurrentNav();
    if (keys.length === 0) return;
    const t = setTimeout(() => fetchKeys(keys), 80);
    return () => clearTimeout(t);
  }, [activeNavId, fetchKeys, keysForCurrentNav]);

  useEffect(() => {
    if (!favPlatTab) return;
    const keys = favPlatformKeysLine ? favPlatformKeysLine.split("\n") : [];
    if (keys.length === 0) return;
    const t = setTimeout(() => fetchKeys(keys), 80);
    return () => clearTimeout(t);
  }, [favPlatTab, favPlatformKeysLine, fetchKeys]);

  const currentKeys = keysForCurrentNav();
  const platformCountSubtitle = useMemo(
    () => (catalogNav ? nuxtPlatformCountLine(catalogNav, currentKeys.length) : ""),
    [catalogNav, currentKeys.length],
  );
  const isLoadingCurrent = currentKeys.some((k) => platformsData[k]?.loading);
  const anyCurrentData = currentKeys.some((k) => (platformsData[k]?.data?.length ?? 0) > 0);
  const favPlatKeyList = favPlatformKeysLine ? favPlatformKeysLine.split("\n") : [];
  const isLoadingFavPlats = favPlatTab && favPlatKeyList.some((k) => platformsData[k]?.loading);

  return (
    <div className="motion-reduce:transform-none flex w-full min-w-0 min-h-[calc(100dvh-3.75rem)] flex-col bg-muted/20 lg:flex-row lg:gap-0">
      <aside className="hidden w-56 shrink-0 border-r border-border/60 bg-background/80 backdrop-blur-sm lg:block">
        <div className="sticky top-0 flex max-h-[calc(100dvh-3.75rem)] flex-col gap-1 overflow-y-auto p-3">
          <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground/80">今日时事</p>
          {TODAY_NAV_ITEMS.map((item) => {
            const active = item.id === activeNavId;
            const badge = sidebarBadgeForNavItem(item);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNav(item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors duration-200",
                  active ? "bg-muted font-medium text-foreground shadow-sm" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0 opacity-80" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {badge != null ? (
                  <Badge variant="secondary" className="h-5 shrink-0 px-1.5 text-[10px] tabular-nums">
                    {badge}
                  </Badge>
                ) : null}
              </button>
            );
          })}
          <p className="px-2 pt-3 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground/80">收藏</p>
          {[
            { id: FAVORITES_NAV_IDS[0], label: "收藏新闻", icon: Heart, count: newsCount },
            { id: FAVORITES_NAV_IDS[1], label: "收藏平台", icon: Bookmark, count: platformsCount },
          ].map((item) => {
            const active = item.id === activeNavId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNav(item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors duration-200",
                  active ? "bg-muted font-medium text-foreground shadow-sm" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0 opacity-80" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <Badge variant="secondary" className="h-5 shrink-0 px-1.5 text-[10px] tabular-nums">
                  {item.count}
                </Badge>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div className="p-3 sm:p-4 md:p-5">
        {/* 移动端：顶部分段 */}
        <div className="mb-6 flex gap-1 overflow-x-auto pb-2 lg:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TODAY_NAV_ITEMS.map((item) => {
            const active = item.id === activeNavId;
            const mBadge = sidebarBadgeForNavItem(item);
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                className="h-8 shrink-0 cursor-pointer rounded-full px-3 text-xs"
                onClick={() => setNav(item.id)}
              >
                {item.label}
                {mBadge != null ? (
                  <Badge variant="secondary" className="ml-1.5 h-5 px-1 text-[10px] tabular-nums">
                    {mBadge}
                  </Badge>
                ) : null}
              </Button>
            );
          })}
          {[
            { id: FAVORITES_NAV_IDS[0], label: "收藏新闻", count: newsCount },
            { id: FAVORITES_NAV_IDS[1], label: "收藏平台", count: platformsCount },
          ].map((item) => {
            const active = item.id === activeNavId;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                className="h-8 shrink-0 cursor-pointer rounded-full px-3 text-xs"
                onClick={() => setNav(item.id)}
              >
                {item.label}
                <Badge variant="secondary" className="ml-1.5 h-5 px-1 text-[10px] tabular-nums">
                  {item.count}
                </Badge>
              </Button>
            );
          })}
        </div>

        <header className="mb-6 border-b border-border/60 pb-6 sm:mb-8 sm:pb-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3 sm:ml-1 md:ml-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm ring-1 ring-foreground/10 transition-shadow duration-200 hover:shadow-md motion-reduce:transition-none">
                  <ActiveNavIcon className="size-5" aria-hidden />
                </div>
                <div>
                  <h1
                    className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                    style={{ fontFamily: "var(--today-display), var(--font-heading), serif" }}
                  >
                    {headerTitle}
                  </h1>
                  <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">{headerDescription}</p>
                </div>
              </div>
              {favNewsTab ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  在资讯卡片或时间线中点击星标即可收藏单条新闻；本页支持批量清空。数据仅保存在您的浏览器本地。
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!favNewsTab ? (
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  className="cursor-pointer gap-1.5"
                  onClick={favPlatTab ? refreshFavPlatforms : refreshCurrent}
                  disabled={favPlatTab ? isLoadingFavPlats || favPlatKeyList.length === 0 : isLoadingCurrent}
                >
                  <RefreshCw
                    className={cn(
                      "size-3.5",
                      (favPlatTab ? isLoadingFavPlats : isLoadingCurrent) && "animate-spin motion-reduce:animate-none",
                    )}
                    aria-hidden
                  />
                  刷新全部
                </Button>
              ) : null}
            </div>
          </div>
        </header>

        {favNewsTab ? (
          <FavoritesNewsSection
            newsItems={savedNewsItems}
            onRemove={removeNewsFavorite}
            onClearAll={clearNewsFavorites}
            onBrowse={() => setNav("feed")}
          />
        ) : favPlatTab ? (
          <FavoritesPlatformsSection
            platforms={savedPlatforms}
            platformsData={platformsData}
            isPlatformFavorited={isPlatformFavorited}
            togglePlatformFavorite={togglePlatformFavorite}
            isNewsFavorited={isNewsFavorited}
            onToggleNewsFavorite={toggleNewsFavorite}
            refreshOne={refreshOne}
            leaderboardOrders={leaderboardOrders}
            onLeaderboardOrderChange={patchLeaderboardOrder}
            onClearAll={clearPlatformFavorites}
            onBrowse={() => setNav("hot")}
          />
        ) : catalogNav!.mode === "feed" ? (
          <TodayNewsFeedPanel
            platformsData={platformsData}
            onRefreshTimeline={refreshCurrent}
            timelineLoading={isLoadingCurrent}
            isNewsFavorited={isNewsFavorited}
            onToggleNewsFavorite={toggleNewsFavorite}
          />
        ) : catalogNav!.mode === "hot" ? (
          <HotSection
            platformKeys={catalogNav!.platformKeys ?? []}
            countLine={platformCountSubtitle}
            platformsData={platformsData}
            isPlatformFav={isPlatformFavorited}
            togglePlatformFav={(k) => togglePlatformFavorite(k, getPlatformTitle(k))}
            isNewsFavorited={isNewsFavorited}
            onToggleNewsFavorite={toggleNewsFavorite}
            refreshOne={refreshOne}
            isLoading={isLoadingCurrent && !anyCurrentData}
            anyData={anyCurrentData}
            onRetry={refreshCurrent}
          />
        ) : (
          <CardsSectionByCategory
            platformKeys={catalogNav!.platformKeys ?? []}
            countLine={platformCountSubtitle}
            platformsData={platformsData}
            isPlatformFav={isPlatformFavorited}
            togglePlatformFav={(k) => togglePlatformFavorite(k, getPlatformTitle(k))}
            isNewsFavorited={isNewsFavorited}
            onToggleNewsFavorite={toggleNewsFavorite}
            refreshOne={refreshOne}
            leaderboardOrders={leaderboardOrders}
            onLeaderboardOrderChange={patchLeaderboardOrder}
            isLoading={isLoadingCurrent && !anyCurrentData}
            anyData={anyCurrentData}
            onRetry={refreshCurrent}
          />
        )}
        </div>
      </div>
    </div>
  );
}

function formatFavAddedAt(ts: number): string {
  return new Date(ts).toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" });
}

function FavoritesNewsSection({
  newsItems,
  onRemove,
  onClearAll,
  onBrowse,
}: {
  newsItems: FavoriteItem[];
  onRemove: (item: NewsItem) => void;
  onClearAll: () => void;
  onBrowse: () => void;
}) {
  const [clearOpen, setClearOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:ml-1 sm:flex-row sm:items-center sm:justify-between md:ml-5">
        <p className="text-sm text-muted-foreground">共收藏了 {newsItems.length} 条新闻</p>
        {newsItems.length > 0 ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="cursor-pointer gap-1.5 self-start sm:self-auto"
            onClick={() => setClearOpen(true)}
          >
            <Trash2 className="size-3.5" aria-hidden />
            清空全部
          </Button>
        ) : null}
      </div>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>确认清空所有新闻收藏</DialogTitle>
            <DialogDescription>此操作不可撤销，仅移除已收藏的新闻条目，不会取消已标星的平台。</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={() => setClearOpen(false)}>
              取消
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="cursor-pointer"
              onClick={() => {
                onClearAll();
                setClearOpen(false);
              }}
            >
              确认清空
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {newsItems.length > 0 ? (
        <ul className="space-y-2 sm:ml-0 md:ml-5">
          {newsItems.map((item, index) => (
            <li key={`${String(item.platform)}-${String(item.id)}-${item.url}`}>
              <Card
                size="sm"
                className="group flex cursor-pointer items-center gap-3 border-border/60 p-4 transition-colors duration-200 hover:bg-muted/45"
                onClick={() => openItemUrl(item.url)}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <PlatformSourceIcon platformKey={item.platform} label={item.platformTitle} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground" title={item.title}>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    来自 {item.platformTitle} · {formatFavAddedAt(item.addedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 cursor-pointer"
                    title="取消收藏"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onRemove(item);
                    }}
                  >
                    <Star className="size-4 fill-amber-400 text-amber-500" aria-hidden />
                  </Button>
                  <ExternalLink className="size-4 text-muted-foreground" aria-hidden />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <Card className="flex flex-col items-center gap-4 border-dashed bg-card/80 px-8 py-14 text-center text-muted-foreground shadow-sm sm:ml-0 md:ml-5">
          <Heart className="size-12 opacity-40" aria-hidden />
          <div className="space-y-1">
            <p className="text-base font-medium text-foreground">还没有收藏的新闻</p>
            <p className="max-w-sm text-sm">浏览「新闻第一线」或各分区卡片时，点击条目右侧星标即可收藏。</p>
          </div>
          <Button type="button" variant="default" size="sm" className="cursor-pointer" onClick={onBrowse}>
            去新闻第一线
          </Button>
        </Card>
      )}
    </div>
  );
}

function FavoritesPlatformsSection({
  platforms,
  platformsData,
  isPlatformFavorited,
  togglePlatformFavorite,
  isNewsFavorited,
  onToggleNewsFavorite,
  refreshOne,
  leaderboardOrders,
  onLeaderboardOrderChange,
  onClearAll,
  onBrowse,
}: {
  platforms: FavoritePlatform[];
  platformsData: Record<string, PlatformState>;
  isPlatformFavorited: (k: string) => boolean;
  togglePlatformFavorite: (k: string, t: string) => void;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem, platformKey: string, platformTitle: string) => void;
  refreshOne: (k: string) => void;
  leaderboardOrders: Record<string, "asc" | "desc">;
  onLeaderboardOrderChange: (platformKey: string, order: "asc" | "desc") => void;
  onClearAll: () => void;
  onBrowse: () => void;
}) {
  const [clearOpen, setClearOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:ml-1 sm:flex-row sm:items-center sm:justify-between md:ml-5">
        <p className="text-sm text-muted-foreground">共收藏了 {platforms.length} 个平台</p>
        {platforms.length > 0 ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="cursor-pointer gap-1.5 self-start sm:self-auto"
            onClick={() => setClearOpen(true)}
          >
            <Trash2 className="size-3.5" aria-hidden />
            清空全部平台
          </Button>
        ) : null}
      </div>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>确认清空所有平台收藏</DialogTitle>
            <DialogDescription>将取消全部已标星平台，不会删除单条新闻收藏。</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={() => setClearOpen(false)}>
              取消
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="cursor-pointer"
              onClick={() => {
                onClearAll();
                setClearOpen(false);
              }}
            >
              确认清空
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {platforms.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 sm:ml-0 md:ml-5">
          {platforms.map((p) => {
            const key = p.platform;
            const title = p.platformTitle || getPlatformTitle(key);
            const isBoard = platformRowKind(key) === "stock_board";
            const cardVariant = platformRowKind(key) === "hot_search" ? "hot" : "timeline";
            return (
              <PlatformNewsCard
                key={key}
                variant={cardVariant}
                config={{ key, title }}
                state={platformsData[key] ?? { data: [], loading: false, error: null }}
                isPlatformFav={isPlatformFavorited(key)}
                onToggleFav={() => togglePlatformFavorite(key, title)}
                isNewsFavorited={isNewsFavorited}
                onToggleNewsFavorite={(item) => onToggleNewsFavorite(item, key, title)}
                onRefresh={() => refreshOne(key)}
                showLeaderboardOrderToggle={isBoard}
                leaderboardOrder={isBoard ? leaderboardOrders[key] ?? "desc" : undefined}
                onLeaderboardOrderChange={isBoard ? (o) => onLeaderboardOrderChange(key, o) : undefined}
              />
            );
          })}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-4 border-dashed bg-card/80 px-8 py-14 text-center text-muted-foreground shadow-sm sm:ml-0 md:ml-5">
          <Bookmark className="size-12 text-primary/50" aria-hidden />
          <div className="space-y-1">
            <p className="text-base font-medium text-foreground">还没有收藏的平台</p>
            <p className="max-w-sm text-sm">在热搜榜或各分区中，点击卡片标题栏的星标即可收藏整个资讯源。</p>
          </div>
          <Button type="button" variant="default" size="sm" className="cursor-pointer" onClick={onBrowse}>
            去热搜榜看看
          </Button>
        </Card>
      )}
    </div>
  );
}

function HotSection({
  platformKeys,
  countLine,
  platformsData,
  isPlatformFav,
  togglePlatformFav,
  isNewsFavorited,
  onToggleNewsFavorite,
  refreshOne,
  isLoading,
  anyData,
  onRetry,
}: {
  platformKeys: string[];
  countLine: string;
  platformsData: Record<string, PlatformState>;
  isPlatformFav: (k: string) => boolean;
  togglePlatformFav: (k: string) => void;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem, platformKey: string, platformTitle: string) => void;
  refreshOne: (k: string) => void;
  isLoading: boolean;
  anyData: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground sm:ml-1 md:ml-5">{countLine}</p>
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {platformKeys.map((k) => (
            <Card key={k} size="sm" className="flex h-[400px] flex-col gap-0 overflow-hidden py-0 ring-1 ring-foreground/[0.06]">
              <div className="h-12 animate-pulse border-b bg-muted/25" />
              <CardContent className="flex min-h-0 flex-1 flex-col gap-1 py-2">
                {Array.from({ length: 8 }).map((_, j) => (
                  <div key={j} className="flex gap-2 px-2 py-1.5">
                    <div className="size-4 shrink-0 animate-pulse rounded bg-muted" />
                    <div className="h-3 flex-1 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {platformKeys.map((key) => {
              const title = getPlatformTitle(key);
              return (
                <PlatformNewsCard
                  key={key}
                  variant="hot"
                  config={{
                    key,
                    title,
                  }}
                  state={platformsData[key] ?? { data: [], loading: false, error: null }}
                  isPlatformFav={isPlatformFav(key)}
                  onToggleFav={() => togglePlatformFav(key)}
                  isNewsFavorited={isNewsFavorited}
                  onToggleNewsFavorite={(item) => onToggleNewsFavorite(item, key, title)}
                  onRefresh={() => refreshOne(key)}
                />
              );
            })}
          </div>
          {!anyData ? (
            <Card className="flex flex-col items-center gap-3 border-dashed p-10 text-center text-muted-foreground">
              <TrendingUp className="size-8 opacity-50" aria-hidden />
              <p className="text-sm">暂无热搜数据，请稍后重试。</p>
              <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={onRetry}>
                重试
              </Button>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}

function CardsSectionByCategory({
  platformKeys,
  countLine,
  platformsData,
  isPlatformFav,
  togglePlatformFav,
  isNewsFavorited,
  onToggleNewsFavorite,
  refreshOne,
  leaderboardOrders,
  onLeaderboardOrderChange,
  isLoading,
  anyData,
  onRetry,
}: {
  platformKeys: string[];
  countLine: string;
  platformsData: Record<string, PlatformState>;
  isPlatformFav: (k: string) => boolean;
  togglePlatformFav: (k: string) => void;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem, platformKey: string, platformTitle: string) => void;
  refreshOne: (k: string) => void;
  leaderboardOrders: Record<string, "asc" | "desc">;
  onLeaderboardOrderChange: (platformKey: string, order: "asc" | "desc") => void;
  isLoading: boolean;
  anyData: boolean;
  onRetry: () => void;
}) {
  if (platformKeys.length === 0) {
    return (
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground sm:ml-1 md:ml-5">{countLine}</p>
        <Card className="flex flex-col items-center gap-3 border-dashed bg-card/80 p-10 text-center text-muted-foreground shadow-sm">
          <Shield className="size-8 opacity-40" aria-hidden />
          <p className="max-w-sm text-sm text-foreground/80">网络安全分区数据源尚未接入，后续将单独对接情报与资讯源。</p>
          <p className="text-xs text-muted-foreground">您可在顶栏「首页」或点击左上角品牌标识返回博客主页。</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground sm:ml-1 md:ml-5">{countLine}</p>
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {platformKeys.slice(0, 8).map((k) => (
            <Card key={k} size="sm" className="flex h-[400px] flex-col gap-0 overflow-hidden py-0 ring-1 ring-foreground/[0.06]">
              <div className="h-12 animate-pulse border-b bg-muted/25" />
              <CardContent className="flex min-h-0 flex-1 flex-col gap-1 py-2">
                {Array.from({ length: 6 }).map((_, j) => (
                  <div key={j} className="flex gap-2 px-2 py-1.5">
                    <div className="h-3 w-14 shrink-0 animate-pulse rounded bg-muted" />
                    <div className="h-3 flex-1 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {platformKeys.map((key) => {
            const isBoard = platformRowKind(key) === "stock_board";
            const title = getPlatformTitle(key);
            return (
              <PlatformNewsCard
                key={key}
                variant="timeline"
                config={{
                  key,
                  title,
                }}
                state={platformsData[key] ?? { data: [], loading: false, error: null }}
                isPlatformFav={isPlatformFav(key)}
                onToggleFav={() => togglePlatformFav(key)}
                isNewsFavorited={isNewsFavorited}
                onToggleNewsFavorite={(item) => onToggleNewsFavorite(item, key, title)}
                onRefresh={() => refreshOne(key)}
                showLeaderboardOrderToggle={isBoard}
                leaderboardOrder={isBoard ? leaderboardOrders[key] ?? "desc" : undefined}
                onLeaderboardOrderChange={isBoard ? (o) => onLeaderboardOrderChange(key, o) : undefined}
              />
            );
          })}
        </div>
      )}
      {!isLoading && !anyData ? (
        <Card className="flex flex-col items-center gap-3 border-dashed p-10 text-center text-muted-foreground">
          <TrendingUp className="size-8 opacity-50" aria-hidden />
          <p className="text-sm">暂无数据，请稍后刷新或检查网络。</p>
          <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={onRetry}>
            重试
          </Button>
        </Card>
      ) : null}
    </div>
  );
}

function rankBadgeClass(index: number): string {
  if (index === 0) return "bg-red-500 text-white";
  if (index === 1) return "bg-orange-500 text-white";
  if (index === 2) return "bg-yellow-500 text-white";
  return "bg-transparent text-muted-foreground";
}

function heatText(item: NewsItem): string | null {
  const n = item.extra?.num;
  if (n == null) return null;
  const s = String(n).trim();
  return s === "" ? null : s;
}

function listIndexClass(idx: number): string {
  return idx < 3 ? "font-medium text-foreground" : "text-muted-foreground";
}

function stockSummaryColor(text: string): string {
  const t = text.trim();
  if (t.startsWith("-")) return "text-green-600 dark:text-green-400";
  if (t.startsWith("+") || /^\d/.test(t)) return "text-red-600 dark:text-red-400";
  return "text-muted-foreground";
}

function openItemUrl(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function HotSearchRow({ item, idx }: { item: NewsItem; idx: number }) {
  return (
    <button
      type="button"
      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
      title={item.title}
      onClick={() => openItemUrl(item.url)}
    >
      <span className="flex size-5 shrink-0 items-center justify-center">
        <span
          className={cn(
            "flex size-4 items-center justify-center rounded text-[10px] font-bold leading-none",
            rankBadgeClass(idx),
          )}
        >
          {idx + 1}
        </span>
      </span>
      <span className="min-w-0 flex-1 truncate text-xs leading-normal text-foreground">{item.title}</span>
      {heatText(item) ? (
        <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground/70">{heatText(item)}</span>
      ) : null}
    </button>
  );
}

function TimelineCardRow({ platformKey, item, idx }: { platformKey: string; item: NewsItem; idx: number }) {
  const kind = platformRowKind(platformKey);

  if (kind === "hot_search") {
    return <HotSearchRow item={item} idx={idx} />;
  }

  if (kind === "timeline") {
    const timeLabel = getTimelineTimeLabel(item);
    const hover = typeof item.extra?.hover === "string" ? item.extra.hover : undefined;
    return (
      <button
        type="button"
        className="flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
        title={item.title}
        onClick={() => openItemUrl(item.url)}
      >
        <span className="mt-0.5 w-16 shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
          {timeLabel || "\u00A0"}
        </span>
        <div className="min-w-0 flex-1">
          <span className="line-clamp-2 text-xs leading-normal text-foreground">{item.title}</span>
          {hover ? <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">{hover}</p> : null}
        </div>
      </button>
    );
  }

  if (kind === "article_read") {
    const sub = formatArticleReadStatsLine(item);
    return (
      <button
        type="button"
        className="flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
        title={item.title}
        onClick={() => openItemUrl(item.url)}
      >
        <span className="flex w-5 shrink-0 justify-center pt-0.5">
          <span className={cn("font-mono text-xs tabular-nums", listIndexClass(idx))}>{idx + 1}</span>
        </span>
        <div className="min-w-0 flex-1">
          <span className="line-clamp-2 text-xs leading-normal text-foreground">{item.title}</span>
          {sub ? <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">{sub}</p> : null}
        </div>
      </button>
    );
  }

  if (kind === "github") {
    const starRaw = typeof item.extra?.info === "string" ? item.extra.info.replace(/^✰\s*/, "").trim() : "";
    const hover = typeof item.extra?.hover === "string" ? item.extra.hover : undefined;
    return (
      <button
        type="button"
        className="flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
        title={item.title}
        onClick={() => openItemUrl(item.url)}
      >
        <span className="flex w-5 shrink-0 justify-center pt-0.5">
          <span className={cn("font-mono text-xs tabular-nums", listIndexClass(idx))}>{idx + 1}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="min-w-0 flex-1 truncate text-xs leading-normal text-foreground">{item.title}</span>
            {starRaw ? (
              <span className="flex shrink-0 items-center gap-0.5 text-[10px] tabular-nums text-muted-foreground">
                <Star className="size-2.5 fill-amber-400 text-amber-500" aria-hidden />
                {starRaw}
              </span>
            ) : null}
          </div>
          {hover ? <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">{hover}</p> : null}
        </div>
      </button>
    );
  }

  if (kind === "stock_news") {
    const info = typeof item.extra?.info === "string" ? item.extra.info : "";
    const up = !info.startsWith("-");
    return (
      <button
        type="button"
        className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
        title={item.title}
        onClick={() => openItemUrl(item.url)}
      >
        <span className={cn("flex w-5 shrink-0 justify-center font-mono text-xs tabular-nums", listIndexClass(idx))}>
          {idx + 1}
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="min-w-0 flex-1 truncate text-xs leading-normal text-foreground">{item.title}</span>
          {info ? (
            <span className={cn("flex shrink-0 items-center gap-0.5 text-[10px] font-medium", stockSummaryColor(info))}>
              {info}
              {up ? <TrendingUp className="size-2.5" aria-hidden /> : <TrendingDown className="size-2.5" aria-hidden />}
            </span>
          ) : null}
        </div>
      </button>
    );
  }

  if (kind === "stock_board") {
    return <StockLeaderboardRow item={item} idx={idx} onOpenUrl={openItemUrl} />;
  }

  if (kind === "normal" || kind === "video_list") {
    const vid = item.extra?.video as { info?: string } | undefined;
    const videoInfo = typeof vid?.info === "string" ? vid.info : undefined;
    return (
      <button
        type="button"
        className="flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
        title={item.title}
        onClick={() => openItemUrl(item.url)}
      >
        <span className={cn("flex w-5 shrink-0 justify-center pt-0.5 font-mono text-xs tabular-nums", listIndexClass(idx))}>
          {idx + 1}
        </span>
        <div className="min-w-0 flex-1">
          <span className="line-clamp-2 text-xs leading-normal text-foreground">{item.title}</span>
          {videoInfo ? <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">{videoInfo}</p> : null}
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      className="flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-200 hover:bg-muted/50 motion-reduce:transition-none"
      title={item.title}
      onClick={() => openItemUrl(item.url)}
    >
      <span className="mt-0.5 w-16 shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
        {getTimelineTimeLabel(item) || getStructuredMetaLabel(item)}
      </span>
      <span className="min-w-0 flex-1 truncate text-xs leading-normal text-foreground">{item.title}</span>
    </button>
  );
}

function PlatformNewsCard({
  config,
  state,
  isPlatformFav,
  onToggleFav,
  onRefresh,
  variant,
  showLeaderboardOrderToggle,
  leaderboardOrder,
  onLeaderboardOrderChange,
  isNewsFavorited,
  onToggleNewsFavorite,
}: {
  config: CardConfig;
  state: PlatformState;
  isPlatformFav: boolean;
  onToggleFav: () => void;
  onRefresh: () => void;
  variant: "timeline" | "hot";
  showLeaderboardOrderToggle?: boolean;
  leaderboardOrder?: "asc" | "desc";
  onLeaderboardOrderChange?: (order: "asc" | "desc") => void;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem) => void;
}) {
  const rows = state.data.slice(0, MAX_CARD_ITEMS);
  const localRefreshing = state.loading;
  const isStockBoard = platformRowKind(config.key) === "stock_board";
  const cardBodyPadding = cn(CARD_BODY_CLASS, isStockBoard && "pl-0 pr-0.5");

  return (
    <Card
      size="sm"
      className={cn(
        "flex h-[400px] select-none flex-col gap-0 overflow-hidden bg-card py-0",
        "ring-1 ring-foreground/[0.08] transition-shadow duration-200",
        "hover:shadow-md motion-reduce:transition-none",
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-muted/20 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <PlatformSourceIcon platformKey={config.key} label={config.title} className="shrink-0" />
          <h3 className="min-w-0 flex-1 text-sm font-semibold leading-snug tracking-tight text-foreground break-words [overflow-wrap:anywhere]">
            {config.title}
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 cursor-pointer text-muted-foreground hover:text-foreground"
            title={isPlatformFav ? "取消标星" : "标星收藏"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFav();
            }}
          >
            <Star className={cn("size-3.5", isPlatformFav ? "fill-amber-400 text-amber-500" : "")} aria-hidden />
          </Button>
          {showLeaderboardOrderToggle && onLeaderboardOrderChange ? (
            <div className="flex shrink-0 items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(
                  "size-7 cursor-pointer",
                  (leaderboardOrder ?? "desc") === "desc"
                    ? "text-red-600 dark:text-red-400"
                    : "text-muted-foreground hover:text-foreground",
                )}
                title="按涨幅排序"
                aria-pressed={(leaderboardOrder ?? "desc") === "desc"}
                onClick={(e) => {
                  e.stopPropagation();
                  onLeaderboardOrderChange("desc");
                }}
              >
                <TrendingUp className="size-3.5" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(
                  "size-7 cursor-pointer",
                  leaderboardOrder === "asc"
                    ? "text-green-600 dark:text-green-400"
                    : "text-muted-foreground hover:text-foreground",
                )}
                title="按跌幅排序"
                aria-pressed={leaderboardOrder === "asc"}
                onClick={(e) => {
                  e.stopPropagation();
                  onLeaderboardOrderChange("asc");
                }}
              >
                <TrendingDown className="size-3.5" aria-hidden />
              </Button>
            </div>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 cursor-pointer text-muted-foreground hover:text-foreground"
            title="刷新"
            disabled={localRefreshing}
            onClick={(e) => {
              e.stopPropagation();
              onRefresh();
            }}
          >
            <RefreshCw
              className={cn(
                "size-3.5 transition-transform duration-300",
                localRefreshing && "animate-spin motion-reduce:animate-none",
              )}
              aria-hidden
            />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 cursor-pointer text-muted-foreground hover:text-foreground"
                  title="更多"
                  aria-label="更多"
                />
              }
            >
              <EllipsisVertical className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem className="cursor-pointer" onClick={onRefresh}>
                刷新此源
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-0 p-0">
        {localRefreshing && rows.length === 0 ? (
          <div className={cn(cardBodyPadding, "space-y-1")}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 px-2 py-1.5">
                {variant === "hot" ? (
                  <div className="size-4 shrink-0 animate-pulse rounded bg-muted" />
                ) : (
                  <div className="h-3 w-14 shrink-0 animate-pulse rounded bg-muted" />
                )}
                <div className="h-3 flex-1 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : state.error && rows.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-3 py-6 text-center text-xs text-muted-foreground">
            <p>{state.error}</p>
            <Button type="button" variant="outline" size="sm" className="cursor-pointer text-xs" onClick={onRefresh}>
              重试
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">暂无数据</div>
        ) : variant === "hot" ? (
          <div className={CARD_BODY_CLASS}>
            <ul className="space-y-0.5">
              {rows.map((item, idx) => (
                <li key={`${item.id}-${idx}`} className="group flex items-stretch gap-0.5 pr-1">
                  <div className="min-w-0 flex-1">
                    <HotSearchRow item={item} idx={idx} />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-0.5 size-7 shrink-0 cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    title={isNewsFavorited(item) ? "取消收藏" : "收藏本条"}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleNewsFavorite(item);
                    }}
                  >
                    <Star
                      className={cn("size-3.5", isNewsFavorited(item) ? "fill-amber-400 text-amber-500" : "")}
                      aria-hidden
                    />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className={cardBodyPadding}>
            <ul className="space-y-0.5">
              {rows.map((item, idx) => (
                <li key={`${item.id}-${idx}`} className="group flex items-stretch gap-0.5 pr-1">
                  <div className="min-w-0 flex-1">
                    <TimelineCardRow platformKey={config.key} item={item} idx={idx} />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-0.5 size-7 shrink-0 cursor-pointer self-start opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    title={isNewsFavorited(item) ? "取消收藏" : "收藏本条"}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleNewsFavorite(item);
                    }}
                  >
                    <Star
                      className={cn("size-3.5", isNewsFavorited(item) ? "fill-amber-400 text-amber-500" : "")}
                      aria-hidden
                    />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
