import { apiManager } from "./manager";
import * as apis from "./apis";

let didRegister = false;

/** 在首次调用 /api/news 前执行，注册全部平台抓取函数（与 what-happen-nuxt init-apis 对齐，省略仓库中不存在的模块） */
export function registerNewsApis(): void {
  if (didRegister) return;
  didRegister = true;

  apiManager.registerApi("zhihu", apis.zhihu);
  apiManager.registerApi("weibo", apis.weibo);
  apiManager.registerApi("baidu", apis.baidu);
  apiManager.registerApi("douyin", apis.douyin);
  apiManager.registerApi("kuaishou", apis.kuaishou);
  apiManager.registerApi("toutiao", apis.toutiao);

  apiManager.registerApi("github", apis.githubTrending);
  apiManager.registerApi("_36kr", apis._36kr);
  apiManager.registerApi("ithome", apis.ithome);
  apiManager.registerApi("solidot", apis.solidot);
  apiManager.registerApi("v2ex", apis.v2exShare);
  apiManager.registerApi("coolapk", apis.coolapk);
  apiManager.registerApi("juejin", apis.juejin);
  apiManager.registerApi("csdn", apis.csdn);
  apiManager.registerApi("sspai", apis.sspai);
  apiManager.registerApi("fishpi", apis.fishpi);
  apiManager.registerApi("_51cto", apis._51cto);
  apiManager.registerApi("nowcoder", apis.nowcoder);
  apiManager.registerApi("jin10", apis.jin10);

  apiManager.registerApi("thepaper", apis.thepaper);
  apiManager.registerApi("tieba", apis.tieba);
  apiManager.registerApi("kaopu", apis.kaopu);
  apiManager.registerApi("cankaoxiaoxi", apis.cankaoxiaoxi);
  apiManager.registerApi("zaobao", apis.zaobao);
  apiManager.registerApi("hupu", apis.hupu);

  apiManager.registerApi("b_hot_search", apis.bHotSearch);
  apiManager.registerApi("b_hot_video", apis.bHotVideo);
  apiManager.registerApi("b_rank", apis.bRanking);
  apiManager.registerApi("douban", apis.douban);
  apiManager.registerApi("kugou", apis.kugou);
  apiManager.registerApi("qq_music", apis.qqMusic);

  apiManager.registerApi("sputniknewscn", apis.sputniknewscn);
  apiManager.registerApi("pcbeta_windows", apis.pcbetaWin);
  apiManager.registerApi("pcbeta_win11", apis.pcbetaWin11);

  apiManager.registerApi("dcd_hot", apis.dongchediHot);
  apiManager.registerApi("dcd_news", apis.dongchediNews);
  apiManager.registerApi("autohome", apis.autohome);
  apiManager.registerApi("autohome_hot", apis.autohomeRankHot);
  apiManager.registerApi("autohome_article", apis.autohomeRankArticle);
  apiManager.registerApi("autohome_video", apis.autohomeRankVideo);

  apiManager.registerApi("wallstreetcn_hot", apis.wallStreetCnHot);
  apiManager.registerApi("wallstreetcn_live", apis.wallStreetCnLive);
  apiManager.registerApi("wallstreetcn_news", apis.wallStreetCnNews);
  apiManager.registerApi("jqka", apis.jqka);
  apiManager.registerApi("cls_telegraph", apis.telegraph);
  apiManager.registerApi("gelonghui", apis.gelonghui);
  apiManager.registerApi("hotstock", apis.hotstock);
  apiManager.registerApi("stock_sha", apis.stockSha);
  apiManager.registerApi("stock_shb", apis.stockShb);
  apiManager.registerApi("stock_sza", apis.stockSza);
  apiManager.registerApi("stock_szb", apis.stockSzb);
  apiManager.registerApi("stock_cyb", apis.stockCyb);
  apiManager.registerApi("stock_zxb", apis.stockZxb);
  apiManager.registerApi("stock_hk", apis.stockHk);
  apiManager.registerApi("stock_us", apis.stockUs);

  apiManager.registerApi("xianzhi", apis.xianzhi);
  apiManager.registerApi("seebug_paper", apis.seebugPaper);
  apiManager.registerApi("anquanke", apis.anquanke);
  apiManager.registerApi("nsfocus", apis.nsfocus);
  apiManager.registerApi("_52pojie", apis._52pojie);
}
