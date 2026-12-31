"use client";

/** Business details as edited in /admin, for use anywhere on the public site. */

import { useMemo, useSyncExternalStore, type AnchorHTMLAttributes } from "react";
import { toSiteConfig, type SiteConfig } from "@/lib/content/site-config";
import { useCms } from "./CmsProvider";

export function useSite(): SiteConfig {
  const { data } = useCms();
  return useMemo(() => toSiteConfig(data.site), [data.site]);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

const FIELDS = {
  name: (s: SiteConfig) => s.name,
  shortName: (s: SiteConfig) => s.shortName,
  phone: (s: SiteConfig) => s.phone,
  mobile: (s: SiteConfig) => s.mobile,
  email: (s: SiteConfig) => s.email,
  ratingValue: (s: SiteConfig) => s.rating.value,
  ratingCount: (s: SiteConfig) => s.rating.count,
  fiveStarCount: (s: SiteConfig) => s.rating.fiveStarCount,
  street: (s: SiteConfig) => s.address.street,
  locality: (s: SiteConfig) => s.address.locality,
  postalCode: (s: SiteConfig) => s.address.postalCode,
  serviceDays: (s: SiteConfig) => s.hours.serviceDays,
  serviceTime: (s: SiteConfig) => s.hours.serviceTime,
  officeLine1: (s: SiteConfig) => s.hours.officeLine1,
  officeLine2: (s: SiteConfig) => s.hours.officeLine2,
} as const;

export function SiteValue({ field }: { field: keyof typeof FIELDS }) {
  return <>{FIELDS[field](useSite())}</>;
}

export function SiteLink({
  to,
  ...props
}: { to: "phone" | "mobile" | "whatsapp" | "email" } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const site = useSite();
  const href = {
    phone: site.phoneHref,
    mobile: site.mobileHref,
    whatsapp: site.whatsappHref,
    email: site.emailHref,
  }[to];
  return <a {...props} href={href} />;
}
