import type { Metadata } from "next";

import { HomePageClient } from "@/components/home-page-client";
import {
  getAllTags,
  getCategoryCloudItems,
  getPublishedPostListItems,
  getTagCloudItems,
} from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "首页",
  description: "zBlog 首页文章列表",
  alternates: {
    canonical: SITE_URL,
  },
};

export default function Home() {
  const posts = getPublishedPostListItems();
  const tags = getAllTags();
  const categoryCloud = getCategoryCloudItems();
  const tagCloud = getTagCloudItems();

  return (
    <section className="mx-auto w-full max-w-[90ch] space-y-10">
      <header className="relative border-l-2 border-primary/20 pl-5 sm:pl-6 dark:border-primary/35">
        <div className="space-y-3 sm:space-y-4">
          <h1 className="home-hero-title text-balance text-3xl font-semibold leading-[1.18] tracking-tight text-foreground sm:text-4xl md:text-[2.35rem] md:leading-[1.14]">
            写点东西，保持思考
          </h1>
          <p className="home-hero-desc max-w-[52ch] text-pretty text-[15px] leading-[1.65] text-muted-foreground">
            简洁、内容优先的个人博客；文章由{" "}
            <span className="whitespace-nowrap rounded-md bg-muted/80 px-1.5 py-0.5 font-mono text-[13px] text-foreground/90 dark:bg-muted/60">
              Markdown
            </span>{" "}
            与{" "}
            <span className="whitespace-nowrap rounded-md bg-muted/80 px-1.5 py-0.5 font-mono text-[13px] text-foreground/90 dark:bg-muted/60">
              Git
            </span>{" "}
            工作流维护。
          </p>
        </div>
      </header>
      <HomePageClient posts={posts} tags={tags} categoryCloud={categoryCloud} tagCloud={tagCloud} />
    </section>
  );
}
