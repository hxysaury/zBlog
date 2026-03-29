import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { HomePostList } from "@/components/home-post-list";
import type { PostListItem, PublishedPost } from "@/lib/content/posts";

type TaxonomyPostListingProps = {
  variant: "tag" | "category";
  name: string;
  posts: PublishedPost[];
};

const META = {
  tag: { eyebrow: "标签", pageLabel: "标签" },
  category: { eyebrow: "分类", pageLabel: "分类" },
} as const;

function canonicalTaxonomyLabel(variant: "tag" | "category", urlSlug: string, posts: PublishedPost[]) {
  const key = urlSlug.toLowerCase();
  for (const post of posts) {
    if (variant === "tag") {
      const hit = post.tags.find((t) => t.toLowerCase() === key);
      if (hit) {
        return hit;
      }
    } else {
      const hit = post.categories.find((c) => c.toLowerCase() === key);
      if (hit) {
        return hit;
      }
    }
  }
  return urlSlug;
}

function toPostListItems(posts: PublishedPost[]): PostListItem[] {
  return posts.map((p) => ({
    title: p.title,
    date: p.date,
    slug: p.slug,
    summary: p.summary,
    tags: p.tags,
    categories: p.categories,
  }));
}

export function TaxonomyPostListing({ variant, name, posts }: TaxonomyPostListingProps) {
  const { eyebrow, pageLabel } = META[variant];
  const displayName = canonicalTaxonomyLabel(variant, name, posts);
  const listItems = toPostListItems(posts);

  return (
    <section className="mx-auto w-full max-w-[90ch] space-y-10">
      <header className="border-b border-border/50 pb-8">
        <nav aria-label="面包屑导航" className="mb-5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
          <Link
            href="/"
            className="cursor-pointer rounded-sm text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            首页
          </Link>
          <ChevronRight className="size-3.5 shrink-0 opacity-50" aria-hidden />
          <span>{pageLabel}</span>
          <ChevronRight className="size-3.5 shrink-0 opacity-50" aria-hidden />
          <span className="font-medium text-foreground" aria-current="page">
            {displayName}
          </span>
        </nav>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              {eyebrow}
            </p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl md:text-[2.35rem] md:leading-tight">
              {displayName}
            </h1>
          </div>
          <p className="shrink-0 tabular-nums sm:pb-0.5">
            <span className="inline-flex items-center rounded-full border border-border/70 bg-muted/45 px-3.5 py-1.5 text-sm text-muted-foreground dark:border-border/55 dark:bg-muted/30">
              共 {posts.length} 篇
            </span>
          </p>
        </div>
      </header>

      <HomePostList
        posts={listItems}
        emptyMessage="暂无文章。"
        activeTag={variant === "tag" ? displayName : undefined}
        activeCategory={variant === "category" ? displayName : undefined}
      />
    </section>
  );
}
