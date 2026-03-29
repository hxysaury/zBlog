import type { LucideIcon } from "lucide-react";
import {
  Car,
  Cpu,
  DollarSign,
  Globe,
  LayoutGrid,
  Music,
  Shield,
  TrendingUp,
} from "lucide-react";

import platformsJson from "@/lib/news-happen/config/platforms.json";

export type TodayNavMode = "feed" | "hot" | "cards";

export type TodayNavItem = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  mode: TodayNavMode;
  /** 拉取与展示的平台 key；feed 模式在面板内单独使用 TIMELINE */
  platformKeys: string[] | null;
};

const jsonRows = platformsJson as { category: string; name: string; platform: string[] }[];

function platformsByCategory(cat: string): string[] {
  const row = jsonRows.find((r) => r.category === cat);
  return row ? [...row.platform] : [];
}

/** 与 Nuxt PLATFORMS category hot 一致 */
export const HOT_PLATFORM_KEYS = ["weibo", "baidu", "kuaishou", "douyin", "zhihu", "toutiao"] as const;

/** 与 what-happen-nuxt 侧栏徽标逻辑一致：新闻第一线不展示数量，其余为该平台类目的源数量 */
export function sidebarBadgeForNavItem(item: TodayNavItem): string | null {
  if (item.mode === "feed") return null;
  const n = item.platformKeys?.length ?? 0;
  return String(n);
}

export const TODAY_NAV_ITEMS: TodayNavItem[] = [
  {
    id: "feed",
    label: "新闻第一线",
    description: "多平台新闻资讯聚合展示",
    icon: LayoutGrid,
    mode: "feed",
    platformKeys: null,
  },
  {
    id: "hot",
    label: "热搜榜",
    description: "各大平台热搜内容聚合",
    icon: TrendingUp,
    mode: "hot",
    platformKeys: [...HOT_PLATFORM_KEYS],
  },
  {
    id: "tech",
    label: "科技资讯",
    description: "科技行业最新资讯和趋势",
    icon: Cpu,
    mode: "cards",
    platformKeys: platformsByCategory("tech"),
  },
  {
    id: "cyber",
    label: "网络安全",
    description: "先知、Seebug、安全客、绿盟博客、吾爱破解 等 RSS 聚合",
    icon: Shield,
    mode: "cards",
    platformKeys: platformsByCategory("cyber"),
  },
  {
    id: "finance",
    label: "财经新闻",
    description: "金融市场和经济动态",
    icon: DollarSign,
    mode: "cards",
    platformKeys: platformsByCategory("finance"),
  },
  {
    id: "social",
    label: "社会新闻",
    description: "社会热点和时事新闻",
    icon: Globe,
    mode: "cards",
    platformKeys: platformsByCategory("social"),
  },
  {
    id: "entertainment",
    label: "娱乐资讯",
    description: "影视、音乐、游戏等娱乐内容",
    icon: Music,
    mode: "cards",
    platformKeys: platformsByCategory("entertainment"),
  },
  {
    id: "car",
    label: "汽车资讯",
    description: "汽车行业新闻和资讯",
    icon: Car,
    mode: "cards",
    platformKeys: platformsByCategory("car"),
  },
];

export function navItemById(id: string | null | undefined): TodayNavItem | undefined {
  if (!id) return undefined;
  return TODAY_NAV_ITEMS.find((x) => x.id === id);
}

/** 与 what-happen-nuxt 侧栏「收藏新闻 / 收藏平台」对应，使用 URL tab= */
export const FAVORITES_NAV_IDS = ["fav-news", "fav-platforms"] as const;
export type FavoritesNavId = (typeof FAVORITES_NAV_IDS)[number];

export function isFavoritesNavId(id: string | null | undefined): id is FavoritesNavId {
  return !!id && (FAVORITES_NAV_IDS as readonly string[]).includes(id);
}

export function isValidNavId(id: string | null | undefined): id is string {
  return !!id && (isFavoritesNavId(id) || TODAY_NAV_ITEMS.some((x) => x.id === id));
}

/** 用于初始化全局平台状态：feed 时间线 + 各分区所有 key（不含空壳分区） */
export function allDistinctPlatformKeys(): string[] {
  const s = new Set<string>();
  for (const item of TODAY_NAV_ITEMS) {
    item.platformKeys?.forEach((k) => s.add(k));
  }
  return [...s];
}

/** 与各分区列表上方的平台数量说明一致 */
export function nuxtPlatformCountLine(item: TodayNavItem, count: number): string {
  if (item.id === "hot") return `共 ${count} 个平台`;
  if (item.id === "tech") return `共 ${count} 个科技平台`;
  if (item.id === "finance") return `共 ${count} 个财经平台`;
  if (item.id === "social") return `共 ${count} 个社会新闻平台`;
  if (item.id === "entertainment") return `共 ${count} 个娱乐平台`;
  if (item.id === "car") return `共 ${count} 个汽车资讯平台`;
  if (item.id === "cyber") return `共 ${count} 个安全资讯源`;
  return `共 ${count} 个资讯源`;
}
