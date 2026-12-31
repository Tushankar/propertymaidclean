import { HomeView } from "@/components/views/HomeView";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/data/site";
import { toSiteConfig } from "@/lib/content/site-config";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { buildFaqSchema, buildOrganizationNode, buildWebsiteNode } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("/");

export default async function HomePage() {
  const content = await getPublicContent();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/#webpage`,
        url: SITE.url,
        name: `Professional Cleaning Services London | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildFaqSchema(
        content.faqs.map((f) => ({ question: f.question, answer: f.answer })),
        SITE.url
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <HomeView />
    </>
  );
}
