import type { NewsItem } from "../types";
import axios from "axios";
import { load } from "cheerio";
import { FETCH_BROWSER_HEADERS } from "../http-browser";
import { parseRelativeDate } from "../utils";

/** 快讯页 HTML（易被字节风控替换为验证页，仅作回退） */
const _36KR_PAGE = process.env._36KR_API || "https://36kr.com/newsflashes";
const _36KR_BASE = (process.env._36KR_BASE_API || "https://36kr.com").replace(/\/$/, "");
/** 与官网「快讯」列表一致：POST 拉最新；旧版 GET /api/newsflash 无有效 b_id 时会固定返回历史页数据 */
const _36KR_GATEWAY =
  process.env._36KR_GATEWAY_API || "https://gateway.36kr.com/api/mis/nav/newsflash/list";

const browserFetch = {
  headers: {
    ...FETCH_BROWSER_HEADERS,
    Referer: "https://36kr.com/newsflashes",
    Origin: "https://36kr.com",
    Accept: "application/json, text/html, */*",
  },
  timeout: 25_000,
} as const;

type GatewayFlash = {
  templateMaterial?: {
    itemId?: number;
    widgetTitle?: string;
    publishTime?: number;
  };
};

type GatewayBody = {
  code: number;
  data?: { itemList?: GatewayFlash[] };
};

function mapGatewayItems(list: GatewayFlash[]): NewsItem[] {
  const out: NewsItem[] = [];
  for (const row of list) {
    const m = row.templateMaterial;
    const id = m?.itemId;
    const title = m?.widgetTitle?.trim();
    if (id == null || !title) continue;
    const t = m?.publishTime;
    out.push({
      id: String(id),
      title,
      url: `${_36KR_BASE}/newsflashes/${id}`,
      extra: { date: typeof t === "number" && Number.isFinite(t) ? t : Date.now() },
    });
  }
  return out;
}

async function fetchFromGateway(): Promise<NewsItem[]> {
  const pageSize = Math.min(
    50,
    Math.max(5, Number.parseInt(process.env._36KR_PAGE_SIZE || "30", 10) || 30),
  );
  const { data } = await axios.post<GatewayBody>(
    _36KR_GATEWAY,
    {
      partner_id: "web",
      timestamp: Date.now(),
      param: {
        pageSize,
        pageEvent: 0,
        pageCallback: "",
        siteId: 1,
        type: 0,
        platformId: 2,
      },
    },
    {
      ...browserFetch,
      headers: {
        ...browserFetch.headers,
        "Content-Type": "application/json;charset=utf-8",
      },
    },
  );
  if (data.code !== 0 || !data.data?.itemList?.length) return [];
  return mapGatewayItems(data.data.itemList);
}

/** 与参考项目 what-happen-nuxt 一致的 HTML 解析（newsflashes 列表 DOM） */
async function fetchFromHtml(): Promise<NewsItem[]> {
  const response = (await axios.get(_36KR_PAGE, { ...browserFetch, responseType: "text" }))
    .data as string;
  const $ = load(response);
  const news: NewsItem[] = [];
  $(".newsflash-item").each((_, el) => {
    const $el = $(el);
    const $a = $el.find("a.item-title");
    const path = $a.attr("href");
    const title = $a.text().trim();
    const relativeDate = $el.find(".time").text().trim();
    if (!path || !title || !relativeDate) return;
    news.push({
      url: path.startsWith("http") ? path : `${_36KR_BASE}${path}`,
      title,
      id: path,
      extra: {
        date: parseRelativeDate(relativeDate, "Asia/Shanghai").valueOf(),
      },
    });
  });
  return news;
}

export const _36kr = async (): Promise<NewsItem[]> => {
  if (!_36KR_PAGE) throw new Error("36kr API is not set");

  try {
    const rows = await fetchFromGateway();
    if (rows.length > 0) return rows;
  } catch {
    /* HTML 回退 */
  }

  try {
    const htmlRows = await fetchFromHtml();
    if (htmlRows.length > 0) return htmlRows;
  } catch {
    /* 统一报错 */
  }

  throw new Error("36氪：未取到快讯（页面风控或接口变更，可稍后重试或配置代理）");
};
