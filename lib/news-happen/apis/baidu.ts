import type {NewsItem} from '../types'

const BAIDU_API = process.env.BAIDU_API || 'https://top.baidu.com/board?tab=realtime'

import axios from "axios";
import {FETCH_BROWSER_HEADERS} from "../http-browser";
import {sanitizeJsonString} from "../utils";
import type {BaiduRes} from "../types/shared";

type BaiduSsrPayload = BaiduRes & {
    data?: Pick<BaiduRes, "cards">
}

function parseSsrJson(raw: string): BaiduSsrPayload {
    try {
        return JSON.parse(raw) as BaiduSsrPayload
    } catch {
        return JSON.parse(sanitizeJsonString(raw)) as BaiduSsrPayload
    }
}

export const baidu = async () => {
    if (!BAIDU_API) {
        throw new Error("Baidu API is not set")
    }
    const rawData = await axios.get(BAIDU_API, {
        headers: {...FETCH_BROWSER_HEADERS},
        responseType: "text",
    })
    const body = typeof rawData.data === "string" ? rawData.data : String(rawData.data ?? "")
    const blocks = [...body.matchAll(/<!--s-data:([\s\S]*?)-->/g)].map((m) => m[1])
    const jsonStr = blocks[0]
    if (!jsonStr) {
        throw new Error("百度热搜页面结构已变更，未找到 s-data")
    }
    const data = parseSsrJson(jsonStr)
    const cards = data.data?.cards ?? data.cards ?? []
    const listCard = cards.find((c) => Array.isArray(c?.content) && c.content.length > 0)
    const card0 = listCard?.content
    if (!card0) {
        throw new Error("百度热搜数据为空")
    }
    return card0.filter(k => !k.isTop).map((k) => {
        return {
            id: k.rawUrl,
            title: k.word,
            url: k.rawUrl,
            extra: {
                hover: k.desc,
                rank: k.index,
                num: k.hotScore,
            },
        } as NewsItem
    })
}
