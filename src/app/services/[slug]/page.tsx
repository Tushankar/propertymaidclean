import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ServiceDetailView } from "@/components/views/ServiceDetailView";
import { SITE } from "@/data/site";
import { DEFAULT_CMS_DATA } from "@/data/cms-schema";
import { getPublicContent } from "@/lib/content/repository";
import { serviceFaqs } from "@/lib/content/service-faqs";
import { toSiteConfig } from "@/lib/content/site-config";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationNode,
  buildPageMetadata,
  buildServiceSchema,
  buildWebsiteNode,
} from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Built-in pages are prepared at build time; ones added in the admin render on first visit.
export function generateStaticParams() {
  return DEFAULT_CMS_DATA.services.map((s) => ({ slug: s.slug }));
}

async function findService(params: Props["params"]) {
  const { slug } = await params;
  const content = await getPublicContent();
  return { content, service: content.services.find((s) => s.slug === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service } = await findService(params);
  if (!service) return {};

  return buildPageMetadata({
    title: service.seoTitle || `${service.title} | ${SITE.shortName}`,
    description: service.seoDescription || `${service.description} Serving London & the Home Counties. Mon–Sun 8am–8pm.`,
    path: `/services/${service.slug}`,
    image: service.image,
    absoluteTitle: true,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { content, service } = await findService(params);
  if (!service) notFound();

  const url = `${SITE.url}/services/${service.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      buildServiceSchema(service),
      buildFaqSchema(serviceFaqs(service), url),
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ],
        url
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <ServiceDetailView slug={service.slug} />
    </>
  );
}
