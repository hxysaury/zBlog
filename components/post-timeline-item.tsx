import Link from "next/link";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { PostListItem } from "@/lib/content/posts";

type PostTimelineItemProps = {
  post: PostListItem;
  activeTag?: string;
  activeCategory?: string;
};

function matchesTaxonomy(value: string, filter?: string) {
  if (!filter) {
    return false;
  }
  return value.toLowerCase() === filter.toLowerCase();
}

export function PostTimelineItem({ post, activeTag, activeCategory }: PostTimelineItemProps) {
  return (
    <article className="relative pl-6 sm:pl-7">
      <span className="absolute top-2 left-0 size-1.5 rounded-full bg-primary/35 ring-2 ring-background" />
      <Separator orientation="vertical" className="absolute top-3 left-[2px] h-[calc(100%-0.25rem)] bg-border/70" />
      <div className="space-y-2 pb-10">
        <p className="text-xs tabular-nums text-muted-foreground">
          {new Date(post.date).toLocaleDateString("zh-CN")}
        </p>
        <h2 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">
          <Link
            href={`/posts/${post.slug}`}
            className="cursor-pointer text-foreground transition-colors duration-200 hover:text-primary"
          >
            {post.title}
          </Link>
        </h2>
        {post.summary ? (
          <p className="text-[15px] leading-relaxed text-muted-foreground">{post.summary}</p>
        ) : null}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {post.tags.map((tag) => {
            const active = matchesTaxonomy(tag, activeTag);
            return (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag.toLowerCase())}`}
                className="inline-flex cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Badge
                  variant={active ? "default" : "secondary"}
                  className={cn(
                    "cursor-pointer rounded-md font-normal transition-colors duration-200",
                    active && "ring-2 ring-primary/30 dark:ring-primary/40",
                  )}
                >
                  {tag}
                </Badge>
              </Link>
            );
          })}
          {post.categories.map((category) => {
            const active = matchesTaxonomy(category, activeCategory);
            return (
              <Link
                key={category}
                href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
                className="inline-flex cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Badge
                  variant={active ? "default" : "outline"}
                  className={cn(
                    "cursor-pointer rounded-md font-normal transition-colors duration-200 hover:bg-muted/80 dark:hover:bg-muted/40",
                    active && "ring-2 ring-primary/30 dark:ring-primary/40",
                  )}
                >
                  {category}
                </Badge>
              </Link>
            );
          })}
        </div>
      </div>
    </article>
  );
}
