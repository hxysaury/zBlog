import type { MetadataRoute } from "next";

import {
  getAllCategories,
  getAllTags,
  getSitemapPostEntries,
} from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/archive`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/categories`, lastModified: new Date(), changeFrequency: "daily", priority: 0.65 },
    { url: `${SITE_URL}/tags`, lastModified: new Date(), changeFrequency: "daily", priority: 0.65 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/today-news`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.55 },
    { url: `${SITE_URL}/rss.xml`, lastModified: new Date(), changeFrequency: "daily", priority: 0.35 },
  ];

  const postEntries: MetadataRoute.Sitemap = getSitemapPostEntries().map((post) => ({
    url: `${SITE_URL}/posts/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const tagEntries: MetadataRoute.Sitemap = getAllTags().map((tag) => ({
    url: `${SITE_URL}/tags/${encodeURIComponent(tag.toLowerCase())}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.6,
  }));

  const categoryEntries: MetadataRoute.Sitemap = getAllCategories().map((category) => ({
    url: `${SITE_URL}/categories/${encodeURIComponent(category.toLowerCase())}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.6,
  }));

  return [...baseEntries, ...postEntries, ...tagEntries, ...categoryEntries];
}
