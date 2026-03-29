import type { Metadata } from "next";

import { MainContent } from "@/components/main-content";
import { Navbar } from "@/components/navbar";
import { SiteSearchDialog } from "@/components/site-search-dialog";
import { SiteSearchProvider } from "@/components/site-search-context";
import { ThemeProvider } from "@/components/theme-provider";
import { getPublishedPostListItems } from "@/lib/content/posts";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "zBlog",
    template: "%s | zBlog",
  },
  description: "zBlog - 基于 Markdown 的个人博客站点",
  alternates: {
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const searchPosts = getPublishedPostListItems();

  return (
    <html lang="zh-CN" className="h-full" suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="zblog-theme" disableTransitionOnChange>
          <SiteSearchProvider posts={searchPosts}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:text-foreground focus:shadow-sm"
          >
            跳到正文
          </a>
          <Navbar />
          <SiteSearchDialog />
          <MainContent>{children}</MainContent>
          </SiteSearchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
