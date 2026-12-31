import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { BlogPostView } from "@/components/views/BlogPostView";
import { SITE } from "@/data/site";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildPageMetadata,
  buildWebsiteNode,
} from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { blogPosts } = await getPublicContent();
  return blogPosts.map((p) => ({ slug: p.slug }));
}

async function findPost(params: Props["params"]) {
  const { slug } = await params;
  const content = await getPublicContent();
  return { content, post: content.blogPosts.find((p) => p.slug === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await findPost(params);
  if (!post) return {};

  return buildPageMetadata({
    title: post.seoTitle,
    description: post.seoDescription,
    path: `/blog/${post.slug}`,
    ogType: "article",
    image: post.featuredImage,
    noIndex: !post.published,
    absoluteTitle: true,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { content, post } = await findPost(params);
  if (!post) notFound();

  const url = `${SITE.url}/blog/${post.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      buildArticleSchema(post),
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ],
        url
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <BlogPostView slug={post.slug} />
    </>
  );
}
