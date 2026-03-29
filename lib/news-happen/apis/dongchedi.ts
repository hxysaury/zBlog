import axios from "axios";
import {load} from "cheerio"
import {FETCH_BROWSER_HEADERS} from "../http-browser";
import {DongCheDiRes} from "../types/shared";
import type { NewsItem } from "../types";

const DONGCHEDI_API = process.env.DONGCHEDI_API || "https://www.dongchedi.com/news"

const dongchediAxiosOpts = {
    headers: { ...FETCH_BROWSER_HEADERS },
    timeout: 25_000,
} as const;

export const dongchediHot = async () => {
    if (!DONGCHEDI_API) {
        throw new Error("DongCheDi API is not set");
    }
    let response = await axios.get(DONGCHEDI_API, dongchediAxiosOpts);
    const $ = load(response?.data)
    let nextdata = $("#__NEXT_DATA__");
    const rawJson = $(nextdata).text()?.trim() ?? "";
    if (!rawJson) {
        throw new Error("懂车帝页面未找到 __NEXT_DATA__，可能被反爬或页面改版");
    }
    let parse: DongCheDiRes;
    try {
        parse = JSON.parse(rawJson);
    } catch {
        throw new Error("懂车帝页面 JSON 解析失败");
    }
    const list = parse.props?.pageProps?.hotSearchList;
    if (!Array.isArray(list)) {
        throw new Error("懂车帝热搜数据结构异常");
    }
    return list.map((item) => {
        return {
            id: item.gid,
            title: item.title,
            url: `https://www.dongchedi.com/search?keyword=${item.title}`,
            extra: {
                desc: item.description,
                num: item.score
            }
        } as NewsItem
    })
}
export const dongchediNews = async () => {
    if (!DONGCHEDI_API) {
        throw new Error("DongCheDi API is not set");
    }
    let response = await axios.get(DONGCHEDI_API, dongchediAxiosOpts);
    const $ = load(response?.data)
    let nextdata = $("#__NEXT_DATA__");
    const rawJson = $(nextdata).text()?.trim() ?? "";
    if (!rawJson) {
        throw new Error("懂车帝页面未找到 __NEXT_DATA__，可能被反爬或页面改版");
    }
    let parse: DongCheDiRes;
    try {
        parse = JSON.parse(rawJson);
    } catch {
        throw new Error("懂车帝页面 JSON 解析失败");
    }
    const newsList = parse.props?.pageProps?.staticData?.news;
    if (!Array.isArray(newsList)) {
        throw new Error("懂车帝资讯列表结构异常");
    }
    return newsList.map((item) => {
        return {
            id: item.unique_id,
            title: item.title,
            url: item.has_video ? `https://www.dongchedi.com/video/${item.unique_id_str}` : `https://www.dongchedi.com/article/${item.unique_id_str}`,
            extra: {
                date: item.publish_time * 1000
            }
        } as NewsItem
    })
}
