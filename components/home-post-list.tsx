"use client";

import { useEffect, useMemo, useState } from "react";

import { PostTimelineItem } from "@/components/post-timeline-item";
import { Button } from "@/components/ui/button";
import type { PostListItem } from "@/lib/content/posts";

const PAGE_SIZE = 10;

function groupPostsByYear(posts: PostListItem[]) {
  const acc: Record<string, PostListItem[]> = {};
  for (const post of posts) {
    const year = String(new Date(post.date).getFullYear());
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(post);
  }
  const years = Object.keys(acc).sort((a, b) => Number(b) - Number(a));
  return { postsByYear: acc, years };
}

type HomePostListProps = {
  posts: PostListItem[];
  /** 无条目时的提示；未传则用默认「暂时没有已发布文章」 */
  emptyMessage?: string;
  /** 为 true 时一次展示全部、隐藏「加载更多」（默认 false，与首页一致为每页 10 条） */
  showAll?: boolean;
  activeTag?: string;
  activeCategory?: string;
};

export function HomePostList({
  posts,
  emptyMessage,
  showAll = false,
  activeTag,
  activeCategory,
}: HomePostListProps) {
  const [page, setPage] = useState(1);
  const postsSignature = useMemo(() => posts.map((p) => p.slug).join("\0"), [posts]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setPage(1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [postsSignature, showAll]);

  const visibleCount = showAll
    ? posts.length
    : Math.min(page * PAGE_SIZE, posts.length);

  const visiblePosts = posts.slice(0, visibleCount);
  const { postsByYear, years } = useMemo(() => groupPostsByYear(visiblePosts), [visiblePosts]);
  const canLoadMore = !showAll && visibleCount < posts.length;

  if (posts.length === 0) {
    return (
      <p className="text-muted-foreground">{emptyMessage ?? "暂时没有已发布文章。"}</p>
    );
  }

  return (
    <div>
      {years.map((year) => (
        <section key={year} className="mb-2">
          <h2 className="mb-5 border-b border-border/50 pb-2 text-sm font-medium text-muted-foreground first:mt-0">
            {year}
          </h2>
          {postsByYear[year].map((post) => (
            <PostTimelineItem
              key={post.slug}
              post={post}
              activeTag={activeTag}
              activeCategory={activeCategory}
            />
          ))}
        </section>
      ))}
      {canLoadMore ? (
        <div className="flex justify-center pt-2 pb-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => setPage((p) => p + 1)}
          >
            加载更多
          </Button>
        </div>
      ) : null}
    </div>
  );
}
