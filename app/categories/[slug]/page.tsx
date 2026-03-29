import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TaxonomyPostListing } from "@/components/taxonomy-post-listing";
import { getAllCategories, getPostsByCategory } from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllCategories().map((category) => ({ slug: category.toLowerCase() }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const posts = getPostsByCategory(decodedSlug);
  if (posts.length === 0) {
    return {};
  }
  return {
    title: `分类：${decodedSlug}`,
    description: `分类 ${decodedSlug} 下的文章列表，共 ${posts.length} 篇`,
    alternates: {
      canonical: `${SITE_URL}/categories/${encodeURIComponent(decodedSlug.toLowerCase())}`,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const posts = getPostsByCategory(decodedSlug);
  if (posts.length === 0) {
    notFound();
  }

  return <TaxonomyPostListing variant="category" name={decodedSlug} posts={posts} />;
}
