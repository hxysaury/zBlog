import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { z } from "zod";

const POSTS_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "posts");

const frontmatterSchema = z.object({
  title: z.string().trim().min(1).max(120),
  date: z.string().date(),
  slug: z.string().trim().min(1).optional(),
  summary: z.string().trim().max(200).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  categories: z.array(z.string().trim().min(1)).default([]),
  series: z.string().trim().min(1).optional(),
  seriesOrder: z.number().int().optional(),
  draft: z.boolean().default(false),
});

type Frontmatter = z.infer<typeof frontmatterSchema>;

export type TocItem = {
  id: string;
  text: string;
  depth: 1 | 2 | 3 | 4 | 5 | 6;
};

export type Post = Frontmatter & {
  slug: string;
  content: string;
  wordCount: number;
  readingMinutes: number;
  toc: TocItem[];
};

export type PublishedPost = Omit<Post, "draft" | "content"> & {
  draft: false;
};

/** 列表/时间线/搜索用：不含正文与 toc，减小下发体积 */
export type PostListItem = Pick<
  PublishedPost,
  "title" | "date" | "slug" | "summary" | "tags" | "categories"
>;

function ensurePostsDir() {
  if (!fs.existsSync(POSTS_DIR)) {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
  }
}

function listPostFiles() {
  ensurePostsDir();
  return fs
    .readdirSync(POSTS_DIR)
    .filter((name) => name.endsWith(".md"))
    .map((name) => path.join(POSTS_DIR, name));
}

function stripMarkdownSyntax(text: string) {
  return text
    // 行内 code：去掉反引号但保留内容（否则 TOC 与 rehype-slug 生成的 id 会不一致）
    .replace(/`{1,3}([^`]*)`{1,3}/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // 注意：不要移除 "-"，否则会导致 TOC 的 slug 与 rehype-slug 不一致（例如 ".claudeignore - 节省 Token"）
    .replace(/[*_~>#]/g, "")
    .trim();
}

function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split("\n");
  const slugger = new GithubSlugger();

  let inCodeBlock = false;

  return lines
    .map((line) => {
      const trimmed = line.trim();

      // 跳过 ``` 代码块中的所有内容，避免代码里的 # 被当成标题
      if (trimmed.startsWith("```")) {
        inCodeBlock = !inCodeBlock;
        return null;
      }
      if (inCodeBlock) {
        return null;
      }

      // 支持 h1 ~ h6：允许 # 号前后有空格，兼容中文场景下的 "##方法二" 写法
      const match = trimmed.match(/^(#{1,6})\s*(.+)$/);
      if (!match) {
        return null;
      }

      const depth = match[1].length as TocItem["depth"];
      const text = stripMarkdownSyntax(match[2]);
      if (!text) {
        return null;
      }

      return {
        id: slugger.slug(text),
        text,
        depth,
      };
    })
    .filter((item): item is TocItem => item !== null);
}

function estimateWordCount(markdown: string): number {
  const plain = stripMarkdownSyntax(markdown).replace(/\s+/g, " ").trim();
  if (!plain) {
    return 0;
  }
  const cjkCount = (plain.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = plain
    .replace(/[\u4e00-\u9fff]/g, " ")
    .split(" ")
    .filter(Boolean).length;
  return cjkCount + latinWords;
}

function inferSummary(markdown: string): string | undefined {
  const lines = markdown
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (
      line.startsWith("#") ||
      line.startsWith("```") ||
      line.startsWith(">") ||
      line.startsWith("- ") ||
      line.startsWith("* ") ||
      /^\d+\.\s/.test(line) ||
      line.startsWith("![")
    ) {
      continue;
    }

    const plain = stripMarkdownSyntax(line).replace(/\s+/g, " ").trim();
    if (plain) {
      return plain.length <= 200 ? plain : `${plain.slice(0, 197)}...`;
    }
  }

  return undefined;
}

function parseSinglePost(filePath: string): Post {
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const parsed = frontmatterSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error(
      `Frontmatter 校验失败: ${path.relative(process.cwd(), filePath)}\n${parsed.error.message}`,
    );
  }

  const fileName = path.basename(filePath, ".md");
  const slugger = new GithubSlugger();
  let finalSlug: string;
  if (parsed.data.slug) {
    finalSlug = slugger.slug(parsed.data.slug);
  } else {
    finalSlug = slugger.slug(parsed.data.title);
    if (!finalSlug) {
      finalSlug = slugger.slug(fileName);
    }
  }
  const summary = parsed.data.summary ?? inferSummary(content);

  return {
    ...parsed.data,
    summary,
    slug: finalSlug,
    content,
    wordCount: estimateWordCount(content),
    readingMinutes: Math.max(1, Math.ceil(estimateWordCount(content) / 300)),
    toc: extractToc(content),
  };
}

function assertUniqueSlug(posts: Post[]) {
  const slugMap = new Map<string, number>();
  for (const post of posts) {
    slugMap.set(post.slug, (slugMap.get(post.slug) ?? 0) + 1);
  }
  const duplicated = Array.from(slugMap.entries())
    .filter(([, count]) => count > 1)
    .map(([slug]) => slug);
  if (duplicated.length > 0) {
    throw new Error(`检测到重复 slug: ${duplicated.join(", ")}`);
  }
}

export function getAllPosts(): Post[] {
  const posts = listPostFiles().map(parseSinglePost);
  assertUniqueSlug(posts);
  return posts.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function getPublishedPosts(): PublishedPost[] {
  return getAllPosts()
    .filter((post): post is Post & { draft: false } => !post.draft)
    .map((post) => ({
      title: post.title,
      date: post.date,
      slug: post.slug,
      summary: post.summary,
      tags: post.tags,
      categories: post.categories,
      series: post.series,
      seriesOrder: post.seriesOrder,
      wordCount: post.wordCount,
      readingMinutes: post.readingMinutes,
      toc: post.toc,
      draft: false,
    }));
}

export function getPublishedPostListItems(): PostListItem[] {
  return getPublishedPosts().map(
    ({ title, date, slug, summary, tags, categories }) => ({
      title,
      date,
      slug,
      summary,
      tags,
      categories,
    }),
  );
}

export function getPostBySlug(slug: string): Post | null {
  const decodedSlug = decodeURIComponent(slug);
  return getAllPosts().find((post) => post.slug === decodedSlug && !post.draft) ?? null;
}

export function getPublishedPostSlugs(): string[] {
  return getPublishedPosts().map((post) => post.slug);
}

export function getAdjacentPosts(slug: string): {
  previous: PublishedPost | null;
  next: PublishedPost | null;
} {
  const posts = getPublishedPosts();
  const currentIndex = posts.findIndex((post) => post.slug === slug);
  if (currentIndex === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: posts[currentIndex + 1] ?? null,
    next: posts[currentIndex - 1] ?? null,
  };
}

export function getSitemapPostEntries() {
  return getPublishedPosts().map((post) => ({
    slug: post.slug,
    updatedAt: post.date,
  }));
}

export function getPostsByTag(tagSlug: string): PublishedPost[] {
  return getPublishedPosts().filter((post) =>
    post.tags.some((tag) => tag.toLowerCase() === tagSlug.toLowerCase()),
  );
}

export function getPostsByCategory(categorySlug: string): PublishedPost[] {
  return getPublishedPosts().filter((post) =>
    post.categories.some((category) => category.toLowerCase() === categorySlug.toLowerCase()),
  );
}

export function getAllTags(): string[] {
  const tags = new Set<string>();
  for (const post of getPublishedPosts()) {
    for (const tag of post.tags) {
      tags.add(tag);
    }
  }
  return Array.from(tags).sort((a, b) => a.localeCompare(b, "zh-CN"));
}

/** 标签云：按文章出现次数降序，合并大小写统计 */
export type TagCloudItem = {
  tag: string;
  count: number;
};

export function getTagCloudItems(): TagCloudItem[] {
  const counts = new Map<string, number>();
  const display = new Map<string, string>();
  for (const post of getPublishedPosts()) {
    for (const tag of post.tags) {
      const key = tag.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
      if (!display.has(key)) {
        display.set(key, tag);
      }
    }
  }
  const items: TagCloudItem[] = [];
  for (const [key, count] of counts) {
    const tag = display.get(key);
    if (tag) {
      items.push({ tag, count });
    }
  }
  return items.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

export function getAllCategories(): string[] {
  const categories = new Set<string>();
  for (const post of getPublishedPosts()) {
    for (const category of post.categories) {
      categories.add(category);
    }
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b, "zh-CN"));
}

/** 分类索引：合并大小写统计，带文章数 */
export type CategoryCloudItem = {
  category: string;
  count: number;
};

export function getCategoryCloudItems(): CategoryCloudItem[] {
  const counts = new Map<string, number>();
  const display = new Map<string, string>();
  for (const post of getPublishedPosts()) {
    for (const category of post.categories) {
      const key = category.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
      if (!display.has(key)) {
        display.set(key, category);
      }
    }
  }
  const items: CategoryCloudItem[] = [];
  for (const [key, count] of counts) {
    const category = display.get(key);
    if (category) {
      items.push({ category, count });
    }
  }
  return items.sort((a, b) => b.count - a.count || a.category.localeCompare(b.category, "zh-CN"));
}

