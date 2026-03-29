import axios, {AxiosResponse} from "axios";
import {tranformToUTC} from "../utils";
import type { NewsItem } from "../types";
import {ReferenceMessageRes} from "../types/shared";

const CANKAOXIAOXI_API = process.env.CANKAOXIAOXI_API || "https://china.cankaoxiaoxi.com/json/channel/"
export const cankaoxiaoxi = async () => {
    const res = await Promise.all(["zhongguo", "guandian", "gj"].map(k => ((axios.get(`${CANKAOXIAOXI_API}${k}/list.json`))) as Promise<AxiosResponse<ReferenceMessageRes>>))
    return res.map(k => k.data.list).flat().map(k => ({
        id: k.data.id,
        title: k.data.title,
        extra: {
            date: tranformToUTC(k.data.publishTime),
        },
        url: k.data.url,
    } as NewsItem)).sort((m, n) =>
        Number(n.extra?.date ?? 0) - Number(m.extra?.date ?? 0)
    )
}
