import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FolderOpen } from "lucide-react";

import { CategoryCloud } from "@/components/tag-cloud";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCategoryCloudItems } from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "分类",
  description: "按分类浏览 zBlog 全部文章入口",
  alternates: {
    canonical: `${SITE_URL}/categories`,
  },
};

export default function CategoriesIndexPage() {
  const items = getCategoryCloudItems();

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
            <span className="text-foreground">分类</span>
          </p>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            分类索引
          </h1>
          <p className="max-w-[52ch] text-pretty text-[15px] leading-relaxed text-muted-foreground">
            从分类进入文章列表；数字表示该分类下的已发布文章数。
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
            <FolderOpen className="size-4 text-muted-foreground" aria-hidden />
            所有分类
          </CardTitle>
          <CardDescription>
            {items.length === 0
              ? "暂无分类。可在文章 frontmatter 中添加 categories 字段。"
              : `共 ${items.length} 个分类`}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <CategoryCloud items={items} />
        </CardContent>
      </Card>
    </section>
  );
}
