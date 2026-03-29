/** 卡片标题：与 what-happen-nuxt platforms 配置对齐，供侧栏各分区共用 */

/** 与 what-happen-nuxt `app/config/platforms.ts` PLATFORMS[].title 一致 */
export const PLATFORM_TITLES: Record<string, string> = {
  weibo: "微博热搜",
  baidu: "百度热搜",
  kuaishou: "快手热搜",
  douyin: "抖音热搜",
  zhihu: "知乎热榜",
  toutiao: "今日头条",
  github: "GitHub趋势",
  _36kr: "36氪",
  ithome: "IT之家",
  solidot: "奇客Solidot",
  v2ex: "V2EX",
  coolapk: "酷安",
  juejin: "稀土掘金",
  sspai: "少数派",
  csdn: "CSDN",
  fishpi: "摸鱼派",
  _51cto: "51CTO",
  nowcoder: "牛客网",
  thepaper: "澎湃新闻",
  cankaoxiaoxi: "参考消息",
  zaobao: "联合早报",
  tieba: "百度贴吧",
  kaopu: "靠谱",
  hupu: "虎扑",
  b_hot_search: "哔哩哔哩热搜",
  b_hot_video: "哔哩哔哩视频",
  b_rank: "哔哩哔哩排行榜",
  douban: "豆瓣热影",
  kugou: "酷狗音乐飙升榜",
  qq_music: "QQ音乐流行榜",
  dcd_news: "懂车帝资讯",
  dcd_hot: "懂车帝热搜",
  autohome: "汽车之家资讯",
  autohome_hot: "汽车之家热搜",
  autohome_article: "汽车之家热文",
  autohome_video: "汽车之家视频",
  wallstreetcn_hot: "华尔街见闻热榜",
  wallstreetcn_live: "华尔街见闻直播",
  wallstreetcn_news: "华尔街见闻新闻",
  jqka: "同花顺要闻",
  cls_telegraph: "财联社",
  gelonghui: "格隆汇",
  hotstock: "雪球热股",
  stock_sha: "沪A 涨跌幅榜",
  stock_shb: "沪B 涨跌幅榜",
  stock_sza: "深A 涨跌幅榜",
  stock_szb: "深B 涨跌幅榜",
  stock_cyb: "创业板 涨跌幅榜",
  stock_zxb: "中小板 涨跌幅榜",
  stock_hk: "港股 涨跌幅榜",
  stock_us: "美股 涨跌幅榜",
  jin10: "金十数据",
  pcbeta_windows: "远景论坛",
  sputniknewscn: "俄罗斯卫星通讯社",
  xianzhi: "先知社区",
  seebug_paper: "Seebug Paper",
  anquanke: "安全客",
  nsfocus: "绿盟科技博客",
  _52pojie: "吾爱破解",
};

const paletteDefault = ["bg-slate-500", "bg-zinc-500", "bg-stone-500", "bg-neutral-500"];
const paletteHot = ["bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-yellow-500", "bg-lime-600", "bg-teal-600"];
const paletteTech = ["bg-blue-500", "bg-orange-500", "bg-green-500", "bg-teal-500", "bg-emerald-500"];
const paletteCyber = ["bg-sky-600", "bg-indigo-600", "bg-violet-600", "bg-fuchsia-600"];
const paletteSocial = ["bg-red-500", "bg-purple-500", "bg-indigo-500", "bg-pink-500"];
const paletteFinance = ["bg-amber-600", "bg-rose-500", "bg-yellow-600"];
const paletteCar = ["bg-violet-500", "bg-purple-600"];
const paletteEnt = ["bg-pink-500", "bg-rose-400", "bg-fuchsia-500"];

const PALETTE_BY_SECTION: Record<string, string[]> = {
  hot: paletteHot,
  tech: paletteTech,
  cyber: paletteCyber,
  social: paletteSocial,
  finance: paletteFinance,
  car: paletteCar,
  entertainment: paletteEnt,
};

export function getPlatformTitle(key: string): string {
  return PLATFORM_TITLES[key] ?? key;
}

export function dotClassForIndex(sectionId: string, index: number): string {
  const pal = PALETTE_BY_SECTION[sectionId] ?? paletteDefault;
  return pal[index % pal.length]!;
}
