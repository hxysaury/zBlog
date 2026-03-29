import { getPublishedPosts } from "@/lib/content/posts";
import { SITE_URL } from "@/lib/site";

function escapeXml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function rfc822Date(isoDate: string) {
  return new Date(isoDate + (isoDate.length <= 10 ? "T12:00:00" : "")).toUTCString();
}

const CHANNEL_TITLE = "zBlog";
const CHANNEL_DESC = "基于 Markdown 的个人博客文章订阅";

export function buildRssXml() {
  const posts = getPublishedPosts();
  const lastBuild = posts[0]?.date ?? new Date().toISOString().slice(0, 10);

  const itemsXml = posts
    .map((post) => {
      const url = `${SITE_URL}/posts/${post.slug}`;
      const desc = escapeXml(post.summary ?? post.title);
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${rfc822Date(post.date)}</pubDate>
      <description>${desc}</description>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(CHANNEL_TITLE)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(CHANNEL_DESC)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${rfc822Date(lastBuild)}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;
}
