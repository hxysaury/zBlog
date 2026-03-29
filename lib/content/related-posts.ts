import { getPostBySlug, getPublishedPosts } from "@/lib/content/posts";
import type { PostListItem, PublishedPost } from "@/lib/content/posts";

/** 标题/摘要的轻量分词（相关阅读用，不重、不依赖分词库） */
function tokenizeForRelatedOverlap(text: string): Set<string> {
  const lower = text.toLowerCase();
  const parts = lower.match(/[\u4e00-\u9fff]+|[a-z][a-z0-9.-]{1,}/g) ?? [];
  const out = new Set<string>();
  for (const p of parts) {
    if (/^\d{4}$/.test(p)) {
      continue;
    }
    out.add(p);
  }
  return out;
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) {
    return 0;
  }
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) {
      inter += 1;
    }
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function taxonomyDocFrequency(posts: PublishedPost[]): {
  tagDoc: Map<string, number>;
  catDoc: Map<string, number>;
} {
  const tagDoc = new Map<string, number>();
  const catDoc = new Map<string, number>();
  for (const p of posts) {
    for (const t of new Set(p.tags.map((x) => x.toLowerCase()))) {
      tagDoc.set(t, (tagDoc.get(t) ?? 0) + 1);
    }
    for (const c of new Set(p.categories.map((x) => x.toLowerCase()))) {
      catDoc.set(c, (catDoc.get(c) ?? 0) + 1);
    }
  }
  return { tagDoc, catDoc };
}

/**
 * 相关阅读：同系列优先；标签/分类按站内文档频率加权（稀有标签权重更高）并叠加集合 Jaccard；
 * 再结合标题与摘要的词重叠（Jaccard）。按综合分、文本重叠、日期排序后取前 `limit` 篇。
 */
export function getRelatedPosts(slug: string, limit = 4): PostListItem[] {
  const current = getPostBySlug(slug);
  if (!current) {
    return [];
  }
  const allPublished = getPublishedPosts();
  const published = allPublished.filter((p) => p.slug !== slug);
  const nPosts = allPublished.length;
  const { tagDoc, catDoc } = taxonomyDocFrequency(allPublished);

  const currentTagKeys = new Set(current.tags.map((t) => t.toLowerCase()));
  const currentCatKeys = new Set(current.categories.map((c) => c.toLowerCase()));
  const currentTokens = tokenizeForRelatedOverlap(`${current.title}\n${current.summary ?? ""}`);

  const scored = published.map((post) => {
    let score = 0;

    if (
      current.series?.trim() &&
      post.series?.trim() &&
      current.series.trim() === post.series.trim()
    ) {
      score += 36;
    }

    const postTagKeys = new Set(post.tags.map((t) => t.toLowerCase()));
    for (const t of postTagKeys) {
      if (currentTagKeys.has(t)) {
        const df = tagDoc.get(t) ?? 1;
        score += 5 * Math.sqrt(nPosts / (1 + df));
      }
    }

    const postCatKeys = new Set(post.categories.map((c) => c.toLowerCase()));
    for (const c of postCatKeys) {
      if (currentCatKeys.has(c)) {
        const df = catDoc.get(c) ?? 1;
        score += 4 * Math.sqrt(nPosts / (1 + df));
      }
    }

    if (currentTagKeys.size > 0 && postTagKeys.size > 0) {
      score += 10 * jaccardSimilarity(currentTagKeys, postTagKeys);
    }
    if (currentCatKeys.size > 0 && postCatKeys.size > 0) {
      score += 8 * jaccardSimilarity(currentCatKeys, postCatKeys);
    }

    const postTokens = tokenizeForRelatedOverlap(`${post.title}\n${post.summary ?? ""}`);
    if (currentTokens.size > 0 && postTokens.size > 0) {
      score += 14 * jaccardSimilarity(currentTokens, postTokens);
    }

    return {
      post,
      score,
      textJ: jaccardSimilarity(currentTokens, postTokens),
    };
  });

  scored.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 1e-9) {
      return b.score - a.score;
    }
    if (Math.abs(b.textJ - a.textJ) > 1e-9) {
      return b.textJ - a.textJ;
    }
    return +new Date(b.post.date) - +new Date(a.post.date);
  });

  const toItem = (post: PublishedPost): PostListItem => ({
    title: post.title,
    date: post.date,
    slug: post.slug,
    summary: post.summary,
    tags: post.tags,
    categories: post.categories,
  });

  const picked: PostListItem[] = [];
  const seen = new Set<string>();

  for (const { post } of scored) {
    if (picked.length >= limit) {
      break;
    }
    if (seen.has(post.slug)) {
      continue;
    }
    seen.add(post.slug);
    picked.push(toItem(post));
  }

  return picked;
}
