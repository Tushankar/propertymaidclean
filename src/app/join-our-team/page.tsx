import { CheckCircle2, ShieldCheck, Star } from "lucide-react";
import { SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { StaffRegistrationForm } from "@/components/StaffRegistrationForm";
import { SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/join-our-team");

export default async function JoinOurTeamPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/join-our-team`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Join Our Cleaning Team | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Join Our Team", path: "/join-our-team" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <section className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/65 pt-14 pb-12 border-b border-border text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal mb-2">
            Staff Registration
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
            Join <SiteValue field="shortName" />
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed mb-6">
            Apply online to work with our friendly, <SiteValue field="ratingValue" />★-rated cleaning team
            across London and the Home Counties.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3.5 py-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
              Flexible Mon–Sun 8am–8pm
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3.5 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              DBS &amp; Right-to-Work Vetted
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3.5 py-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
              9 Areas Covered
            </span>
          </div>
        </div>
      </section>

      <section className="py-14 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaffRegistrationForm />
        </div>
      </section>
    </>
  );
}
