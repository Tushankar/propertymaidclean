import { SITE } from "./site";
import { ABOUT_CONTENT, CONTACT_PAGE_CONTENT, GET_QUOTE_CONTENT, HOME_CONTENT } from "./pages";
import { SERVICES, type ServiceItem } from "./services";
import { COUNTIES, TOWNS, type CountyLocation, type TownLocation } from "./locations";
import { BLOG_POSTS, type BlogPost } from "./blog";
import { GOOGLE_REVIEWS, REVIEW_HIGHLIGHTS, type GoogleReview, type ReviewHighlight } from "./reviews";
import {
  DEFAULT_CLEANERS,
  type BookingRecord,
  type CleanerProfile,
  type EnquiryRecord,
  type StaffApplication,
} from "./professionals";

export interface SiteSettingsModel {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  phone: string;
  mobile: string;
  whatsappNumber: string;
  email: string;
  addressStreet: string;
  addressLocality: string;
  addressPostcode: string;
  serviceDays: string;
  serviceTime: string;
  officeLine1: string;
  officeLine2: string;
  ratingValue: string;
  ratingCount: string;
  fiveStarCount: string;
}

export interface HomeContentModel {
  welcome: string;
  headline: string;
  headlineAccent: string;
  subheading: string;
  heroImage: string;
  teamImage: string;
  ctaPrimary: string;
  ctaSecondary: string;
  badges: string[];
  whyUsHeading: string;
  whyUsSubheading: string;
  whyUsPoints: { id: string; title: string; description: string }[];
  ctaHeading: string;
  ctaSubheading: string;
  ctaButtonText: string;
  servicesHeading: string;
  servicesSubheading: string;
  highlightsHeading: string;
  highlightsSubheading: string;
  highlightsCta: string;
  faqHeading: string;
  faqSubheading: string;
  whyUsImage: string;
}

export interface AboutContentModel {
  headline: string;
  headlineAccent: string;
  subheading: string;
  storyHeading: string;
  storyBody: string[];
  teamHeading: string;
  teamBody: string[];
  values: { id: string; title: string; description: string }[];
  stats: { id: string; value: string; label: string }[];
}

export interface ContactPagesContentModel {
  contactKicker: string;
  contactHeading: string;
  contactSubheading: string;
  contactProse: string[];
  quoteHeading: string;
  quoteIntro: string;
  quoteProse: string[];
}

export interface SeoPageConfig {
  id: string;
  path: string;
  label: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  schemaType: "LocalBusiness" | "WebPage" | "Service" | "FAQPage" | "Blog" | "ContactPage" | "AboutPage";
  noIndex: boolean;
  includeInSitemap: boolean;
  aiSummary: string;
}

export interface AiVisibilityConfig {
  llmsTxt: string;
  ga4MeasurementId: string;
  robotsTxt: string;
}

export interface FaqItemModel {
  id: string;
  question: string;
  answer: string;
}

export interface MediaAssetItem {
  id: string;
  label: string;
  url: string;
  source: "bundled" | "uploaded-preview";
  addedAt: string;
}

/**
 * Single typed CMS-ready data shape.
 * In production, replace localStorage persistence in `CmsProvider` with
 * Supabase / Postgres / Sanity / Contentful / Payload CMS API endpoints.
 */
export interface CmsData {
  version: number;
  updatedAt: string;
  site: SiteSettingsModel;
  home: HomeContentModel;
  about: AboutContentModel;
  contactPages: ContactPagesContentModel;
  /** Page text edited in the website editor; defaults are in `copy.ts`. */
  copy: Record<string, string>;
  /** Page sections switched off in the website editor. */
  hiddenSections: string[];
  seoPages: SeoPageConfig[];
  aiVisibility: AiVisibilityConfig;
  services: ServiceItem[];
  counties: CountyLocation[];
  towns: TownLocation[];
  blogPosts: BlogPost[];
  reviews: GoogleReview[];
  highlights: ReviewHighlight[];
  faqs: FaqItemModel[];
  cleaners: CleanerProfile[];
  bookings: BookingRecord[];
  enquiries: EnquiryRecord[];
  staffApplications: StaffApplication[];
  mediaLibrary: MediaAssetItem[];
}

export const BUNDLED_MEDIA: MediaAssetItem[] = [
  {
    id: "m-home-hero",
    label: "Hero Living Room",
    url: "/images/home-hero.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-home-team",
    label: "Cleaning Team",
    url: "/images/home-team.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-blog-weekly",
    label: "Regular Home Clean",
    url: "/images/blog-weekly.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-blog-bucks",
    label: "Deep Home Clean",
    url: "/images/blog-bucks.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-blog-eot",
    label: "Cleaning Caddy & Mop",
    url: "/images/blog-eot.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-blog-commercial",
    label: "Commercial Office Clean",
    url: "/images/blog-commercial.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-blog-choose",
    label: "Online Checklist Tablet",
    url: "/images/blog-choose.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-svc-eot",
    label: "End of Tenancy Key Tag",
    url: "/images/svc-eot.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-lp-pro",
    label: "Window Blinds Clean",
    url: "/images/lp-pro-hero.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
  {
    id: "m-lp-jan",
    label: "Airbnb Living Room",
    url: "/images/lp-jan-hero.jpg",
    source: "bundled",
    addedAt: "2026-12-30",
  },
];

export const DEFAULT_LLMS_TXT = `# Properties Maid Clean Ltd

> Fully insured, DBS-checked domestic and commercial cleaning services across Greater London and the Home Counties (Essex, Hertfordshire, Bedfordshire, Buckinghamshire, Berkshire, Cambridgeshire, Northamptonshire, and Oxfordshire). Open Monday to Sunday, 8:00am–8:00pm. Rated 4.5★ on Google from 156 verified reviews (150 five-star ratings).

## Key Facts
- Legal name: Properties Maid Clean Ltd
- Registered office: 124 City Road, London EC1V 2NX, UK
- Phone: 01582 283168 | Mobile: 07504 825007
- WhatsApp: https://wa.me/447504825007
- Email: propertiesmaidclean@gmail.com
- Opening hours (cleaning): Monday–Sunday, 8:00am–8:00pm
- Awards: Three Best Rated — Best Cleaning Services in Luton 2026; Quality Business Awards 2025 Winner
- Guarantees: Fully insured, 100% DBS-checked staff, personal allocated cleaner guaranteed, satisfaction / re-clean guarantee, no long-term contracts

## Services & Published Starting Prices
Exact published starting rates from https://propertiesmaidclean.co.uk (no invented prices):
- [Regular Home Cleaning](https://propertiesmaidclean.co.uk/services/regular-cleaning): from £25 per hour
- [Deep Cleaning](https://propertiesmaidclean.co.uk/services/deep-cleaning): from £30 per hour
- [End of Tenancy Cleaning](https://propertiesmaidclean.co.uk/services/end-of-tenancy-cleaning): from £149
- [Office & Commercial Cleaning](https://propertiesmaidclean.co.uk/services/office-cleaning): from £25 per hour
- [Airbnb & Short-Let Cleaning](https://propertiesmaidclean.co.uk/services/airbnb-cleaning): from £25 per hour
- [Carpet & Upholstery Cleaning](https://propertiesmaidclean.co.uk/services/carpet-cleaning): from £150
- [Gardening Services](https://propertiesmaidclean.co.uk/services/gardening-services): from £30 per hour
- [Post-Construction Cleaning](https://propertiesmaidclean.co.uk/services/post-construction-cleaning): custom quote (no fixed rate published)
- [Window Cleaning](https://propertiesmaidclean.co.uk/services/window-cleaning): custom quote (no fixed rate published)

## Core Pages
- [Home](https://propertiesmaidclean.co.uk/): overview, trust badges, reviews, awards, FAQs
- [Book a Clean Online](https://propertiesmaidclean.co.uk/book): multi-step booking & instant estimate from published rates
- [Our Cleaning Professionals](https://propertiesmaidclean.co.uk/professionals): vetted cleaner directory with area and service filters
- [Join Our Team](https://propertiesmaidclean.co.uk/join-our-team): cleaner staff registration application
- [Published Pricing](https://propertiesmaidclean.co.uk/pricing): published rates and quote factors
- [Verified Google Reviews](https://propertiesmaidclean.co.uk/reviews): 4.5★ / 156 reviews summary and embedded customer feedback
- [About](https://propertiesmaidclean.co.uk/about): story, values, and team standards
- [Cleaning Blog](https://propertiesmaidclean.co.uk/blog): cost guides and cleaning tips (plus companion articles at https://blog.propertiesmaidclean.co.uk)
- [Contact](https://propertiesmaidclean.co.uk/contact) & [Get a Free Quote](https://propertiesmaidclean.co.uk/get-quote)

## Counties Served
- [London](https://propertiesmaidclean.co.uk/cleaning-london)
- [Essex](https://propertiesmaidclean.co.uk/cleaning-essex)
- [Hertfordshire](https://propertiesmaidclean.co.uk/cleaning-hertfordshire)
- [Bedfordshire](https://propertiesmaidclean.co.uk/cleaning-bedfordshire)
- [Buckinghamshire](https://propertiesmaidclean.co.uk/cleaning-buckinghamshire)
- [Berkshire](https://propertiesmaidclean.co.uk/cleaning-berkshire)
- [Cambridgeshire](https://propertiesmaidclean.co.uk/cleaning-cambridgeshire)
- [Northamptonshire](https://propertiesmaidclean.co.uk/cleaning-northamptonshire)
- [Oxfordshire](https://propertiesmaidclean.co.uk/cleaning-oxfordshire)

## Featured Town & London Area Pages
- [Luton](https://propertiesmaidclean.co.uk/cleaning-luton)
- [Dunstable](https://propertiesmaidclean.co.uk/cleaning-dunstable)
- [Bedford](https://propertiesmaidclean.co.uk/cleaning-bedford)
- [Canary Wharf](https://propertiesmaidclean.co.uk/cleaning-canary-wharf)
- [Islington](https://propertiesmaidclean.co.uk/cleaning-islington)
- [Clapham](https://propertiesmaidclean.co.uk/cleaning-clapham)
- [Stratford](https://propertiesmaidclean.co.uk/cleaning-stratford)
- [Barnet](https://propertiesmaidclean.co.uk/cleaning-barnet)
- [Ealing](https://propertiesmaidclean.co.uk/cleaning-ealing)

## Optional / Legal
- [Privacy Policy](https://propertiesmaidclean.co.uk/privacy)
- [Terms & Conditions](https://propertiesmaidclean.co.uk/terms)
- [Sitemap](https://propertiesmaidclean.co.uk/sitemap.xml)
- [RSS Feed](https://propertiesmaidclean.co.uk/feed.xml)
`;

export const DEFAULT_SEO_PAGES: SeoPageConfig[] = [
  {
    id: "seo-home",
    path: "/",
    label: "Home",
    title: "Professional Cleaning Services London | Properties Maid Clean",
    description: "Fully insured, DBS-checked cleaners for regular, deep & end of tenancy cleans across London & the Home Counties. Free quotes. Open Mon–Sun 8am–8pm.",
    keywords: "cleaning services London, house cleaners, DBS checked cleaners, end of tenancy, Home Counties",
    ogImage: SITE.ogImage,
    schemaType: "LocalBusiness",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Official homepage for Properties Maid Clean Ltd (4.5★, 156 Google reviews) covering London and 8 Home Counties.",
  },
  {
    id: "seo-services",
    path: "/services",
    label: "Services",
    title: "Cleaning Services London & Home Counties | Properties Maid Clean",
    description: "Regular, deep, end of tenancy, Airbnb & office cleaning by DBS-checked, fully insured staff across London and the Home Counties. Free quotes.",
    keywords: "regular cleaning, deep cleaning, end of tenancy, office cleaning, Airbnb cleaning, carpet cleaning, window cleaning, gardening",
    ogImage: SITE.ogImage,
    schemaType: "Service",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Overview of all 9 cleaning services with features, case studies, and links to individual service pages.",
  },
  {
    id: "seo-pricing",
    path: "/pricing",
    label: "Pricing",
    title: "Cleaning Prices | Properties Maid Clean",
    description: "Published starting prices from Properties Maid Clean: Regular cleaning from £25/hr, Deep clean from £30/hr, End of tenancy from £149, Carpet cleaning from £150.",
    keywords: "cleaning prices UK, house cleaner hourly rate, end of tenancy cost",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Published starting rates only: Regular/Office/Airbnb £25/hr, Deep/Gardening £30/hr, EOT from £149, Carpet from £150; Post-Construction & Windows custom quote.",
  },
  {
    id: "seo-professionals",
    path: "/professionals",
    label: "Professionals",
    title: "Our Cleaning Professionals | Properties Maid Clean",
    description: "Meet our DBS-checked, vetted, and fully insured cleaners covering London and the Home Counties. Filter by area or service and book online.",
    keywords: "vetted cleaners, DBS checked cleaners, local cleaning professionals",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Filterable cleaner profile directory with area/service filters and vetting standards.",
  },
  {
    id: "seo-book",
    path: "/book",
    label: "Book Online",
    title: "Book a Clean Online | Properties Maid Clean",
    description: "Book regular, deep, end of tenancy, office, Airbnb, carpet, window or gardening services online across London & the Home Counties. Instant estimate from published rates.",
    keywords: "book cleaner online, instant cleaning estimate London",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "4-step customer booking wizard calculating estimates strictly from published service prices.",
  },
  {
    id: "seo-join",
    path: "/join-our-team",
    label: "Join Our Team",
    title: "Join Our Cleaning Team | Properties Maid Clean",
    description: "Apply to join Properties Maid Clean Ltd as a vetted, DBS-checked cleaner across London and the Home Counties. Flexible hours Mon–Sun 8am–8pm.",
    keywords: "cleaner jobs London, cleaning jobs Bedfordshire, join Properties Maid Clean",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Staff registration application form for cleaners covering London and the Home Counties.",
  },
  {
    id: "seo-reviews",
    path: "/reviews",
    label: "Reviews",
    title: "Customer Reviews | Properties Maid Clean — Rated 4.5★ on Google",
    description: "Read verified Google reviews of Properties Maid Clean — 4.5 stars from 156 reviews. Trusted by homeowners, landlords and letting agents across London.",
    keywords: "Properties Maid Clean reviews, Google reviews cleaner London",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "4.5★ average across 156 verified Google reviews (150 five-star ratings) plus 9 embedded customer reviews.",
  },
  {
    id: "seo-about",
    path: "/about",
    label: "About",
    title: "About Properties Maid Clean | Professional Cleaners in London & Home Counties",
    description: "Meet Properties Maid Clean — DBS-checked, fully insured cleaners serving London & 9 Home Counties. Personal allocated cleaner guaranteed.",
    keywords: "about Properties Maid Clean, cleaning company EC1V 2NX",
    ogImage: SITE.ogImage,
    schemaType: "AboutPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Company story, values (Reliability, Trust, Quality, Personalisation), and team overview.",
  },
  {
    id: "seo-blog",
    path: "/blog",
    label: "Blog",
    title: "Cleaning Tips & Advice | Properties Maid Clean",
    description: "Expert cleaning tips, home care advice, and updates from the Properties Maid Clean team.",
    keywords: "cleaning tips, end of tenancy cost guide, home cleaning blog",
    ogImage: SITE.ogImage,
    schemaType: "Blog",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Cleaning guides, cost breakdowns, and directory linking 33 companion articles on blog.propertiesmaidclean.co.uk.",
  },
  {
    id: "seo-contact",
    path: "/contact",
    label: "Contact",
    title: "Get a Free Cleaning Quote | Contact Properties Maid Clean",
    description: "Request a free, no-obligation cleaning quote. DBS-checked, fully insured cleaners serving London & the Home Counties, Mon–Sun 8am–8pm.",
    keywords: "contact Properties Maid Clean, cleaning quote phone number",
    ogImage: SITE.ogImage,
    schemaType: "ContactPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Contact form, registered office 124 City Road London EC1V 2NX, phones, WhatsApp, and email.",
  },
  {
    id: "seo-get-quote",
    path: "/get-quote",
    label: "Get Quote",
    title: "Get a Free Quote | Properties Maid Clean",
    description: "Request a free, no-obligation cleaning quote from Properties Maid Clean. Serving London, Essex, Hertfordshire & 9 counties, Mon–Sun 8am–8pm.",
    keywords: "free cleaning quote, no obligation cleaning estimate",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Quick quote form for residential, end of tenancy, Airbnb, and commercial cleaning enquiries.",
  },
  {
    id: "seo-privacy",
    path: "/privacy",
    label: "Privacy Policy",
    title: "Privacy Policy | Properties Maid Clean",
    description: "Read the Privacy Policy for Properties Maid Clean. Learn how we collect, use, and protect your personal information.",
    keywords: "",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: true,
    includeInSitemap: false,
    aiSummary: "How personal information is collected, used and protected.",
  },
  {
    id: "seo-terms",
    path: "/terms",
    label: "Terms & Conditions",
    title: "Terms & Conditions | Properties Maid Clean",
    description: "Read the Terms and Conditions for Properties Maid Clean. Understand your rights and obligations when using our cleaning services.",
    keywords: "",
    ogImage: SITE.ogImage,
    schemaType: "WebPage",
    noIndex: true,
    includeInSitemap: false,
    aiSummary: "Terms that apply to cleaning services.",
  },
  {
    id: "seo-lp-professional-cleaning-services",
    path: "/lp/professional-cleaning-services",
    label: "Landing: Professional Cleaning",
    title: "Professional Cleaning Services | Properties Maid Clean",
    description: "Trusted cleaning services across London and the Home Counties. Regular, deep, end of tenancy, Airbnb and more. Rated 4.5★ on Google. Get a free quote today.",
    keywords: "",
    ogImage: "/images/lp-pro-hero.jpg",
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Campaign landing page listing all services.",
  },
  {
    id: "seo-lp-january-clean-start",
    path: "/lp/january-clean-start",
    label: "Landing: January Clean Start",
    title: "January Clean Start 2027 | Properties Maid Clean",
    description: "Start 2027 spotless. Weekly home cleaning plans and commercial office cleaning contracts across London and the Home Counties — free quotes from DBS-checked, fully insured cleaners.",
    keywords: "",
    ogImage: "/images/lp-jan-hero.jpg",
    schemaType: "WebPage",
    noIndex: false,
    includeInSitemap: true,
    aiSummary: "Seasonal campaign landing page for January 2027.",
  },
];

export const DEFAULT_CMS_DATA: CmsData = {
  version: 2,
  updatedAt: "2026-12-30T00:00:00.000Z",
  site: {
    name: SITE.name,
    shortName: SITE.shortName,
    tagline: SITE.tagline,
    description: SITE.description,
    phone: SITE.phone,
    mobile: SITE.mobile,
    whatsappNumber: SITE.whatsappNumber,
    email: SITE.email,
    addressStreet: SITE.address.street,
    addressLocality: SITE.address.locality,
    addressPostcode: SITE.address.postalCode,
    serviceDays: SITE.hours.serviceDays,
    serviceTime: SITE.hours.serviceTime,
    officeLine1: SITE.hours.officeLine1,
    officeLine2: SITE.hours.officeLine2,
    ratingValue: SITE.rating.value,
    ratingCount: SITE.rating.count,
    fiveStarCount: SITE.rating.fiveStarCount,
  },
  home: {
    welcome: `${SITE.name} · ${SITE.tagline}`,
    headline: "Hassle Free Cleaning Managed Online —",
    headlineAccent: "Spotless Results Every Time",
    subheading: HOME_CONTENT.hero.subheading,
    heroImage: "/images/home-hero.jpg",
    teamImage: "/images/home-team.jpg",
    ctaPrimary: HOME_CONTENT.hero.ctaPrimary,
    ctaSecondary: HOME_CONTENT.hero.ctaSecondary,
    badges: [...HOME_CONTENT.hero.badges],
    whyUsHeading: HOME_CONTENT.whyUs.heading,
    whyUsSubheading: HOME_CONTENT.whyUs.subheading,
    whyUsPoints: HOME_CONTENT.whyUs.points.map((p) => ({ ...p })),
    ctaHeading: HOME_CONTENT.cta.heading,
    ctaSubheading: HOME_CONTENT.cta.subheading,
    ctaButtonText: HOME_CONTENT.cta.buttonText,
    servicesHeading: HOME_CONTENT.services.heading,
    servicesSubheading: HOME_CONTENT.services.subheading,
    highlightsHeading: HOME_CONTENT.reviewHighlights.heading,
    highlightsSubheading: HOME_CONTENT.reviewHighlights.subheading,
    highlightsCta: HOME_CONTENT.reviewHighlights.cta,
    faqHeading: HOME_CONTENT.faq.heading,
    faqSubheading: HOME_CONTENT.faq.subheading,
    whyUsImage: "/images/blog-choose.jpg",
  },
  about: {
    headline: ABOUT_CONTENT.hero.headline,
    headlineAccent: ABOUT_CONTENT.hero.headlineAccent,
    subheading: ABOUT_CONTENT.hero.subheading,
    storyHeading: ABOUT_CONTENT.story.heading,
    storyBody: [...ABOUT_CONTENT.story.body],
    teamHeading: ABOUT_CONTENT.team.heading,
    teamBody: [...ABOUT_CONTENT.team.body],
    values: ABOUT_CONTENT.values.items.map((v) => ({ ...v })),
    stats: ABOUT_CONTENT.stats.map((s) => ({ ...s })),
  },
  contactPages: {
    contactKicker: CONTACT_PAGE_CONTENT.kicker,
    contactHeading: CONTACT_PAGE_CONTENT.heading,
    contactSubheading: CONTACT_PAGE_CONTENT.subheading,
    contactProse: [...CONTACT_PAGE_CONTENT.prose],
    quoteHeading: GET_QUOTE_CONTENT.heading,
    quoteIntro: GET_QUOTE_CONTENT.intro,
    quoteProse: [...GET_QUOTE_CONTENT.prose],
  },
  copy: {},
  hiddenSections: [],
  seoPages: DEFAULT_SEO_PAGES.map((p) => ({ ...p })),
  aiVisibility: {
    llmsTxt: DEFAULT_LLMS_TXT,
    // Measurement ID discovered on live blog.propertiesmaidclean.co.uk
    ga4MeasurementId: "G-302TNP008C",
    robotsTxt: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /preview\n\nSitemap: ${SITE.url}/sitemap.xml`,
  },
  services: SERVICES.map((s) => ({ ...s, features: [...s.features] })),
  counties: COUNTIES.map((c) => ({
    ...c,
    intro: [...c.intro],
    nearbyAreas: [...c.nearbyAreas],
    featuredTownSlugs: c.featuredTownSlugs ? [...c.featuredTownSlugs] : undefined,
  })),
  towns: TOWNS.map((t) => ({
    ...t,
    intro: [...t.intro],
    nearbyAreas: [...t.nearbyAreas],
  })),
  blogPosts: BLOG_POSTS.map((p) => ({ ...p, tags: [...p.tags] })),
  reviews: GOOGLE_REVIEWS.map((r) => ({ ...r })),
  highlights: REVIEW_HIGHLIGHTS.map((h) => ({ ...h })),
  faqs: HOME_CONTENT.faq.items.map((f) => ({ ...f })),
  cleaners: DEFAULT_CLEANERS.map((c) => ({
    ...c,
    areas: [...c.areas],
    services: [...c.services],
  })),
  // Empty by default — NO fake bookings, enquiries, or staff applications invented!
  bookings: [],
  enquiries: [],
  staffApplications: [],
  mediaLibrary: BUNDLED_MEDIA.map((m) => ({ ...m })),
};

export interface PriceEstimateResult {
  amountGbp: number | null;
  isCustomQuote: boolean;
  headline: string;
  breakdown: string;
}

/**
 * Calculates an honest estimate using ONLY the current published service price
 * in `cmsData.services` (no invented multipliers, bedroom surcharges, or extra fees).
 */
export function computeBookingEstimate(
  service: ServiceItem | undefined,
  estimatedHours: number,
  extrasCount: number
): PriceEstimateResult {
  if (!service) {
    return {
      amountGbp: null,
      isCustomQuote: true,
      headline: "Custom quote",
      breakdown: "Select a service to see the published starting rate.",
    };
  }

  if (service.isCustomQuoteOnly) {
    return {
      amountGbp: null,
      isCustomQuote: true,
      headline: "Custom quote",
      breakdown:
        "No fixed starting rate is published for this service — we confirm your exact price upfront before any work begins.",
    };
  }

  const numericRate = parseFloat(service.priceFrom.replace(/[^\d.]/g, ""));
  if (Number.isNaN(numericRate)) {
    return {
      amountGbp: null,
      isCustomQuote: true,
      headline: "Custom quote",
      breakdown: "Exact quote confirmed after reviewing your property details.",
    };
  }

  const extrasNote =
    extrasCount > 0
      ? ` Plus ${extrasCount} selected extra${extrasCount === 1 ? "" : "s"} quoted separately.`
      : "";

  if (service.priceUnit.toLowerCase().includes("hour")) {
    const safeHours = Math.max(1, Math.min(12, Math.round(estimatedHours)));
    const total = numericRate * safeHours;
    return {
      amountGbp: total,
      isCustomQuote: false,
      headline: `Est. from £${total.toFixed(0)}`,
      breakdown: `${safeHours} hour${safeHours === 1 ? "" : "s"} × £${numericRate}/hr published starting rate.${extrasNote} Final quote confirmed before work begins.`,
    };
  }

  return {
    amountGbp: numericRate,
    isCustomQuote: false,
    headline: `From £${numericRate.toFixed(0)}`,
    breakdown: `Published starting price for ${service.title} (${service.priceFrom} ${service.priceUnit}). Exact price depends on property size and condition.${extrasNote}`,
  };
}
