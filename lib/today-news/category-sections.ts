import type { FilterCategory } from "@/lib/today-news/timeline-config";

export type CategorySectionMeta = {
  /** 与 TIMELINE_PLATFORMS.categoryLabel 一致 */
  categoryLabel: Exclude<FilterCategory, "all">;
  /** 区块主标题（与 Nuxt 路由文案对齐） */
  title: string;
  subtitle: string;
};

export const CATEGORY_SECTIONS: CategorySectionMeta[] = [
  {
    categoryLabel: "科技",
    title: "科技资讯",
    subtitle: "科技行业最新资讯和趋势",
  },
  {
    categoryLabel: "社会",
    title: "社会新闻",
    subtitle: "社会热点和时事新闻",
  },
  {
    categoryLabel: "财经",
    title: "财经新闻",
    subtitle: "财经市场与政策动态",
  },
  {
    categoryLabel: "汽车",
    title: "汽车资讯",
    subtitle: "汽车行业与用车信息",
  },
];

export function sectionsForFilter(active: FilterCategory): CategorySectionMeta[] {
  if (active === "all") return CATEGORY_SECTIONS;
  return CATEGORY_SECTIONS.filter((s) => s.categoryLabel === active);
}
