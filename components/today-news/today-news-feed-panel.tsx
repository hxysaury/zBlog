"use client";

import { ChevronDown, ChevronRight, Expand, Minimize2, RefreshCw, Star, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FILTER_CATEGORIES,
  TIMELINE_PLATFORMS,
  type FilterCategory,
} from "@/lib/today-news/timeline-config";
import {
  groupNewsByTime,
  integrateNews,
  type EnrichedNews,
  type NewsItem,
  type TimeGroup,
} from "@/lib/today-news/group-news";
import { PlatformSourceIcon } from "@/components/today-news/platform-source-icon";
import { cn } from "@/lib/utils";

type PlatformState = { data: NewsItem[]; loading: boolean; error: string | null };

type TodayNewsFeedPanelProps = {
  platformsData: Record<string, PlatformState>;
  onRefreshTimeline: () => void;
  timelineLoading: boolean;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem, platformKey: string, platformTitle: string) => void;
};

export function TodayNewsFeedPanel({
  platformsData,
  onRefreshTimeline,
  timelineLoading,
  isNewsFavorited,
  onToggleNewsFavorite,
}: TodayNewsFeedPanelProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  const integrated = useMemo(
    () => integrateNews(platformsData, TIMELINE_PLATFORMS, activeCategory),
    [platformsData, activeCategory],
  );
  const grouped = useMemo(() => groupNewsByTime(integrated), [integrated]);

  const categoryStats = useMemo(() => {
    const base = integrateNews(platformsData, TIMELINE_PLATFORMS, "all");
    const stats: Record<string, number> = { all: base.length };
    for (const item of base) {
      const k = item.platformConfig.categoryLabel;
      stats[k] = (stats[k] || 0) + 1;
    }
    return stats;
  }, [platformsData]);

  const groupSig = grouped.map((g) => `${g.timeKey}:${g.items.length}`).join("|");

  useEffect(() => {
    const keys = grouped.slice(0, 10).map((g) => g.timeKey);
    setExpandedKeys(new Set(keys));
    // groupSig 已涵盖 grouped 内容变化，避免以 grouped 为依赖导致多余渲染
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, groupSig]);

  const toggleKey = (key: string) => {
    setExpandedKeys((prev) => {
      const n = new Set(prev);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });
  };

  const expandOrCollapseAll = () => {
    if (expandedKeys.size === grouped.length && grouped.length > 0) {
      setExpandedKeys(new Set());
    } else {
      setExpandedKeys(new Set(grouped.map((g) => g.timeKey)));
    }
  };

  const isAllExpanded = expandedKeys.size === grouped.length && grouped.length > 0;
  const hasTimelineData = TIMELINE_PLATFORMS.some((p) => (platformsData[p.key]?.data?.length ?? 0) > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p className="text-sm text-muted-foreground">
          按时间线聚合「新闻第一线」来源；筛选标签与侧栏分区独立，可快速过滤科技 / 社会 / 财经 / 汽车。
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden cursor-pointer sm:inline-flex"
            onClick={expandOrCollapseAll}
            disabled={grouped.length === 0}
          >
            {isAllExpanded ? (
              <Minimize2 className="mr-1.5 size-3.5" aria-hidden />
            ) : (
              <Expand className="mr-1.5 size-3.5" aria-hidden />
            )}
            {isAllExpanded ? "全部收起" : "全部展开"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="cursor-pointer sm:hidden"
            onClick={expandOrCollapseAll}
            disabled={grouped.length === 0}
            aria-label={isAllExpanded ? "全部收起" : "全部展开"}
          >
            {isAllExpanded ? <Minimize2 className="size-4" /> : <Expand className="size-4" />}
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="cursor-pointer gap-1.5"
            onClick={onRefreshTimeline}
            disabled={timelineLoading}
          >
            <RefreshCw
              className={cn("size-3.5", timelineLoading && "animate-spin motion-reduce:animate-none")}
              aria-hidden
            />
            刷新时间线
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTER_CATEGORIES.map((cat) => (
          <Button
            key={cat}
            type="button"
            variant={activeCategory === cat ? "default" : "ghost"}
            size="sm"
            className="h-8 shrink-0 cursor-pointer rounded-full px-3 text-xs transition-colors duration-200"
            onClick={() => setActiveCategory(cat)}
          >
            {cat === "all" ? "全部" : cat}
            {categoryStats[cat] != null && cat !== "all" ? (
              <Badge variant="secondary" className="ml-1.5 h-5 px-1 text-[10px] tabular-nums">
                {categoryStats[cat]}
              </Badge>
            ) : null}
            {cat === "all" && categoryStats.all != null ? (
              <Badge variant="secondary" className="ml-1.5 h-5 px-1 text-[10px] tabular-nums">
                {categoryStats.all}
              </Badge>
            ) : null}
          </Button>
        ))}
      </div>

      {timelineLoading && !hasTimelineData ? (
        <div className="space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-start gap-3 rounded-xl border border-border/50 bg-card/50 p-4"
            >
              <div className="h-4 w-14 rounded bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 max-w-md rounded bg-muted" />
                <div className="h-3 w-1/2 max-w-xs rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <TimeGroupCard
              key={group.timeKey}
              group={group}
              open={expandedKeys.has(group.timeKey)}
              onToggle={() => toggleKey(group.timeKey)}
              isNewsFavorited={isNewsFavorited}
              onToggleNewsFavorite={onToggleNewsFavorite}
            />
          ))}
          {grouped.length === 0 && !timelineLoading ? (
            <Card className="flex flex-col items-center gap-3 border-dashed p-10 text-center text-muted-foreground">
              <TrendingUp className="size-8 opacity-50" aria-hidden />
              <p className="text-sm">暂无时间线数据，请稍后刷新。</p>
              <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={onRefreshTimeline}>
                重试
              </Button>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  );
}

function TimeGroupCard({
  group,
  open,
  onToggle,
  isNewsFavorited,
  onToggleNewsFavorite,
}: {
  group: TimeGroup;
  open: boolean;
  onToggle: () => void;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem, platformKey: string, platformTitle: string) => void;
}) {
  const platformDots = [...new Map(group.items.map((i) => [i.platformConfig.key, i.platformConfig])).values()].slice(
    0,
    6,
  );

  return (
    <Card className="overflow-hidden border-border/60 bg-card/80 shadow-sm ring-1 ring-foreground/[0.04] transition-shadow duration-200 hover:shadow-md motion-reduce:transition-none">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors duration-200 hover:bg-muted/40"
      >
        <div className="flex size-8 shrink-0 items-center justify-center text-muted-foreground">
          {open ? <ChevronDown className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />}
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-foreground">
            {group.displayTime}
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <div className="flex -space-x-1">
              {platformDots.map((p) => (
                <span
                  key={p.key}
                  title={p.title}
                  className={cn("size-3.5 rounded-full border-2 border-background ring-1 ring-border/60", p.dotClass)}
                />
              ))}
            </div>
            <div className="ml-2 hidden h-px flex-1 bg-border/50 sm:block" />
          </div>
          <Badge variant="secondary" className="shrink-0 tabular-nums">
            {group.items.length} 条
          </Badge>
        </div>
      </button>
      {open ? (
        <ul className="space-y-0 border-t border-border/50 px-2 py-2 sm:px-3">
          {group.items.map((item, idx) => (
            <li key={`${item.platformKey}-${item.id}-${idx}`} className="relative">
              {idx < group.items.length - 1 ? (
                <div className="absolute bottom-0 left-[1.15rem] top-8 w-px bg-border/40" aria-hidden />
              ) : null}
              <NewsRow
                item={item}
                isNewsFavorited={isNewsFavorited}
                onToggleNewsFavorite={onToggleNewsFavorite}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

function NewsRow({
  item,
  isNewsFavorited,
  onToggleNewsFavorite,
}: {
  item: EnrichedNews;
  isNewsFavorited: (item: NewsItem) => boolean;
  onToggleNewsFavorite: (item: NewsItem, platformKey: string, platformTitle: string) => void;
}) {
  const row = item;
  const info = typeof row.extra?.info === "string" ? row.extra.info : undefined;
  const hover = typeof row.extra?.hover === "string" ? row.extra.hover : undefined;
  const desc = typeof row.extra?.desc === "string" ? row.extra.desc : undefined;
  const rank = typeof row.extra?.rank === "number" ? row.extra.rank : undefined;
  const subline = info ?? desc ?? hover;
  const favorited = isNewsFavorited(row);

  return (
    <div className="group flex gap-2 rounded-lg py-2 pl-1 pr-2 transition-colors duration-200 hover:bg-muted/45 sm:gap-3">
      <div className="flex w-6 shrink-0 justify-center pt-2">
        <span className={cn("size-2 rounded-full ring-2 ring-background", row.platformConfig.dotClass)} />
      </div>
      <button
        type="button"
        className="min-w-0 flex-1 cursor-pointer rounded-md px-1 text-left transition-colors duration-200"
        onClick={() => window.open(row.url, "_blank", "noopener,noreferrer")}
      >
        <div className="flex flex-wrap items-center gap-2">
          <PlatformSourceIcon platformKey={row.platformKey} label={row.platformConfig.title} className="!size-5" />
          <span className="text-xs font-medium text-muted-foreground">{row.platformConfig.title}</span>
          {rank != null ? (
            <Badge variant="outline" className="h-5 px-1.5 text-[10px] tabular-nums">
              #{rank}
            </Badge>
          ) : null}
        </div>
        <p className="mt-0.5 text-[15px] font-medium leading-snug text-foreground">{row.title}</p>
        {subline ? <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{subline}</p> : null}
      </button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="mt-1 size-8 shrink-0 cursor-pointer self-start opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
        title={favorited ? "取消收藏" : "收藏本条"}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggleNewsFavorite(row, row.platformKey, row.platformConfig.title);
        }}
      >
        <Star className={cn("size-4", favorited ? "fill-amber-400 text-amber-500" : "")} aria-hidden />
      </Button>
    </div>
  );
}
