import { SITE } from "@/data/site";
import { getPublicContent } from "@/lib/content/repository";

export const dynamic = "force-static";
export const revalidate = 300;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS of published articles, so new posts appear without a deploy. */
export async function GET() {
  const { blogPosts } = await getPublicContent();
  const items = blogPosts
    .filter((post) => post.published)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((post) => {
      const url = `${SITE.url}/blog/${post.slug}`;
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <description>${escape(post.excerpt)}</description>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <guid isPermaLink="true">${url}</guid>
    </item>`;
    });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Properties Maid Clean - Blog</title>
    <link>${SITE.url}</link>
    <description>Expert cleaning tips, home care advice, and updates from the Properties Maid Clean team</description>
    <language>en-GB</language>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
