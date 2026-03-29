import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TaxonomyPostListing } from "@/components/taxonomy-post-listing";
import { getAllTags, getPostsByTag } from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

type TagPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllTags().map((tag) => ({ slug: tag.toLowerCase() }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const posts = getPostsByTag(decodedSlug);
  if (posts.length === 0) {
    return {};
  }
  return {
    title: `标签：${decodedSlug}`,
    description: `标签 ${decodedSlug} 下的文章列表，共 ${posts.length} 篇`,
    alternates: {
      canonical: `${SITE_URL}/tags/${encodeURIComponent(decodedSlug.toLowerCase())}`,
    },
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const posts = getPostsByTag(decodedSlug);
  if (posts.length === 0) {
    notFound();
  }

  return <TaxonomyPostListing variant="tag" name={decodedSlug} posts={posts} />;
}
