import type { Metadata } from "next";
import { Suspense } from "react";

import { TodayNewsClient } from "@/components/today-news/today-news-client";

export const metadata: Metadata = {
  title: "今日时事",
  description:
    "聚合多平台最新资讯，按时间线浏览热点动态。数据由站点服务端抓取并短期缓存，仅供阅读参考。",
  openGraph: {
    title: "今日时事 | zBlog",
    description: "多平台资讯时间线，与 what-happen 同源聚合逻辑。",
  },
};

export default function TodayNewsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">加载中…</div>}>
      <TodayNewsClient />
    </Suspense>
  );
}
