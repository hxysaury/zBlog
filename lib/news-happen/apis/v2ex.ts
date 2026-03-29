import axios from "axios";
import dayjs from "dayjs/esm";
import utc from "dayjs/esm/plugin/utc";
import timezone from "dayjs/esm/plugin/timezone";
import { FETCH_BROWSER_HEADERS } from "../http-browser";
import type { NewsItem } from "../types";
import { V2exRes } from "../types/shared";

dayjs.extend(utc);
dayjs.extend(timezone);

/** 与 what-happen-nuxt 一致；可通过 V2EX_API 指向可访问的镜像或代理根路径（须以 /feed 为前缀的同级 JSON） */
const V2EX_FEEDS = ["create", "ideas", "programmer", "share"] as const;
const V2EX_API = (process.env.V2EX_API || "https://www.v2ex.com/feed").replace(/\/$/, "");

const v2exRequest = {
  headers: {
    ...FETCH_BROWSER_HEADERS,
    Accept: "application/json, text/plain, */*",
  },
  timeout: 25_000,
} as const;

function axiosErrorSummary(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return err.code ?? err.message;
  }
  if (err instanceof Error) return err.message;
  return String(err);
}

export const v2exShare = async () => {
  const settled = await Promise.allSettled(
    V2EX_FEEDS.map((k) => axios.get<V2exRes>(`${V2EX_API}/${k}.json`, v2exRequest)),
  );

  const rows: NewsItem[] = [];
  const failures: string[] = [];

  for (let i = 0; i < settled.length; i++) {
    const r = settled[i]!;
    const key = V2EX_FEEDS[i]!;
    if (r.status === "fulfilled") {
      for (const k of r.value.data.items ?? []) {
        const raw = k.date_modified ?? k.date_published;
        const ms = raw ? dayjs.tz(raw, "Asia/Shanghai").valueOf() : Date.now();
        rows.push({
          id: k.id,
          title: k.title,
          extra: { date: ms },
          url: k.url,
        });
      }
    } else {
      failures.push(`${key}: ${axiosErrorSummary(r.reason)}`);
    }
  }

  rows.sort((m, n) => Number(n.extra?.date) - Number(m.extra?.date));

  if (rows.length === 0) {
    throw new Error(
      failures.length > 0
        ? `V2EX 全部节点不可用（多为网络超时或被拦）：${failures.join("; ")}`
        : "V2EX 无条目",
    );
  }

  return rows;
};
