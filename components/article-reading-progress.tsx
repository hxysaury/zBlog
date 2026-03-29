"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const ARTICLE_ROOT_ID = "article-reading-root";

function computeProgress(): number {
  const el = document.getElementById(ARTICLE_ROOT_ID);
  if (!el) {
    return 0;
  }
  const scrollY = window.scrollY;
  const vh = window.innerHeight;
  const top = scrollY + el.getBoundingClientRect().top;
  const height = el.offsetHeight;
  const end = top + height - vh;
  if (height <= vh) {
    return scrollY + vh > top ? 1 : 0;
  }
  if (scrollY <= top) {
    return 0;
  }
  if (scrollY >= end) {
    return 1;
  }
  return (scrollY - top) / (end - top);
}

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function ArticleReadingProgress() {
  const [progress, setProgress] = useState(0);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  useEffect(() => {
    const onScroll = () => setProgress(computeProgress());
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const pct = Math.round(progress * 100);

  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="文章阅读进度"
      className={cn(
        "pointer-events-none fixed top-0 right-0 left-0 z-[45] h-1 overflow-hidden",
        "border-b border-border/90",
        "bg-[color-mix(in_oklch,var(--border)_72%,var(--background))]",
        "dark:bg-[color-mix(in_oklch,var(--border)_55%,var(--background))]",
      )}
    >
      <div
        className={cn(
          "h-full w-full origin-left rounded-r-full",
          "bg-linear-to-r from-primary via-primary to-primary/88 dark:to-primary/92",
          reduceMotion ? "" : "transition-transform duration-200 ease-out",
        )}
        style={{ transform: `scaleX(${progress})`, transformOrigin: "left center" }}
        aria-hidden
      />
    </div>
  );
}
