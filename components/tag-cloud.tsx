import type { CSSProperties } from "react";
import Link from "next/link";

import { chipFloatWrapClass, chipFocusRing, getSoftChipClasses } from "@/lib/chip-palette";
import { cn } from "@/lib/utils";
import type { CategoryCloudItem, TagCloudItem } from "@/lib/content/posts";

type TagCloudProps = {
  items: TagCloudItem[];
  className?: string;
};

function weightAndSize(count: number, min: number, max: number) {
  if (max <= min) {
    return { fontSizeRem: 0.8125, weight: 500 as const };
  }
  const t = (count - min) / (max - min);
  return {
    fontSizeRem: 0.6875 + t * 0.1875,
    weight: (t > 0.55 ? 600 : 500) as 500 | 600,
  };
}

export function TagCloud({ items, className }: TagCloudProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        暂无标签
      </p>
    );
  }

  const counts = items.map((i) => i.count);
  const min = Math.min(...counts);
  const max = Math.max(...counts);

  return (
    <ul
      className={cn(
        "flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1.5 sm:justify-start",
        className,
      )}
      aria-label="标签云"
    >
      {items.map(({ tag, count }, index) => {
        const { fontSizeRem, weight } = weightAndSize(count, min, max);
        const href = `/tags/${encodeURIComponent(tag.toLowerCase())}`;
        const phaseMs = index * 180;
        const durationSec = 5.1 + (index % 5) * 0.38;
        return (
          <li key={tag}>
            <span
              className={chipFloatWrapClass}
              style={
                {
                  "--filter-chip-delay": `${phaseMs * -1}ms`,
                  "--filter-chip-duration": `${durationSec}s`,
                } as CSSProperties
              }
            >
              <Link
                href={href}
                className={cn(
                  "inline-flex cursor-pointer items-baseline rounded-full px-2 py-0.5 leading-tight tracking-tight",
                  getSoftChipClasses(tag),
                  chipFocusRing,
                )}
                style={{ fontSize: `${fontSizeRem}rem`, fontWeight: weight }}
                title={`${tag}（${count} 篇）`}
              >
                <span className="leading-tight">{tag}</span>
                <span
                  className="ml-1 tabular-nums text-[0.62em] font-medium text-current/70"
                  aria-hidden
                >
                  {count}
                </span>
              </Link>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

type CategoryCloudProps = {
  items: CategoryCloudItem[];
  className?: string;
};

/** 与标签云同系淡彩胶囊，带文章计数 */
export function CategoryCloud({ items, className }: CategoryCloudProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        暂无分类
      </p>
    );
  }

  return (
    <ul
      className={cn(
        "flex flex-wrap items-center justify-center gap-1.5 sm:justify-start",
        className,
      )}
      aria-label="分类"
    >
      {items.map(({ category, count }, index) => {
        const phaseMs = index * 220;
        const durationSec = 5.5 + (index % 4) * 0.42;
        return (
          <li key={category}>
            <span
              className={chipFloatWrapClass}
              style={
                {
                  "--filter-chip-delay": `${phaseMs * -1}ms`,
                  "--filter-chip-duration": `${durationSec}s`,
                } as CSSProperties
              }
            >
              <Link
                href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
                className={cn(
                  "inline-flex cursor-pointer items-baseline rounded-full px-2 py-0.5 text-xs font-medium leading-tight tracking-tight",
                  getSoftChipClasses(category),
                  chipFocusRing,
                )}
                title={`${category}（${count} 篇）`}
              >
                <span className="leading-tight">{category}</span>
                <span
                  className="ml-1 tabular-nums text-[0.62em] font-medium text-current/70"
                  aria-hidden
                >
                  {count}
                </span>
              </Link>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
