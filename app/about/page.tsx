import type { Metadata } from "next";

import { MarkdownRenderer } from "@/components/markdown-renderer";
import { getMarkdownPageContent } from "@/lib/content/pages";

const aboutPage = getMarkdownPageContent("content/pages/about.md");

export const metadata: Metadata = {
  title: aboutPage.title,
  description: aboutPage.description ?? "关于 zBlog",
};

export default function AboutPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{aboutPage.title}</h1>
      <MarkdownRenderer markdown={aboutPage.content} />
    </section>
  );
}
