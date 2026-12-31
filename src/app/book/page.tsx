import { Suspense } from "react";
import { CheckCircle2, ShieldCheck, Star } from "lucide-react";
import { SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { BookingWizard } from "@/components/BookingWizard";
import { SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/book");

export default async function BookPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/book`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Book a Clean Online | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Book Online", path: "/book" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <section className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/55 pt-8 pb-7 border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1.5">
              Online Booking
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Book Your Clean in Minutes
            </h1>
            <p className="text-sm sm:text-base text-muted mt-1.5 max-w-2xl">
              Customise your home, pick a time slot and cleaner, and see your instant
              estimate from our published rates.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2 text-xs font-semibold text-foreground shrink-0">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3 py-1.5 shadow-2xs">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
              <SiteValue field="ratingValue" />★ (<SiteValue field="ratingCount" />)
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3 py-1.5 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
              DBS-Checked
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3 py-1.5 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
              No payment today
            </li>
          </ul>
        </div>
      </section>

      <section className="py-8 sm:py-10 bg-surface min-h-[70vh]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-3xl bg-white border border-border p-12 text-center text-sm text-muted">
                Loading booking flow…
              </div>
            }
          >
            <BookingWizard />
          </Suspense>
        </div>
      </section>
    </>
  );
}
