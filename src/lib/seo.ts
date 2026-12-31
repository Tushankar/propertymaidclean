import type { Metadata } from "next";
import { COUNTY_LINKS, SITE } from "@/data/site";
import { SERVICES, type ServiceItem } from "@/data/services";
import type { SiteConfig } from "@/lib/content/site-config";
import type { BlogPost } from "@/data/blog";

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
  ogType = "website",
  image = SITE.ogImage,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  ogType?: "website" | "article";
  image?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const canonicalUrl = `${SITE.url}${path === "/" ? "" : path}`;
  const ogImageUrl = image.startsWith("http") ? image : `${SITE.url}${image}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title,
      description,
      type: ogType,
      url: canonicalUrl,
      siteName: SITE.name,
      locale: "en_GB",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export function buildOrganizationNode(site: SiteConfig = SITE, services: ServiceItem[] = SERVICES) {
  return {
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": `${SITE.url}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    url: SITE.url,
    description: site.description,
    telephone: site.phone,
    email: site.email,
    image: `${SITE.url}${SITE.ogImage}`,
    priceRange: SITE.priceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: SITE.address.region,
      postalCode: site.address.postalCode,
      addressCountry: SITE.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "20:00",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: site.rating.value,
      reviewCount: site.rating.count,
      bestRating: SITE.rating.bestRating,
      worstRating: SITE.rating.worstRating,
    },
    areaServed: COUNTY_LINKS.map((c) => ({
      "@type": "AdministrativeArea",
      name: c.name === "London" ? "Greater London" : c.name,
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Cleaning Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: s.title,
          url: `${SITE.url}/services/${s.slug}`,
        },
      })),
    },
    sameAs: [
      SITE.social.facebook,
      SITE.social.facebookAlt,
      SITE.social.instagram,
      SITE.googleMapsUrl,
      SITE.googlePlaceUrl,
    ],
  };
}

export function buildWebsiteNode() {
  return {
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.name,
    inLanguage: "en-GB",
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export function buildFaqSchema(items: { question: string; answer: string }[], idUrl: string) {
  return {
    "@type": "FAQPage",
    "@id": `${idUrl}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  crumbs: { name: string; path: string }[],
  idUrl: string
) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${idUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE.url}${crumb.path === "/" ? "" : crumb.path}`,
    })),
  };
}

export function buildServiceSchema(service: ServiceItem) {
  const url = `${SITE.url}/services/${service.slug}`;
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.title,
    serviceType: service.serviceType,
    description: service.description,
    url,
    provider: { "@id": `${SITE.url}/#organization` },
    areaServed: COUNTY_LINKS.map((c) => ({
      "@type": "AdministrativeArea",
      name: c.name === "London" ? "Greater London" : c.name,
    })),
    ...(service.isCustomQuoteOnly
      ? {}
      : {
          offers: {
            "@type": "Offer",
            priceCurrency: "GBP",
            price: service.priceFrom.replace(/[^\d.]/g, ""),
            description: `${service.priceFrom} ${service.priceUnit}`,
            url: `${SITE.url}/get-quote?service=${service.slug}`,
          },
        }),
  };
}

export function buildArticleSchema(post: BlogPost) {
  const url = `${SITE.url}/blog/${post.slug}`;
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.seoDescription,
    image: `${SITE.url}${post.featuredImage}`,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE.url,
    },
    publisher: { "@id": `${SITE.url}/#organization` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: post.tags.join(", "),
  };
}
