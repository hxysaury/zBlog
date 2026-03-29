import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleReadingProgress } from "@/components/article-reading-progress";
import { ArticleScrollActions } from "@/components/article-scroll-actions";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { PostAdjacentNav } from "@/components/post-adjacent-nav";
import { RelatedPosts } from "@/components/related-posts";
import { TocCard } from "@/components/toc-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { getAdjacentPosts, getPostBySlug, getPublishedPostSlugs } from "@/lib/content/posts";
import { getRelatedPosts } from "@/lib/content/related-posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getPublishedPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const post = getPostBySlug(decodedSlug);
  if (!post) {
    return {};
  }
  const canonicalUrl = `${SITE_URL}/posts/${post.slug}`;
  return {
    title: post.title,
    description: post.summary ?? `${post.title} - zBlog`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: post.title,
      description: post.summary ?? `${post.title} - zBlog`,
      publishedTime: new Date(post.date).toISOString(),
      tags: post.tags,
    },
    twitter: {
      card: "summary",
      title: post.title,
      description: post.summary ?? `${post.title} - zBlog`,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const post = getPostBySlug(decodedSlug);
  if (!post) {
    notFound();
  }
  const { previous, next } = getAdjacentPosts(post.slug);
  const relatedPosts = getRelatedPosts(post.slug, 4);
  const articleUrl = `${SITE_URL}/posts/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary ?? post.title,
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.date).toISOString(),
    mainEntityOfPage: articleUrl,
    keywords: post.tags,
  };
  const tocContent =
    post.toc.length > 0 ? (
      <TocCard toc={post.toc} />
    ) : null;

  const articleMaxClass = tocContent
    ? "mx-auto w-full max-w-[calc(90ch+2rem+260px)] space-y-8"
    : "mx-auto w-full max-w-[90ch] space-y-8";

  return (
    <article id="article-reading-root" className={articleMaxClass}>
      <ArticleReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* 标题与正文同宽；90ch 行长 + mx-auto 居中，减少大屏两侧留白 */}
      <header id="article-top-anchor" className="max-w-[90ch] scroll-mt-24 space-y-5">
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <p className="tabular-nums">发布于 {new Date(post.date).toLocaleDateString("zh-CN")}</p>
          <p>{post.wordCount} 字</p>
          <p>约 {post.readingMinutes} 分钟</p>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium text-muted-foreground">标签</p>
            {post.tags.length > 0 ? (
              post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tags/${encodeURIComponent(tag.toLowerCase())}`}
                  className="cursor-pointer transition-opacity duration-200 hover:opacity-80"
                >
                  <Badge variant="secondary" className="rounded-md font-normal">
                    {tag}
                  </Badge>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">无</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium text-muted-foreground">分类</p>
            {post.categories.length > 0 ? (
              post.categories.map((category) => (
                <Link
                  key={category}
                  href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
                  className="cursor-pointer transition-opacity duration-200 hover:opacity-80"
                >
                  <Badge variant="outline" className="rounded-md font-normal">
                    {category}
                  </Badge>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">无</p>
            )}
          </div>
        </div>
      </header>
      <div className="max-w-[90ch]">
        <Separator className="bg-border/60" />
      </div>
      <div
        className={
          tocContent
            ? "grid gap-8 lg:grid-cols-[minmax(0,90ch)_minmax(220px,260px)] lg:items-stretch lg:gap-x-8 lg:gap-y-8"
            : undefined
        }
      >
        <div className="min-w-0 space-y-8">
          {tocContent ? (
            <div className="space-y-4 lg:hidden">
              <Dialog>
                <DialogTrigger
                  render={
                    <Button variant="outline" size="sm" className="w-full justify-between" />
                  }
                >
                  打开目录
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>目录</DialogTitle>
                  </DialogHeader>
                  <div className="max-h-[60vh] overflow-auto pr-1">{tocContent}</div>
                </DialogContent>
              </Dialog>
              <Separator className="bg-border/60" />
            </div>
          ) : null}
          <MarkdownRenderer markdown={post.content} />
          <RelatedPosts posts={relatedPosts} className="max-w-[90ch]" />
          <div id="article-end-anchor" className="scroll-mt-24 space-y-8" tabIndex={-1}>
            <Separator className="bg-border/60" />
            <PostAdjacentNav
              previous={previous ? { slug: previous.slug, title: previous.title } : null}
              next={next ? { slug: next.slug, title: next.title } : null}
            />
          </div>
        </div>
        {tocContent ? (
          <aside className="hidden min-h-0 lg:block">
            {/* 与正文列等高（items-stretch），sticky 才能在滚到文末时仍留在视口内 */}
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto overscroll-contain">{tocContent}</div>
          </aside>
        ) : null}
      </div>
      <ArticleScrollActions articleUrl={articleUrl} />
    </article>
  );
}
