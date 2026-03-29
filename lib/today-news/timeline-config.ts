/**
 * 与 what-happen-nuxt 首页「时间线」一致：仅含 TimelineNewsItem 平台。
 */
export type TimelinePlatform = {
  key: string;
  title: string;
  /** 原始分类（tech / social / finance / car） */
  category: string;
  /** 导航筛选用中文 */
  categoryLabel: string;
  /** 时间轴圆点颜色 */
  dotClass: string;
};

const dotByCategory: Record<string, string[]> = {
  tech: ["bg-blue-500", "bg-orange-500", "bg-green-500", "bg-teal-500", "bg-emerald-500"],
  social: ["bg-red-500", "bg-purple-500", "bg-indigo-500", "bg-pink-500"],
  finance: ["bg-amber-600", "bg-rose-500"],
  car: ["bg-violet-500"],
};

function labelForCategory(cat: string): string {
  switch (cat) {
    case "tech":
      return "科技";
    case "social":
      return "社会";
    case "finance":
      return "财经";
    case "car":
      return "汽车";
    default:
      return "其他";
  }
}

const raw: { key: string; title: string; category: string }[] = [
  { key: "_36kr", title: "36氪", category: "tech" },
  { key: "ithome", title: "IT之家", category: "tech" },
  { key: "thepaper", title: "澎湃新闻", category: "social" },
  { key: "solidot", title: "奇客Solidot", category: "tech" },
  { key: "v2ex", title: "V2EX", category: "tech" },
  { key: "coolapk", title: "酷安", category: "tech" },
  { key: "cankaoxiaoxi", title: "参考消息", category: "social" },
  { key: "zaobao", title: "联合早报", category: "social" },
  { key: "sputniknewscn", title: "俄罗斯卫星通讯社", category: "social" },
  { key: "tieba", title: "百度贴吧", category: "social" },
  { key: "kaopu", title: "靠谱", category: "social" },
  { key: "jin10", title: "金十数据", category: "tech" },
  { key: "pcbeta_windows", title: "远景论坛", category: "tech" },
  { key: "jqka", title: "同花顺要闻", category: "finance" },
  { key: "dcd_news", title: "懂车帝资讯", category: "car" },
  { key: "autohome", title: "汽车之家资讯", category: "car" },
  { key: "cls_telegraph", title: "财联社", category: "finance" },
  { key: "gelonghui", title: "格隆汇", category: "finance" },
  { key: "wallstreetcn_live", title: "华尔街见闻直播", category: "finance" },
  { key: "wallstreetcn_news", title: "华尔街见闻新闻", category: "finance" },
];

const counters: Record<string, number> = { tech: 0, social: 0, finance: 0, car: 0 };

export const TIMELINE_PLATFORMS: TimelinePlatform[] = raw.map((r) => {
  const palette = dotByCategory[r.category] ?? ["bg-muted-foreground"];
  const idx = counters[r.category] % palette.length;
  counters[r.category]++;
  return {
    key: r.key,
    title: r.title,
    category: r.category,
    categoryLabel: labelForCategory(r.category),
    dotClass: palette[idx]!,
  };
});

export const FILTER_CATEGORIES = ["all", "科技", "社会", "财经", "汽车"] as const;
export type FilterCategory = (typeof FILTER_CATEGORIES)[number];
