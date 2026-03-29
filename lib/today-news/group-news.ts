import dayjs from "dayjs";

import type { FilterCategory } from "./timeline-config";
import type { TimelinePlatform } from "./timeline-config";

export type NewsItem = {
  id: string | number;
  title: string;
  url: string;
  extra?: {
    date?: string | number;
    dateStr?: string;
    info?: false | string;
    hover?: string;
    desc?: string;
    rank?: number;
    [key: string]: unknown;
  };
};

export type EnrichedNews = NewsItem & {
  platformKey: string;
  platformConfig: TimelinePlatform;
  parsedTime: Date;
};

function parseTime(item: NewsItem): Date {
  const raw = item.extra?.date;
  if (raw == null) return new Date(0);
  const d = dayjs(raw);
  return d.isValid() ? d.toDate() : new Date(0);
}

function getGroupBucket(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (minutes < 60) return dayjs(date).format("YYYY-MM-DD HH:mm");
  if (hours < 24) return dayjs(date).format("YYYY-MM-DD HH");
  if (days < 7) return `days-ago-${days}`;
  return `date-${dayjs(date).format("YYYY-MM-DD")}`;
}

function formatGroupDisplayFromKey(key: string): string {
  const now = new Date();
  if (key.startsWith("days-ago-")) {
    const n = parseInt(key.slice("days-ago-".length), 10);
    if (!Number.isNaN(n)) return `${n}天前`;
  }
  if (key.startsWith("date-")) {
    const d = dayjs(key.slice(5), "YYYY-MM-DD").toDate();
    return d.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
  }
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(key)) {
    const d = dayjs(key, "YYYY-MM-DD HH:mm").toDate();
    const diffMs = now.getTime() - d.getTime();
    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return d.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
  }
  if (/^\d{4}-\d{2}-\d{2} \d{2}$/.test(key)) {
    const d = dayjs(key, "YYYY-MM-DD HH").toDate();
    const diffMs = now.getTime() - d.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return d.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
  }
  return key;
}

export function integrateNews(
  platformsData: Record<string, { data: NewsItem[] }>,
  platformConfigs: TimelinePlatform[],
  activeCategory: FilterCategory,
): EnrichedNews[] {
  const all: EnrichedNews[] = [];
  for (const cfg of platformConfigs) {
    const rows = platformsData[cfg.key]?.data;
    if (!Array.isArray(rows)) continue;
    for (const item of rows) {
      all.push({
        ...item,
        platformKey: cfg.key,
        platformConfig: cfg,
        parsedTime: parseTime(item),
      });
    }
  }
  all.sort((a, b) => b.parsedTime.getTime() - a.parsedTime.getTime());
  if (activeCategory === "all") return all;
  return all.filter((x) => x.platformConfig.categoryLabel === activeCategory);
}

export type TimeGroup = {
  timeKey: string;
  displayTime: string;
  items: EnrichedNews[];
};

export function groupNewsByTime(integrated: EnrichedNews[]): TimeGroup[] {
  const groups: TimeGroup[] = [];
  for (const item of integrated) {
    const bucketKey = getGroupBucket(item.parsedTime);
    let existing = groups.find((g) => g.timeKey === bucketKey);
    if (!existing) {
      existing = {
        timeKey: bucketKey,
        displayTime: formatGroupDisplayFromKey(bucketKey),
        items: [],
      };
      groups.push(existing);
    }
    existing.items.push(item);
  }

  const mergedMap = new Map<string, TimeGroup>();
  const order: string[] = [];
  for (const g of groups) {
    const key = g.displayTime;
    const exist = mergedMap.get(key);
    if (!exist) {
      mergedMap.set(key, { ...g, items: [...g.items] });
      order.push(key);
    } else {
      exist.items.push(...g.items);
    }
  }
  return order.map((k) => mergedMap.get(k)!);
}
