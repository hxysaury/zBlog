/**
 * 与 what-happen-nuxt `app/config/platforms.ts` 中各平台 `component` 字段对齐，
 * 用于「今日时事」卡片内每一行的左侧列与时间线样式分支。
 */
export type PlatformRowKind =
  | "timeline" // TimelineNewsItem：左侧仅相对时间 / 日期文案
  | "hot_search" // HotSearchItem：左侧彩色名次 + 可选热度
  | "article_read" // ArticleReadItem：左侧名次 + 标题下浏览/互动统计
  | "github" // GitHubNewsItem：左侧名次 + 标题旁星数 + 可选描述
  | "normal" // NormalNewsItem：简单名次
  | "stock_news" // StockNewsItem：名次 + 标题旁涨跌幅摘要
  | "stock_board" // StockLeaderboardItem：名次 + 标题 + 涨跌幅等（紧凑型）
  | "video_list"; // VideoListItem：名次 + 标题 + 可选子信息

const KIND_MAP: Record<string, PlatformRowKind> = {
  // 热搜榜
  weibo: "hot_search",
  baidu: "hot_search",
  kuaishou: "hot_search",
  douyin: "hot_search",
  zhihu: "hot_search",
  toutiao: "hot_search",
  b_hot_search: "hot_search",
  wallstreetcn_hot: "hot_search",
  dcd_hot: "hot_search",
  autohome_hot: "hot_search",
  autohome_article: "hot_search",
  autohome_video: "hot_search",

  // 时间线资讯
  _36kr: "timeline",
  ithome: "timeline",
  solidot: "timeline",
  v2ex: "timeline",
  coolapk: "timeline",
  thepaper: "timeline",
  cankaoxiaoxi: "timeline",
  zaobao: "timeline",
  sputniknewscn: "timeline",
  tieba: "timeline",
  kaopu: "timeline",
  jin10: "timeline",
  pcbeta_windows: "timeline",
  pcbeta_win11: "timeline",
  jqka: "timeline",
  dcd_news: "timeline",
  autohome: "timeline",
  cls_telegraph: "timeline",
  gelonghui: "timeline",
  wallstreetcn_live: "timeline",
  wallstreetcn_news: "timeline",

  // 阅读类（左侧名次，非时间）
  juejin: "article_read",
  sspai: "article_read",
  csdn: "article_read",
  fishpi: "article_read",

  github: "github",

  _51cto: "normal",
  nowcoder: "normal",
  hupu: "normal",

  hotstock: "stock_news",
  stock_sha: "stock_board",
  stock_shb: "stock_board",
  stock_sza: "stock_board",
  stock_szb: "stock_board",
  stock_cyb: "stock_board",
  stock_zxb: "stock_board",
  stock_hk: "stock_board",
  stock_us: "stock_board",

  // 娱乐：与 Nuxt 组件一致（名词次或彩色名次）
  douban: "hot_search",
  b_hot_video: "video_list",
  b_rank: "video_list",
  kugou: "normal",
  qq_music: "normal",
};

export function platformRowKind(platformKey: string): PlatformRowKind {
  return KIND_MAP[platformKey] ?? "timeline";
}
