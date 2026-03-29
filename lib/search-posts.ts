import type { PostListItem } from "@/lib/content/posts";

/**
 * 空格分隔多关键词，同时匹配标题、摘要、标签、分类（不区分大小写）。
 */
export function filterPostsBySearchQuery(posts: PostListItem[], query: string): PostListItem[] {
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (terms.length === 0) {
    return [];
  }

  return posts.filter((post) => {
    const blob = [post.title, post.summary ?? "", ...post.tags, ...post.categories]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => blob.includes(t));
  });
}
