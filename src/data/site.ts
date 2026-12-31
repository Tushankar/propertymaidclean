export const SITE = {
  name: "Properties Maid Clean Ltd",
  shortName: "Properties Maid Clean",
  url: "https://propertiesmaidclean.co.uk",
  foundedLabel: "Since 2015",
  tagline: "Your Local, Top-Rated Cleaning Experts",
  description:
    "Fully insured, DBS-checked cleaners for regular, deep & end of tenancy cleans across London & the Home Counties. Free quotes. Open Mon–Sun 8am–8pm.",
  phone: "01582 283168",
  phoneHref: "tel:01582283168",
  mobile: "07504 825007",
  mobileHref: "tel:07504825007",
  whatsappNumber: "447504825007",
  whatsappHref: "https://wa.me/447504825007",
  email: "propertiesmaidclean@gmail.com",
  emailHref: "mailto:propertiesmaidclean@gmail.com",
  address: {
    street: "124 City Road",
    locality: "London",
    region: "London",
    postalCode: "EC1V 2NX",
    country: "GB",
    countryLabel: "UK",
    singleLine: "124 City Road, London EC1V 2NX, UK",
  },
  geo: {
    latitude: 51.5265,
    longitude: -0.0876,
  },
  hours: {
    serviceDays: "Monday – Sunday",
    serviceTime: "8:00am – 8:00pm",
    serviceCompact: "Mon–Sun, 8am–8pm",
    officeLine1: "Mon–Fri: 9am – 5pm",
    officeLine2: "Sat–Sun: By appointment",
  },
  rating: {
    value: "4.5",
    numeric: 4.5,
    count: "156",
    countNumeric: 156,
    fiveStarCount: "150",
    bestRating: "5",
    worstRating: "1",
  },
  priceRange: "££",
  googleMapsUrl: "https://maps.google.com/maps?cid=14740274435889361195",
  googlePlaceUrl: "https://www.google.com/maps/place/?q=place_id:ChIJZZKxinGKdkgRK_H0ioD5j8w",
  blogSubdomainUrl: "https://blog.propertiesmaidclean.co.uk",
  jobberEmbedUrl:
    "https://clienthub.getjobber.com/client_hubs/7b9f8bb4-a171-4a8f-837a-636ca445deb2/public/work_request/embedded_work_request_form?form_id=163077",
  social: {
    facebook: "https://www.facebook.com/propertiesmaidclean",
    facebookAlt: "https://www.facebook.com/997097190160680",
    instagram: "https://www.instagram.com/propertiesmaidcleanltd",
  },
  awards: [
    {
      id: "three-best-rated-luton-2026",
      title: "Three Best Rated – Best Cleaning Services in Luton 2026",
      shortTitle: "Top 3 Rated Luton 2026",
      image: "/images/tbr-luton-2026.svg",
      href: "https://threebestrated.co.uk/cleaning-services-in-luton",
      width: 160,
      height: 160,
    },
    {
      id: "quality-business-awards-2025",
      title: "Quality Business Awards 2025 Winner – Properties Maid Clean Ltd",
      shortTitle: "Quality Business Awards 2025",
      image: "/images/qba-2025.png",
      href: undefined,
      width: 160,
      height: 140,
    },
  ],
  ogImage: "/og-image.png",
  googleSiteVerification: "T1bq_uPB8kbuvFh1sLr8oij5BC6I5XD_OxPwa3WyeWA",
} as const;

export interface PublishedPriceItem {
  id: string;
  serviceSlug: string;
  label: string;
  from: string;
  unit: string;
  desc: string;
  isCustomQuoteOnly?: boolean;
  sourceNote: string;
}

/**
 * Exact published prices copied verbatim from propertiesmaidclean.co.uk location pages.
 * Post-Construction Cleaning and Window Cleaning do not have published figures on the live site,
 * so they are explicitly marked as custom quote only — no prices invented.
 */
export const PUBLISHED_PRICES: PublishedPriceItem[] = [
  {
    id: "regular-cleaning",
    serviceSlug: "regular-cleaning",
    label: "Regular Clean",
    from: "£25",
    unit: "per hour",
    desc: "Weekly or fortnightly visits",
    sourceNote: "Published on live county pages",
  },
  {
    id: "deep-cleaning",
    serviceSlug: "deep-cleaning",
    label: "Deep Clean",
    from: "£30",
    unit: "per hour",
    desc: "One-off thorough clean",
    sourceNote: "Published on live county pages",
  },
  {
    id: "end-of-tenancy-cleaning",
    serviceSlug: "end-of-tenancy-cleaning",
    label: "End of Tenancy",
    from: "£149",
    unit: "from",
    desc: "Deposit-back guaranteed",
    sourceNote: "Published on live county pages & Hertfordshire 2026 cost guide",
  },
  {
    id: "office-cleaning",
    serviceSlug: "office-cleaning",
    label: "Office Clean",
    from: "£25",
    unit: "per hour",
    desc: "Commercial & retail premises",
    sourceNote: "Published on live county pages",
  },
  {
    id: "airbnb-cleaning",
    serviceSlug: "airbnb-cleaning",
    label: "Airbnb & Short-Let",
    from: "£25",
    unit: "per hour",
    desc: "Guest-ready turnaround cleans",
    sourceNote: "Published on live county pages",
  },
  {
    id: "carpet-cleaning",
    serviceSlug: "carpet-cleaning",
    label: "Carpet & Upholstery",
    from: "£150",
    unit: "from",
    desc: "Deep extraction cleaning",
    sourceNote: "Published on live county pages & Hertfordshire 2026 cost guide",
  },
  {
    id: "gardening-services",
    serviceSlug: "gardening-services",
    label: "Gardening Services",
    from: "£30",
    unit: "per hour",
    desc: "Lawn, hedges & garden maintenance",
    sourceNote: "Published on live county pages",
  },
  {
    id: "post-construction-cleaning",
    serviceSlug: "post-construction-cleaning",
    label: "Post-Construction Cleaning",
    from: "Custom quote",
    unit: "by site",
    desc: "Dust, debris & construction residue removal",
    isCustomQuoteOnly: true,
    sourceNote: "No fixed starting price published on the live website",
  },
  {
    id: "window-cleaning",
    serviceSlug: "window-cleaning",
    label: "Window Cleaning",
    from: "Custom quote",
    unit: "by property",
    desc: "Interior & exterior streak-free cleaning",
    isCustomQuoteOnly: true,
    sourceNote: "No fixed starting price published on the live website",
  },
];

export const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Reviews", href: "/reviews" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const COUNTY_LINKS = [
  { name: "London", slug: "london", href: "/cleaning-london" },
  { name: "Essex", slug: "essex", href: "/cleaning-essex" },
  { name: "Hertfordshire", slug: "hertfordshire", href: "/cleaning-hertfordshire" },
  { name: "Bedfordshire", slug: "bedfordshire", href: "/cleaning-bedfordshire" },
  { name: "Buckinghamshire", slug: "buckinghamshire", href: "/cleaning-buckinghamshire" },
  { name: "Berkshire", slug: "berkshire", href: "/cleaning-berkshire" },
  { name: "Cambridgeshire", slug: "cambridgeshire", href: "/cleaning-cambridgeshire" },
  { name: "Northamptonshire", slug: "northamptonshire", href: "/cleaning-northamptonshire" },
  { name: "Oxfordshire", slug: "oxfordshire", href: "/cleaning-oxfordshire" },
] as const;

export const TRUST_POINTS = [
  { label: "Fully Insured", detail: "Public liability cover on every clean" },
  { label: "100% DBS Checked", detail: "Vetted, background-checked cleaners" },
  { label: "Re-Clean Guarantee", detail: "Not happy? We return at no extra charge" },
  { label: "Personal Allocated Cleaner", detail: "Same dedicated face every visit" },
  { label: "Mon–Sun, 8am–8pm", detail: "Flexible 7-day scheduling" },
] as const;

export function buildWhatsAppUrl(message: string, base: string = SITE.whatsappHref): string {
  return `${base}?text=${encodeURIComponent(message)}`;
}
