import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { z } from "zod";

const pageSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(200).optional(),
});

type PageContent = {
  title: string;
  description?: string;
  content: string;
};

export function getMarkdownPageContent(relativePath: string): PageContent {
  const fullPath = path.join(/*turbopackIgnore: true*/ process.cwd(), relativePath);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const parsed = pageSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error(`页面 frontmatter 校验失败: ${relativePath}\n${parsed.error.message}`);
  }

  return {
    title: parsed.data.title,
    description: parsed.data.description,
    content,
  };
}
