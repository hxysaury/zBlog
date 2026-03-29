import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { z } from "zod";

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, "content", "posts");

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

if (!fs.existsSync(POSTS_DIR)) {
  console.log("No content/posts directory found, skip validation.");
  process.exit(0);
}

const files = fs.readdirSync(POSTS_DIR).filter((name) => name.endsWith(".md"));
const errors = [];
const slugToFile = new Map();

for (const file of files) {
  const fullPath = path.join(POSTS_DIR, file);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data } = matter(raw);
  const parsed = frontmatterSchema.safeParse(data);

  if (!parsed.success) {
    errors.push(`frontmatter invalid: content/posts/${file}\n${parsed.error.message}`);
    continue;
  }

  const fileName = path.basename(file, ".md");
  const slugger = new GithubSlugger();
  let finalSlug;
  if (parsed.data.slug) {
    finalSlug = slugger.slug(parsed.data.slug);
  } else {
    finalSlug = slugger.slug(parsed.data.title);
    if (!finalSlug) {
      finalSlug = slugger.slug(fileName);
    }
  }

  if (slugToFile.has(finalSlug)) {
    errors.push(
      `slug conflict: "${finalSlug}" used by content/posts/${slugToFile.get(
        finalSlug,
      )} and content/posts/${file}`,
    );
  } else {
    slugToFile.set(finalSlug, file);
  }

}

if (errors.length > 0) {
  console.error("Content validation failed:");
  for (const err of errors) {
    console.error(`- ${err}`);
  }
  process.exit(1);
}

console.log(`Content validation passed (${files.length} post files checked).`);
