import { NextRequest, NextResponse } from "next/server";

import { apiManager } from "@/lib/news-happen/manager";
import { registerNewsApis } from "@/lib/news-happen/register-apis";
import { getCache, setCache } from "@/lib/news-happen/utils/cache";
import { platformRowKind } from "@/lib/today-news/platform-row-kind";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  registerNewsApis();
  const platform = req.nextUrl.searchParams.get("platform");
  if (!platform) {
    return NextResponse.json({ code: 400, msg: "缺少 platform 参数", data: null }, { status: 400 });
  }

  const rawOrder = req.nextUrl.searchParams.get("order");
  const parsedOrder = rawOrder === "asc" || rawOrder === "desc" ? rawOrder : null;

  try {
    const boardOrder =
      platformRowKind(platform) === "stock_board" ? parsedOrder ?? "desc" : null;
    const cacheKey = boardOrder ? `news:${platform}:${boardOrder}` : `news:${platform}`;
    const cached = getCache<unknown>(cacheKey, 120_000);
    if (cached) {
      return NextResponse.json({ code: 200, msg: "success", data: cached });
    }
    const apiFunction = apiManager.getApi(platform);
    const data = await apiFunction(boardOrder != null ? { order: boardOrder } : {});
    setCache(cacheKey, data);
    return NextResponse.json({ code: 200, msg: "success", data });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "获取数据失败";
    console.error(`[api/news] ${platform}:`, e);
    return NextResponse.json({ code: 500, msg: message, data: null }, { status: 500 });
  }
}
