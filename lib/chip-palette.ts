import { cn } from "@/lib/utils";

/** 稳定哈希：同一字符串始终得到同一套配色 */
function paletteIndex(seed: string, modulo: number) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % modulo;
}

/**
 * 清爽系淡彩胶囊：天青 / 薄荷 / 薰衣草 / 杏黄 / 樱粉 / 雾蓝
 * 浅色模式用较深文字保证对比，深色模式略提亮背景
 */
const PALETTE_BASE = [
  {
    light:
      "border-sky-300/45 bg-sky-400/[0.14] text-sky-950 shadow-[0_1px_0_rgba(14,165,233,0.06)] hover:border-sky-400/55 hover:bg-sky-400/[0.22]",
    dark: "dark:border-sky-500/30 dark:bg-sky-500/[0.16] dark:text-sky-50 dark:shadow-none dark:hover:border-sky-400/40 dark:hover:bg-sky-500/[0.26]",
  },
  {
    light:
      "border-teal-300/45 bg-teal-400/[0.13] text-teal-950 shadow-[0_1px_0_rgba(20,184,166,0.06)] hover:border-teal-400/55 hover:bg-teal-400/[0.21]",
    dark: "dark:border-teal-500/28 dark:bg-teal-500/[0.15] dark:text-teal-50 dark:hover:border-teal-400/38 dark:hover:bg-teal-500/[0.24]",
  },
  {
    light:
      "border-violet-300/40 bg-violet-400/[0.12] text-violet-950 shadow-[0_1px_0_rgba(139,92,246,0.05)] hover:border-violet-400/50 hover:bg-violet-400/[0.2]",
    dark: "dark:border-violet-500/28 dark:bg-violet-500/[0.14] dark:text-violet-50 dark:hover:border-violet-400/38 dark:hover:bg-violet-500/[0.22]",
  },
  {
    light:
      "border-amber-300/50 bg-amber-400/[0.15] text-amber-950 shadow-[0_1px_0_rgba(245,158,11,0.07)] hover:border-amber-400/55 hover:bg-amber-400/[0.24]",
    dark: "dark:border-amber-500/30 dark:bg-amber-500/[0.14] dark:text-amber-50 dark:hover:border-amber-400/42 dark:hover:bg-amber-500/[0.24]",
  },
  {
    light:
      "border-rose-300/45 bg-rose-400/[0.12] text-rose-950 shadow-[0_1px_0_rgba(244,63,94,0.05)] hover:border-rose-400/52 hover:bg-rose-400/[0.2]",
    dark: "dark:border-rose-500/28 dark:bg-rose-500/[0.14] dark:text-rose-50 dark:hover:border-rose-400/38 dark:hover:bg-rose-500/[0.22]",
  },
  {
    light:
      "border-cyan-300/45 bg-cyan-400/[0.13] text-cyan-950 shadow-[0_1px_0_rgba(6,182,212,0.06)] hover:border-cyan-400/55 hover:bg-cyan-400/[0.21]",
    dark: "dark:border-cyan-500/28 dark:bg-cyan-500/[0.15] dark:text-cyan-50 dark:hover:border-cyan-400/38 dark:hover:bg-cyan-500/[0.24]",
  },
] as const;

export function getSoftChipClasses(seed: string) {
  const i = paletteIndex(seed, PALETTE_BASE.length);
  const p = PALETTE_BASE[i];
  return cn(
    "border transition-[transform,box-shadow,background-color,border-color] duration-200 ease-out",
    "motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg",
    "motion-safe:active:translate-y-0 motion-safe:active:shadow-sm",
    p.light,
    p.dark,
  );
}

export const chipFocusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-offset-1 focus-visible:ring-offset-background";

/** 包裹胶囊的外层：持续浮动，与内层 Link 的 hover 位移叠加；配合 --filter-chip-delay / --filter-chip-duration */
export const chipFloatWrapClass = "filter-chip-float inline-block";
