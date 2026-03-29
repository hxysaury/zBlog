"use client";

import { useDeferredValue, useEffect, useMemo } from "react";
import Link from "next/link";
import { FileText, SearchIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { filterPostsBySearchQuery } from "@/lib/search-posts";
import { useSiteSearch } from "@/components/site-search-context";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 40;

export function SiteSearchDialog() {
  const { posts, query, setQuery, dialogOpen, closeSearch } = useSiteSearch();
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (!dialogOpen) {
      return;
    }
    const id = window.requestAnimationFrame(() => {
      document.getElementById("site-search-input")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [dialogOpen]);

  const results = useMemo(() => {
    const q = deferredQuery.trim();
    if (!q) {
      return [];
    }
    return filterPostsBySearchQuery(posts, q).slice(0, MAX_RESULTS);
  }, [posts, deferredQuery]);

  const hasQuery = deferredQuery.trim().length > 0;

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(open) => {
        if (!open) {
          closeSearch();
        }
      }}
    >
      <DialogContent
        showCloseButton
        className={cn(
          "gap-0 overflow-hidden p-0 sm:max-w-lg",
          "ring-1 ring-foreground/10",
        )}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>搜索文章</DialogTitle>
          <DialogDescription>按标题、摘要、标签与分类筛选已发布文章。</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2.5">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <Input
            id="site-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                closeSearch();
              }
            }}
            placeholder="搜索标题、摘要、标签…"
            aria-label="站内搜索"
            className={cn(
              "h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0",
            )}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="max-h-[min(60vh,22rem)] overflow-y-auto overscroll-contain px-2 pb-2 pt-1">
          {!hasQuery ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              输入关键词；使用{" "}
              <kbd className="rounded border border-border bg-muted/80 px-1.5 py-0.5 font-mono text-xs">
                Ctrl
              </kbd>{" "}
              +{" "}
              <kbd className="rounded border border-border bg-muted/80 px-1.5 py-0.5 font-mono text-xs">
                K
              </kbd>{" "}
              或{" "}
              <kbd className="rounded border border-border bg-muted/80 px-1.5 py-0.5 font-mono text-xs">
                ⌘
              </kbd>{" "}
              +{" "}
              <kbd className="rounded border border-border bg-muted/80 px-1.5 py-0.5 font-mono text-xs">
                K
              </kbd>{" "}
              随时打开搜索。
            </p>
          ) : results.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground" role="status">
              没有匹配的文章，请换一组关键词试试。
            </p>
          ) : (
            <ul className="space-y-0.5" aria-label="搜索结果">
              {results.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/posts/${encodeURIComponent(post.slug)}`}
                    onClick={() => closeSearch()}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2.5",
                      "text-left transition-colors duration-200",
                      "hover:bg-muted/80 focus-visible:bg-muted/80 focus-visible:outline-none",
                    )}
                  >
                    <FileText
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-medium leading-snug text-foreground">
                        {post.title}
                      </span>
                      {post.summary ? (
                        <span className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {post.summary}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
