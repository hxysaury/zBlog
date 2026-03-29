import type { Metadata } from "next";
import Link from "next/link";

import { getPublishedPosts } from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "归档",
  description: "zBlog 文章归档页",
  alternates: {
    canonical: `${SITE_URL}/archive`,
  },
};

export default function ArchivePage() {
  const posts = getPublishedPosts();
  const grouped = posts.reduce<Record<string, typeof posts>>((acc, post) => {
    const ym = `${new Date(post.date).getFullYear()}-${String(
      new Date(post.date).getMonth() + 1,
    ).padStart(2, "0")}`;
    if (!acc[ym]) {
      acc[ym] = [];
    }
    acc[ym].push(post);
    return acc;
  }, {});
  const monthKeys = Object.keys(grouped).sort((a, b) => (a < b ? 1 : -1));

  return (
    <section className="space-y-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">归档</h1>
      <div className="space-y-8">
        {monthKeys.map((key) => (
          <section key={key} className="space-y-4">
            <h2 className="border-b border-border/50 pb-2 text-sm font-medium text-muted-foreground">{key}</h2>
            <div className="divide-y divide-border/40">
            {grouped[key].map((post) => (
              <div
                key={post.slug}
                className="flex items-baseline justify-between gap-4 py-3 text-[15px]"
              >
                <Link
                  href={`/posts/${post.slug}`}
                  className="cursor-pointer font-medium text-foreground transition-colors duration-200 hover:text-primary"
                >
                  {post.title}
                </Link>
                <span className="shrink-0 tabular-nums text-sm text-muted-foreground">
                  {new Date(post.date).toLocaleDateString("zh-CN")}
                </span>
              </div>
            ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
