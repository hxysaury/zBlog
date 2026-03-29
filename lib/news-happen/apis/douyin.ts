import axios from "axios";
import {FETCH_BROWSER_HEADERS} from "../http-browser";
import {DouyinRes} from "../types/shared";
import type { NewsItem } from "../types";

const DOUYIN_API = process.env.DOUYIN_API || "https://www.douyin.com/aweme/v1/web/hot/search/list/?device_platform=webapp&aid=6383&channel=channel_pc_web&detail_list=1"
const DOYIN_LOGIN_API = process.env.DOYIN_LOGIN_API || "https://www.douyin.com/passport/general/login_guiding_strategy/?aid=6383"

const douyinBrowserHeaders = {
    ...FETCH_BROWSER_HEADERS,
    Referer: "https://www.douyin.com/",
} as const

export const douyin = async () => {
    if (!DOUYIN_API || !DOYIN_LOGIN_API) {
        throw new Error("Douyin API is not set")
    }
    const loginResponse = await axios.get(DOYIN_LOGIN_API, {headers: {...douyinBrowserHeaders}});
    const cookies = loginResponse.headers['set-cookie'] || [];

    const res: DouyinRes = (await axios.get(DOUYIN_API, {
        headers: {
            ...douyinBrowserHeaders,
            Cookie: cookies.join('; '),
        }
    })).data;

    const list = res?.data?.word_list;
    if (!Array.isArray(list)) {
        throw new Error("抖音热搜返回格式异常（word_list 缺失）");
    }

    return list.map((k) => {
        return {
            id: k.sentence_id,
            title: k.word,
            url: `https://www.douyin.com/hot/${k.sentence_id}`,
            extra: {
                rank: k.position,
                num: k.hot_value,
            }
        } as NewsItem
    })
}
