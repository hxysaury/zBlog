"use client";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import type { NewsItem } from "@/lib/today-news/group-news";
import { cn } from "@/lib/utils";

/** 参考 what-happen-nuxt StockLeaderboardItem；名称单行省略，数字区略收紧以让出宽度 */
const BADGE_BASE =
  "rounded px-1 py-0.5 text-[9px] font-medium leading-none tabular-nums sm:px-1.5 sm:text-[10px]";

function formatMarketCap(value: unknown): string {
  if (value == null || value === "") return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);

  const abs = Math.abs(num);
  const units = [
    { base: 1e12, suffix: "万亿" },
    { base: 1e8, suffix: "亿" },
    { base: 1e4, suffix: "万" },
  ] as const;
  for (const u of units) {
    if (abs >= u.base) {
      const v = (num / u.base).toFixed(2).replace(/\.00$/, "").replace(/(\.[1-9])0$/, "$1");
      return `${v}${u.suffix}`;
    }
  }
  return new Intl.NumberFormat("zh-CN").format(num);
}

function percentText(raw: unknown): string {
  if (raw == null) return "";
  return String(raw).trim();
}

function pctColorClass(percentRaw: string): string {
  const t = percentRaw.trim();
  if (!t) return "text-muted-foreground";
  if (t.startsWith("-")) return "text-green-600 dark:text-green-400";
  if (t.startsWith("+") || /^\d/.test(t)) return "text-red-600 dark:text-red-400";
  return "text-muted-foreground";
}

/** 尽量短一点，把宽度让给名称 */
function formatChange(chg: unknown): string {
  if (chg == null || String(chg).trim() === "") return "—";
  const n = Number(chg);
  if (!Number.isNaN(n)) {
    const dec = Math.abs(n) < 10 ? 3 : 2;
    const s = trimTrailingZeros(n.toFixed(dec));
    if (n > 0) return `+${s}`;
    return s;
  }
  const s = String(chg).trim();
  return s || "—";
}

function trimTrailingZeros(s: string): string {
  return s.replace(/\.?0+$/, "");
}

function formatPrice(cur: unknown): string {
  if (cur == null || String(cur).trim() === "") return "—";
  const n = Number(cur);
  if (!Number.isNaN(n)) {
    const dec = Math.abs(n) < 10 ? 3 : 2;
    return trimTrailingZeros(n.toFixed(dec));
  }
  return String(cur);
}

function TrendIcon({ percentRaw }: { percentRaw: string }) {
  const t = percentRaw.trim();
  const cls = "size-2.5 shrink-0";
  if (!t) return <Minus className={cn(cls, "text-muted-foreground")} aria-hidden />;
  if (t.startsWith("-"))
    return <TrendingDown className={cn(cls, pctColorClass(percentRaw))} aria-hidden />;
  if (t.startsWith("+") || /^\d/.test(t))
    return <TrendingUp className={cn(cls, pctColorClass(percentRaw))} aria-hidden />;
  return <Minus className={cn(cls, "text-muted-foreground")} aria-hidden />;
}

export function StockLeaderboardRow({ item, idx, onOpenUrl }: { item: NewsItem; idx: number; onOpenUrl: (url: string) => void }) {
  const pctRaw = percentText(item.extra?.percent);
  const pctForBadge = pctRaw.replace(/%/g, "").trim();
  const pctDisplay = pctForBadge ? (pctRaw.includes("%") ? pctRaw : `${pctForBadge}%`) : "";
  const changeStr = formatChange(item.extra?.change);
  const priceStr = formatPrice(item.extra?.current);
  const capStr = formatMarketCap(item.extra?.market_capital);

  return (
    <button
      type="button"
      className={cn(
        "group flex w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md py-1.5 pl-0 pr-1 text-left transition-colors duration-200 sm:gap-2 sm:pl-0.5 sm:pr-1.5",
        "hover:bg-muted/50 motion-reduce:transition-none",
      )}
      title={item.title}
      onClick={() => onOpenUrl(item.url)}
    >
      <div
        className={cn(
          "flex h-4 w-5 shrink-0 items-center justify-center font-mono text-xs tabular-nums",
          idx < 3 ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {idx + 1}
      </div>

      <div className="min-w-0 flex-1">
        {/*
          grid：名称列 minmax(0,1fr) 稳定占满剩余宽度。
          名称只用单行 truncate；勿用 break-words / overflow-wrap:anywhere，否则中文会在字间被拆开。
        */}
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-1 sm:gap-x-1.5">
          <p
            title={item.title}
            className={cn(
              "min-w-0 truncate text-xs leading-normal text-foreground [word-break:normal]",
              "decoration-muted-foreground/50 decoration-1 underline-offset-2",
              "transition-colors duration-200 group-hover:text-foreground/80 group-hover:underline motion-reduce:transition-none",
            )}
          >
            {item.title}
          </p>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <span title="当前价" className={cn(BADGE_BASE, "bg-muted/60 text-foreground")}>
              {priceStr}
            </span>
            {changeStr !== "—" ? (
              <span title="涨跌额" className={cn(BADGE_BASE, pctColorClass(pctForBadge))}>
                {changeStr}
              </span>
            ) : null}
            {pctDisplay ? (
              <span title="涨跌幅" className={cn(BADGE_BASE, pctColorClass(pctForBadge))}>
                {pctDisplay}
              </span>
            ) : null}
            <span title="趋势" className="inline-flex">
              <TrendIcon percentRaw={pctForBadge} />
            </span>
          </div>
        </div>

        <div className="mt-0.5 text-[10px] text-muted-foreground">
          市值
          <span className="ml-1 tabular-nums underline decoration-muted-foreground/50 underline-offset-2">
            {capStr}
          </span>
        </div>
      </div>
    </button>
  );
}
