import Link from "next/link";
import { ArrowUpRight, LibraryBig } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PostListItem } from "@/lib/content/posts";

type RelatedPostsProps = {
  posts: PostListItem[];
  className?: string;
};

export function RelatedPosts({ posts, className }: RelatedPostsProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-posts-heading" className={cn(className)}>
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg border border-border/45 bg-muted/35 text-muted-foreground dark:bg-muted/25">
          <LibraryBig className="size-4" strokeWidth={2} aria-hidden />
        </span>
        <div>
          <h2 id="related-posts-heading" className="text-sm font-semibold tracking-tight text-foreground">
            相关阅读
          </h2>
          <p className="text-xs text-muted-foreground">
            综合标签、分类、标题与摘要相近度推荐；同系列更优先
          </p>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/posts/${post.slug}`}
              className="group/card block h-full cursor-pointer rounded-xl border border-border/40 bg-gradient-to-b from-muted/40 to-muted/[0.12] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 hover:border-primary/30 hover:from-muted/55 dark:border-border/35 dark:from-muted/20 dark:to-transparent dark:shadow-[0_1px_4px_rgba(0,0,0,0.2)] dark:hover:border-primary/35"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[15px] font-medium leading-snug text-foreground transition-colors duration-200 group-hover/card:text-primary">
                  {post.title}
                </h3>
                <ArrowUpRight
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:opacity-100"
                  strokeWidth={2}
                  aria-hidden
                />
              </div>
              <p className="mt-1.5 tabular-nums text-xs text-muted-foreground">
                {new Date(post.date).toLocaleDateString("zh-CN")}
              </p>
              {post.summary ? (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{post.summary}</p>
              ) : null}
              {(post.tags.length > 0 || post.categories.length > 0) ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="secondary" className="rounded-md px-1.5 py-0 text-[11px] font-normal">
                      {tag}
                    </Badge>
                  ))}
                  {post.categories.slice(0, 1).map((category) => (
                    <Badge key={category} variant="outline" className="rounded-md px-1.5 py-0 text-[11px] font-normal">
                      {category}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
