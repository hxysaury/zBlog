import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Tags } from "lucide-react";

import { TagCloud } from "@/components/tag-cloud";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getTagCloudItems } from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "标签",
  description: "标签云与 zBlog 文章入口",
  alternates: {
    canonical: `${SITE_URL}/tags`,
  },
};

export default function TagsIndexPage() {
  const tagCloud = getTagCloudItems();

  return (
    <section className="mx-auto w-full max-w-[90ch] space-y-8">
      <header
        className={cn(
          "relative border-l-2 border-primary/20 pl-5 sm:pl-6 dark:border-primary/35",
        )}
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">
            <Link
              href="/"
              className="cursor-pointer text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              首页
            </Link>
            <ChevronRight className="mx-1 inline size-3 align-middle opacity-60" aria-hidden />
            <span className="text-foreground">标签</span>
          </p>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            标签索引
          </h1>
          <p className="max-w-[52ch] text-pretty text-[15px] leading-relaxed text-muted-foreground">
            标签云按文章出现次数调整视觉权重；点击进入对应标签下的文章列表。
          </p>
        </div>
      </header>

      <Card
        className={cn(
          "rounded-2xl ring-1 ring-foreground/[0.05] dark:ring-foreground/[0.08]",
        )}
      >
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Tags className="size-4 text-muted-foreground" aria-hidden />
            标签云
          </CardTitle>
          <CardDescription>
            {tagCloud.length === 0
              ? "暂无标签。可在文章 frontmatter 中添加 tags 字段。"
              : `共 ${tagCloud.length} 个标签`}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <TagCloud items={tagCloud} className="justify-start" />
        </CardContent>
      </Card>
    </section>
  );
}
