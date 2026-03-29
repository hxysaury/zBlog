import type { NewsItem } from "@/lib/today-news/group-news";

function formatHeat(n: unknown): string | null {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return null;
  if (v >= 1e8) return `${(v / 1e8).toFixed(1)}亿`;
  if (v >= 1e4) return `${(v / 1e4).toFixed(1)}万`;
  return String(Math.round(v));
}

function relativeFromMs(itemTime: number): string {
  const now = Date.now();
  const diff = now - itemTime;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return new Date(itemTime).toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

/** 与 Nuxt TimelineNewsItem.getRelativeTime 一致：仅时间戳与 dateStr，无名次/热度兜底 */
export function getTimelineTimeLabel(item: NewsItem): string {
  const extra = item.extra;
  if (extra?.date != null) {
    const raw = extra.date;
    const itemTime = typeof raw === "number" ? raw : parseInt(String(raw), 10);
    if (!Number.isNaN(itemTime)) {
      return relativeFromMs(itemTime);
    }
  }
  if (extra?.dateStr != null && String(extra.dateStr).trim() !== "") {
    return String(extra.dateStr);
  }
  return "";
}

/**
 * 用于非 Timeline 卡片左侧的「结构化元信息」兜底（股价、纯热度数字等），
 * 不与时间、名次混用。
 */
export function getStructuredMetaLabel(item: NewsItem): string {
  const extra = item.extra;
  if (extra != null && extra.percent != null && String(extra.percent).trim() !== "") {
    const p = String(extra.percent).trim();
    return p.includes("%") ? p : `${p}%`;
  }
  if (extra != null && extra.current != null && String(extra.current).trim() !== "") {
    return String(extra.current);
  }
  const heat = formatHeat(extra?.num);
  if (heat != null) return heat;
  if (typeof extra?.info === "string" && extra.info.trim() !== "") {
    const s = extra.info.trim().replace(/^✰\s*/, "");
    return s.length > 14 ? `${s.slice(0, 13)}…` : s;
  }
  return "—";
}

/** 与 Nuxt ArticleReadItem formatNumber + 统计行一致 */
function formatCompactCount(n: unknown): string | null {
  const num = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (num >= 10000) return `${(num / 1000).toFixed(1)}k`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(Math.round(num));
}

export function formatArticleReadStatsLine(item: NewsItem): string | null {
  const parts: string[] = [];
  const v = formatCompactCount(item.extra?.view);
  if (v) parts.push(`${v} 浏览`);
  const like = formatCompactCount(item.extra?.like);
  if (like) parts.push(`${like} 互动`);
  const collect = formatCompactCount(item.extra?.collect);
  if (collect) parts.push(`${collect} 收藏`);
  if (parts.length === 0) return null;
  return parts.join(" · ");
}
