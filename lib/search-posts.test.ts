import { describe, expect, it } from "vitest";

import { filterPostsBySearchQuery } from "./search-posts";
import type { PostListItem } from "./content/posts";

const sample: PostListItem[] = [
  {
    title: "Claude 快速上手",
    date: "2026-01-01",
    slug: "claude",
    summary: "核心指南与技巧",
    tags: ["AI"],
    categories: ["教程"],
  },
  {
    title: "Markdown 写作",
    date: "2026-02-01",
    slug: "md",
    summary: "语法说明",
    tags: ["写作"],
    categories: [],
  },
];

describe("filterPostsBySearchQuery", () => {
  it("returns empty when query is blank", () => {
    expect(filterPostsBySearchQuery(sample, "")).toEqual([]);
    expect(filterPostsBySearchQuery(sample, "   ")).toEqual([]);
  });

  it("matches title case-insensitively", () => {
    expect(filterPostsBySearchQuery(sample, "claude")).toHaveLength(1);
    expect(filterPostsBySearchQuery(sample, "CLAUDE")).toHaveLength(1);
  });

  it("matches summary and tags", () => {
    expect(filterPostsBySearchQuery(sample, "核心")).toHaveLength(1);
    expect(filterPostsBySearchQuery(sample, "AI")).toHaveLength(1);
    expect(filterPostsBySearchQuery(sample, "教程")).toHaveLength(1);
  });

  it("requires all space-separated terms", () => {
    expect(filterPostsBySearchQuery(sample, "Claude 核心")).toHaveLength(1);
    expect(filterPostsBySearchQuery(sample, "Claude 不存在词")).toHaveLength(0);
  });
});
