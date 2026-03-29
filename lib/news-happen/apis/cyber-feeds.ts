import dayjs from "dayjs/esm";
import timezone from "dayjs/esm/plugin/timezone";
import utc from "dayjs/esm/plugin/utc";

import type { NewsItem } from "../types";
import { rss2json, type Rss2JsonOptions } from "../utils";

dayjs.extend(utc);
dayjs.extend(timezone);

const XIANZHI_RSS = process.env.XIANZHI_RSS || "https://xz.aliyun.com/feed";
const SEEBUG_PAPER_RSS = process.env.SEEBUG_PAPER_RSS || "https://paper.seebug.org/rss/";
const POJIE_RSS = process.env.POJIE_RSS || "https://www.52pojie.cn/forum.php?mod=rss";
const ANQUANKE_RSS = process.env.ANQUANKE_RSS || "https://api.anquanke.com/data/v1/rss";
const NSFOCUS_RSS =
  process.env.NSFOCUS_RSS || "https://blog.nsfocus.net/feed/";

function normalizeLink(link: unknown): string {
  if (typeof link === "string") return link;
  if (Array.isArray(link)) {
    const alt = link.find(
      (e) => e && typeof e === "object" && String((e as { rel?: string }).rel) === "alternate",
    );
    const pick = (alt ?? link[0]) as { href?: string } | undefined;
    if (pick?.href) return String(pick.href);
  }
  if (link && typeof link === "object" && "href" in link) {
    return String((link as { href: string }).href);
  }
  return "";
}

function normalizeTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object" && "$text" in title) {
    const t = (title as { $text?: string }).$text;
    if (typeof t === "string") return t;
  }
  return title != null ? String(title) : "";
}

async function newsFromRssUrl(
  url: string,
  label: string,
  rssOptions?: Rss2JsonOptions,
): Promise<NewsItem[]> {
  if (!url?.trim()) throw new Error(`${label}: RSS URL is not defined`);
  const rssJson = await rss2json(url, rssOptions);
  if (!rssJson?.items?.length) throw new Error(`${label}: empty or invalid RSS`);
  const out: NewsItem[] = [];
  rssJson.items.forEach((item) => {
    const urlNorm = normalizeLink(item.link);
    if (!urlNorm) return;
    const title = normalizeTitle(item.title);
    const created = item.created;
    const parsed = created ? dayjs(created) : null;
    const valid = parsed?.isValid() ?? false;
    out.push({
      title: title || "(无标题)",
      url: urlNorm,
      id: urlNorm,
      pubDate: valid ? parsed!.tz("Asia/Shanghai").format("YYYY-MM-DD HH:mm:ss") : undefined,
      extra: valid ? { date: parsed!.tz("Asia/Shanghai").valueOf() } : undefined,
    } as NewsItem);
  });
  if (!out.length) throw new Error(`${label}: no parseable RSS entries`);
  return out;
}

/** 先知社区（阿里云安全） */
export const xianzhi = async () => newsFromRssUrl(XIANZHI_RSS, "xianzhi");

/** Seebug Paper 安全技术精粹 */
export const seebugPaper = async () => newsFromRssUrl(SEEBUG_PAPER_RSS, "seebug_paper");

/** 安全客官方 RSS（条目仅 guid、无 link，已在 rss2json 中兼容） */
export const anquanke = async () => newsFromRssUrl(ANQUANKE_RSS, "anquanke");

/** 吾爱破解论坛 RSS（Discuz 多为 GBK，须按 GBK 解码） */
export const _52pojie = async () =>
  newsFromRssUrl(POJIE_RSS, "_52pojie", { textEncoding: "gbk" });

/** 绿盟科技技术博客 WordPress RSS，参见 https://blog.nsfocus.net/feed/ */
export const nsfocus = async () => newsFromRssUrl(NSFOCUS_RSS, "nsfocus");
