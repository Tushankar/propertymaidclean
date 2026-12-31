/** Overlay the editable business settings on the fixed `SITE` constants. */
import type { SiteSettingsModel } from "@/data/cms-schema";
import { SITE } from "@/data/site";

const tel = (value: string) => `tel:${value.replace(/\s+/g, "")}`;

export function toSiteConfig(s: SiteSettingsModel) {
  return {
    ...SITE,
    name: s.name,
    shortName: s.shortName,
    tagline: s.tagline,
    description: s.description,
    phone: s.phone,
    phoneHref: tel(s.phone),
    mobile: s.mobile,
    mobileHref: tel(s.mobile),
    whatsappNumber: s.whatsappNumber,
    whatsappHref: `https://wa.me/${s.whatsappNumber.replace(/\D/g, "")}`,
    email: s.email,
    emailHref: `mailto:${s.email}`,
    address: {
      ...SITE.address,
      street: s.addressStreet,
      locality: s.addressLocality,
      postalCode: s.addressPostcode,
    },
    hours: {
      ...SITE.hours,
      serviceDays: s.serviceDays,
      serviceTime: s.serviceTime,
      officeLine1: s.officeLine1,
      officeLine2: s.officeLine2,
    },
    rating: {
      ...SITE.rating,
      value: s.ratingValue,
      count: s.ratingCount,
      fiveStarCount: s.fiveStarCount,
    },
  };
}

export type SiteConfig = ReturnType<typeof toSiteConfig>;
