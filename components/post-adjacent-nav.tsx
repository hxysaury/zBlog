import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type AdjacentEntry = {
  slug: string;
  title: string;
} | null;

type PostAdjacentNavProps = {
  previous: AdjacentEntry;
  next: AdjacentEntry;
};

const panelBase =
  "flex min-h-[5.25rem] flex-col justify-center rounded-xl border p-4 sm:min-h-[5.75rem]";

const panelInteractive =
  "border-border/45 bg-gradient-to-b from-muted/45 to-muted/[0.12] shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-all duration-200 dark:border-border/40 dark:from-muted/22 dark:to-muted/[0.06] dark:shadow-[0_1px_5px_rgba(0,0,0,0.2)]";

const panelHover =
  "hover:border-primary/28 hover:from-muted/55 hover:shadow-[0_2px_8px_rgba(15,23,42,0.06)] dark:hover:border-primary/32 dark:hover:from-muted/30";

const panelMuted =
  "border-border/35 border-dashed bg-muted/15 dark:border-border/30 dark:bg-muted/10";

const labelClass = "text-xs font-medium tracking-wide text-muted-foreground";

function PreviousBlock({ entry }: { entry: AdjacentEntry }) {
  if (entry) {
    return (
      <Link
        href={`/posts/${entry.slug}`}
        className={cn(
          panelBase,
          panelInteractive,
          panelHover,
          "group/prev cursor-pointer items-start gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
      >
        <span className={labelClass}>上一篇</span>
        <span className="flex items-start gap-2">
          <ChevronLeft
            className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover/prev:-translate-x-0.5 group-hover/prev:opacity-100"
            strokeWidth={2}
            aria-hidden
          />
          <span className="text-[15px] font-medium leading-snug text-foreground transition-colors duration-200 group-hover/prev:text-primary">
            {entry.title}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <div className={cn(panelBase, panelMuted, "items-start gap-2 text-left")}>
      <span className={labelClass}>上一篇</span>
      <p className="text-[15px] leading-snug text-muted-foreground">没有了</p>
    </div>
  );
}

function NextBlock({ entry }: { entry: AdjacentEntry }) {
  if (entry) {
    return (
      <Link
        href={`/posts/${entry.slug}`}
        className={cn(
          panelBase,
          panelInteractive,
          panelHover,
          "group/next cursor-pointer items-end gap-2.5 text-right outline-none focus-visible:ring-2 focus-visible:ring-ring/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:items-end",
        )}
      >
        <span className={labelClass}>下一篇</span>
        <span className="flex flex-row-reverse items-start gap-2">
          <ChevronRight
            className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover/next:translate-x-0.5 group-hover/next:opacity-100"
            strokeWidth={2}
            aria-hidden
          />
          <span className="text-[15px] font-medium leading-snug text-foreground transition-colors duration-200 group-hover/next:text-primary">
            {entry.title}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <div
      className={cn(
        panelBase,
        panelMuted,
        "items-start gap-2 text-left sm:items-end sm:text-right",
      )}
    >
      <span className={cn(labelClass, "sm:self-end")}>下一篇</span>
      <p className="text-[15px] leading-snug text-muted-foreground sm:text-right">没有了</p>
    </div>
  );
}

export function PostAdjacentNav({ previous, next }: PostAdjacentNavProps) {
  return (
    <nav aria-label="相邻文章" className="grid gap-3 sm:grid-cols-2 sm:gap-4">
      <PreviousBlock entry={previous} />
      <NextBlock entry={next} />
    </nav>
  );
}
