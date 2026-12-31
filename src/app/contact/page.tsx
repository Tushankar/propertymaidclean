import Link from "next/link";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { CONTACT_PAGE_CONTENT } from "@/data/pages";
import { COUNTY_LINKS, SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Section, T } from "@/components/cms/Editable";
import { ContactForm } from "@/components/ContactForm";
import { LiveContactHero, LiveContactProse } from "@/components/CmsSyncedSections";
import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/contact");

export default async function ContactPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/contact`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "ContactPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Get a Free Cleaning Quote | Contact ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="contact.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-12 border-b border-border text-center">
        <LiveContactHero />
      </Section>

      <Section cms="contact.intro" className="py-10 bg-white border-b border-border">
        <LiveContactProse />
      </Section>

      <Section cms="contact.form" className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-9 shadow-sm">
              <h2 className="text-2xl font-bold text-foreground mb-1">
                <T path="copy.contact.form.heading" />
              </h2>
              <p className="text-sm text-muted mb-6">
                <T path="copy.contact.form.subheading" />
              </p>
              <ContactForm />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-7 shadow-xs">
              <h2 className="text-lg font-bold text-foreground mb-5"><T path="copy.contact.details.heading" /></h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary mt-0.5">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-light mb-0.5">Phone</p>
                    <SiteLink to="phone"
                      
                      className="block text-sm font-semibold text-foreground hover:text-primary"
                    >
                      <SiteValue field="phone" />
                    </SiteLink>
                    <SiteLink to="mobile"
                      
                      className="block text-sm text-muted hover:text-primary"
                    >
                      <SiteValue field="mobile" />
                    </SiteLink>
                    <SiteLink to="whatsapp"
                      
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-1 text-sm font-semibold text-whatsapp hover:underline"
                    >
                      Message on WhatsApp →
                    </SiteLink>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary mt-0.5">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-light mb-0.5">Email</p>
                    <SiteLink to="email"
                      
                      className="text-sm font-semibold text-foreground hover:text-primary break-all"
                    >
                      <SiteValue field="email" />
                    </SiteLink>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary mt-0.5">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-light mb-0.5">Registered Address</p>
                    <p className="text-sm font-semibold text-foreground">
                      <SiteValue field="street" />
                    </p>
                    <p className="text-sm text-muted">
                      <SiteValue field="locality" /> <SiteValue field="postalCode" />, {SITE.address.countryLabel}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary mt-0.5">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-light mb-0.5">Hours</p>
                    <p className="text-sm font-semibold text-foreground">
                      Cleaning: <SiteValue field="serviceDays" />, <SiteValue field="serviceTime" />
                    </p>
                    <p className="text-xs text-muted mt-1">
                      <T path="copy.contact.details.officeLabel" /> <SiteValue field="officeLine1" /> ·{" "}
                      <SiteValue field="officeLine2" />
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
                <T path="copy.contact.details.areas" />
              </h2>
              <ul className="grid grid-cols-2 gap-2">
                {COUNTY_LINKS.map((county) => (
                  <li key={county.slug} className="flex items-center gap-2 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                    <Link
                      href={county.href}
                      className="text-foreground/85 hover:text-primary transition-colors"
                    >
                      {county.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-primary/20 bg-surface-blush p-6">
              <h2 className="text-sm font-bold text-foreground mb-3"><T path="copy.contact.whyus.heading" /></h2>
              <ul className="space-y-2">
                {CONTACT_PAGE_CONTENT.whyUsPoints.map((pt, i) => (
                  <li key={pt} className="flex items-start gap-2 text-sm text-foreground/85">
                    <CheckCircle2
                      className="w-4 h-4 text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span><T path={`copy.contact.whyus.point.${i + 1}`} /></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
