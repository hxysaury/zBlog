import { Buffer } from "node:buffer";
import * as cheerio from "cheerio";
import iconv from "iconv-lite";
import axios from "axios";
import dayjs from "dayjs/esm";
import utc from "dayjs/esm/plugin/utc";
import timezone from "dayjs/esm/plugin/timezone";
import { parseRelativeDate } from "../utils";
import { FETCH_BROWSER_HEADERS } from "../http-browser";
import type { NewsItem } from "../types";

dayjs.extend(utc);
dayjs.extend(timezone);

const ZAOBAO_API = (process.env.ZAOBAO_API || "https://www.zaobao.com").replace(/\/$/, "");

const axiosCommon = {
  headers: { ...FETCH_BROWSER_HEADERS },
  timeout: 25_000,
} as const;

async function axiosGetWithRetry<T>(url: string, config: object): Promise<{ data: T }> {
  let last: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await axios.get<T>(url, config);
    } catch (e) {
      last = e;
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw last;
}

/** 旧镜像站（gb2312 + 旧 DOM）；默认已改用官网 HTML */
async function fetchLegacyZaochenbao(): Promise<NewsItem[]> {
  const response: ArrayBuffer = (
    await axiosGetWithRetry<ArrayBuffer>(`${ZAOBAO_API}/realtime/`, {
      ...axiosCommon,
      responseType: "arraybuffer",
    })
  ).data;
  const utf8String = iconv.decode(Buffer.from(response), "gb2312");
  const $ = cheerio.load(utf8String);
  const $main = $("div.list-block>a.item");
  const news: NewsItem[] = [];
  $main.each((_, el) => {
    const a = $(el);
    const url = a.attr("href");
    const title = a.find(".eps")?.text();
    const date = a.find(".pdt10")?.text().replace(/-\s/g, " ");
    if (url && title && date) {
      const rel = parseRelativeDate(date, "Asia/Shanghai");
      const pub = rel instanceof Date ? rel.getTime() : dayjs.tz(date, "Asia/Shanghai").valueOf();
      news.push({
        url: ZAOBAO_API + url,
        title,
        id: url,
        pubDate: pub,
        extra: {
          date: dayjs.tz(date, "Asia/Shanghai").valueOf(),
        },
      });
    }
  });
  return news.sort((a, b) => Number(b.pubDate ?? 0) - Number(a.pubDate ?? 0));
}

/** 联合早报官网 realtime：story 链接文本为「HH:mm 标题」，日期可从 storyYYYYMMDD 解析 */
function fetchOfficialZaobao(): Promise<NewsItem[]> {
  return (async () => {
    const res = await axiosGetWithRetry<string>(`${ZAOBAO_API}/realtime`, {
      ...axiosCommon,
      responseType: "text",
    });
    const $ = cheerio.load(res.data);
    const news: NewsItem[] = [];
    $(`a[href^="/news/"][href*="/story"]`).each((_, el) => {
      const a = $(el);
      const path = a.attr("href");
      if (!path?.startsWith("/")) return;
      const fullUrl = new URL(path, `${ZAOBAO_API}/`).href;
      const raw = a.text().replace(/\s+/g, " ").trim();
      const storyM = path.match(/story(\d{4})(\d{2})(\d{2})-/);
      const lineM = raw.match(/^(\d{1,2}:\d{2})\s+(.+)$/);
      if (!storyM || !lineM) return;
      const [, y, mo, d] = storyM;
      const [, hm, title] = lineM;
      const pubDate = dayjs.tz(`${y}-${mo}-${d} ${hm}`, "YYYY-MM-DD HH:mm", "Asia/Shanghai").valueOf();
      news.push({
        id: path,
        title,
        url: fullUrl,
        pubDate,
        extra: { date: pubDate },
      });
    });
    return news.sort((a, b) => Number(b.pubDate ?? 0) - Number(a.pubDate ?? 0));
  })();
}

export const zaobao = async () => {
  const host = new URL(ZAOBAO_API).hostname.toLowerCase();
  if (host.includes("zaochenbao")) {
    return fetchLegacyZaochenbao();
  }
  return fetchOfficialZaobao();
};
