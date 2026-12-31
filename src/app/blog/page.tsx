import Link from "next/link";
import { getAllPosts } from "@/data/blog";
import { SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Section, T } from "@/components/cms/Editable";
import { BlogExplorer } from "@/components/BlogExplorer";
import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/blog");

export default async function BlogPage() {
  const content = await getPublicContent();
  const posts = getAllPosts();
  const pageUrl = `${SITE.url}/blog`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "Blog",
        "@id": `${pageUrl}#blog`,
        url: pageUrl,
        name: `Cleaning Tips & Advice | ${SITE.shortName}`,
        publisher: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="blog.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-14 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            <T path="copy.blog.hero.kicker" />
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
            <T path="copy.blog.hero.heading" />
          </h1>
          <p className="text-base sm:text-xl text-muted leading-relaxed">
            <T path="copy.blog.hero.subheading" />
          </p>
        </div>
      </Section>

      <Section cms="blog.intro" className="py-10 bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-base text-foreground/85 leading-relaxed">
          <p>
            <T path="copy.blog.intro.1" />
          </p>
          <p>
            <T path="copy.blog.intro.2" />{" "}
            <T path="copy.blog.intro.3" />{" "}
            <Link href="/get-quote" className="font-semibold text-primary hover:underline">
              <T path="copy.blog.intro.link" />
            </Link>{" "}
            <T path="copy.blog.intro.4" />{" "}
            <SiteLink to="phone"  className="font-semibold text-primary hover:underline">
              <SiteValue field="phone" />
            </SiteLink>
            .
          </p>
        </div>
      </Section>

      <Section cms="blog.posts" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BlogExplorer posts={posts} />
        </div>
      </Section>
    </>
  );
}
