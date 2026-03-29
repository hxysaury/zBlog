import axios from "axios";
import type { JQKARes } from "../types/shared";
import type { NewsItem } from "../types";

const JQKA_URL =
  process.env.JQKA_API ||
  "https://news.10jqka.com.cn/tapp/news/push/stock/?page=1&tag=&track=website&pagesize=50";

export const jqka = async () => {
  const res = (await axios.get<JQKARes>(JQKA_URL)).data;
  return res.data.list.map((item) => {
    return {
      id: item.id,
      title: item.title,
      url: item.url,
      extra: {
        date: item.rtime * 1000,
        desc: item.digest,
      },
    } as NewsItem;
  });
};
