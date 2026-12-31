export type ServiceIconKey =
  | "home"
  | "sparkles"
  | "key"
  | "building"
  | "briefcase"
  | "window"
  | "airbnb"
  | "carpet"
  | "gardening";

export interface ServiceItem {
  id: string;
  slug: string;
  anchorId: string;
  title: string;
  shortTitle: string;
  homeSummary?: string;
  locationSummary: string;
  description: string;
  features: string[];
  icon: ServiceIconKey;
  priceFrom: string;
  priceUnit: string;
  isCustomQuoteOnly?: boolean;
  image: string;
  imageAlt: string;
  serviceType: string;
  featuredOnHome?: boolean;
  guaranteeNote: string;
  /** Optional search-result overrides; blank means derived from the title and description. */
  seoTitle?: string;
  seoDescription?: string;
}

export interface CaseStudyItem {
  id: string;
  service: string;
  location: string;
  before: string;
  after: string;
  result: string;
  quote: string;
  author: string;
  rating: number;
}

/**
 * Exact 9 services mirrored verbatim from propertiesmaidclean.co.uk/services
 * and propertiesmaidclean.co.uk county pages.
 */
export const SERVICES: ServiceItem[] = [
  {
    id: "svc1",
    slug: "regular-cleaning",
    anchorId: "regular-home-cleaning",
    title: "Regular Home Cleaning",
    shortTitle: "Regular Clean",
    homeSummary: "Consistent, reliable weekly or fortnightly cleans tailored to your home.",
    locationSummary: "Weekly or fortnightly cleans tailored to your home and schedule.",
    description:
      "Keep your home consistently clean with our weekly or fortnightly visits. We work around your schedule, using your preferred products or our own eco-friendly range.",
    features: [
      "Weekly or fortnightly visits",
      "Same dedicated cleaner every time",
      "Flexible scheduling",
      "Your products or ours",
    ],
    icon: "home",
    priceFrom: "£25",
    priceUnit: "per hour",
    image: "/images/blog-weekly.jpg",
    imageAlt: "Regular home cleaning in a bright modern living room",
    serviceType: "House cleaning",
    featuredOnHome: true,
    guaranteeNote: "Personal allocated cleaner guaranteed with online client hub management.",
  },
  {
    id: "svc2",
    slug: "deep-cleaning",
    anchorId: "deep-cleaning",
    title: "Deep Cleaning",
    shortTitle: "Deep Clean",
    homeSummary: "Intensive top-to-bottom cleans for kitchens, bathrooms, and whole properties.",
    locationSummary: "A thorough top-to-bottom clean — perfect for spring cleans or one-off visits.",
    description:
      "A thorough top-to-bottom clean covering every corner of your home. Perfect for spring cleans, pre-move preparation, or when your home needs a full reset.",
    features: [
      "Full top-to-bottom clean",
      "Inside appliances and cupboards",
      "Limescale and grout treatment",
      "Ideal for spring cleans",
    ],
    icon: "sparkles",
    priceFrom: "£30",
    priceUnit: "per hour",
    image: "/images/blog-bucks.jpg",
    imageAlt: "Two professional cleaners carrying out a thorough deep home clean",
    serviceType: "Deep cleaning",
    featuredOnHome: true,
    guaranteeNote: "Satisfaction guaranteed — if you are not happy, we return and re-clean at no extra charge.",
  },
  {
    id: "svc3",
    slug: "end-of-tenancy-cleaning",
    anchorId: "end-of-tenancy-cleaning",
    title: "End of Tenancy Cleaning",
    shortTitle: "End of Tenancy",
    homeSummary: "Thorough cleans to meet letting agent standards and secure your deposit.",
    locationSummary: "Landlord and letting-agent approved cleans to secure your full deposit.",
    description:
      "Landlord and letting-agent approved end of tenancy cleans. We follow a comprehensive checklist to ensure your property passes inspection and you get your full deposit back.",
    features: [
      "Landlord-approved checklist",
      "Re-clean guarantee",
      "Deposit-back focused",
      "Available 7 days a week",
    ],
    icon: "key",
    priceFrom: "£149",
    priceUnit: "from",
    image: "/images/svc-eot.jpg",
    imageAlt: "Properties Maid Clean branded house key tag beside folded cleaning cloths for end of tenancy handovers",
    serviceType: "End of tenancy cleaning",
    featuredOnHome: true,
    guaranteeNote: "Fixed-price quote confirmed upfront with a re-clean guarantee to help secure your deposit.",
  },
  {
    id: "svc4",
    slug: "post-construction-cleaning",
    anchorId: "post-construction-cleaning",
    title: "Post-Construction Cleaning",
    shortTitle: "Post-Construction",
    locationSummary: "Specialist dust and debris removal after building or renovation work.",
    description:
      "Specialist cleaning after building, renovation, or refurbishment work. We remove dust, debris, and construction residue to leave your property spotless and move-in ready.",
    features: [
      "Fine dust removal",
      "Paint and adhesive residue",
      "Window and frame cleaning",
      "Standalone or ongoing",
    ],
    icon: "building",
    priceFrom: "Custom quote",
    priceUnit: "by project",
    isCustomQuoteOnly: true,
    image: "/images/blog-eot.jpg",
    imageAlt: "Professional cleaning spray bottles and mop prepared for post-construction detail work",
    serviceType: "Post-construction cleaning",
    guaranteeNote: "Fully insured and DBS-checked team equipped for post-renovation dust and residue.",
  },
  {
    id: "svc5",
    slug: "office-cleaning",
    anchorId: "office-cleaning",
    title: "Office & Commercial Cleaning",
    shortTitle: "Office Clean",
    homeSummary: "Professional cleaning for offices, retail spaces, and commercial premises.",
    locationSummary: "Professional cleaning for offices, retail units, and commercial premises.",
    description:
      "Professional cleaning for offices, retail units, and commercial premises. We offer flexible scheduling including early mornings, evenings, and weekends to minimise disruption.",
    features: [
      "Offices and retail units",
      "Early morning or evening slots",
      "Regular or one-off contracts",
      "Fully insured team",
    ],
    icon: "briefcase",
    priceFrom: "£25",
    priceUnit: "per hour",
    image: "/images/blog-commercial.jpg",
    imageAlt: "Commercial cleaning team sanitising desks and workspaces in an office",
    serviceType: "Commercial cleaning",
    featuredOnHome: true,
    guaranteeNote: "Out-of-hours availability with one dedicated point of contact and DBS-checked staff.",
  },
  {
    id: "svc6",
    slug: "window-cleaning",
    anchorId: "window-cleaning",
    title: "Window Cleaning",
    shortTitle: "Window Cleaning",
    locationSummary: "Streak-free interior and exterior window cleaning for homes and businesses.",
    description:
      "Streak-free interior and exterior window cleaning for homes and businesses. We use professional-grade equipment to leave your windows crystal clear.",
    features: [
      "Interior and exterior",
      "Streak-free finish",
      "Homes and commercial",
      "Standalone or ongoing",
    ],
    icon: "window",
    priceFrom: "Custom quote",
    priceUnit: "by property",
    isCustomQuoteOnly: true,
    image: "/images/lp-pro-hero.jpg",
    imageAlt: "Cleaner wiping window blinds and frames in a bright sunlit room",
    serviceType: "Window cleaning",
    guaranteeNote: "Available as a standalone visit or added alongside your regular cleaning schedule.",
  },
  {
    id: "svc7",
    slug: "airbnb-cleaning",
    anchorId: "airbnb-cleaning",
    title: "Airbnb & Short-Let Cleaning",
    shortTitle: "Airbnb & Short-Let",
    homeSummary: "Fast turnaround cleans between guests — fresh linen, spotless finish, five-star ready.",
    locationSummary:
      "Fast turnaround cleans between guests — fresh linen, spotless finish, and five-star ready every time.",
    description:
      "Keep your Airbnb or short-let property guest-ready between every booking. We provide fast, thorough turnaround cleans — fresh linen, spotless bathrooms, and a welcoming finish that earns you five-star reviews.",
    features: [
      "Rapid turnaround between guests",
      "Fresh linen and towel changes",
      "Restocking of guest essentials",
      "Flexible same-day availability",
    ],
    icon: "airbnb",
    priceFrom: "£25",
    priceUnit: "per hour",
    image: "/images/lp-jan-hero.jpg",
    imageAlt: "Spotless guest-ready living room prepared for an Airbnb check-in",
    serviceType: "Short-let cleaning",
    featuredOnHome: true,
    guaranteeNote: "Fast 7-day turnarounds to keep your short-let five-star guest ready.",
  },
  {
    id: "svc8",
    slug: "carpet-cleaning",
    anchorId: "carpet-cleaning",
    title: "Carpet & Upholstery Cleaning",
    shortTitle: "Carpet & Upholstery",
    locationSummary:
      "Deep extraction cleaning for carpets, rugs, sofas, and upholstery — removing stains, odours, and allergens.",
    description:
      "Deep extraction cleaning for carpets, rugs, sofas, and upholstery. We remove embedded dirt, stains, and allergens — leaving your fabrics fresh, clean, and revitalised.",
    features: [
      "Hot water extraction method",
      "Stain and odour removal",
      "Carpets, rugs, sofas and chairs",
      "Safe for children and pets",
    ],
    icon: "carpet",
    priceFrom: "£150",
    priceUnit: "from",
    image: "/images/home-hero.jpg",
    imageAlt: "Bright clean living room with spotless sofas and flooring",
    serviceType: "Carpet and upholstery cleaning",
    guaranteeNote: "Safe for children and pets; starts from around £150 for most homes.",
  },
  {
    id: "svc9",
    slug: "gardening-services",
    anchorId: "gardening-services",
    title: "Gardening Services",
    shortTitle: "Gardening Services",
    locationSummary:
      "Regular garden maintenance, lawn mowing, hedge trimming, weeding, and seasonal tidy-ups to keep your outdoor space looking its best.",
    description:
      "Regular garden maintenance and one-off tidy-ups to keep your outdoor space looking its best year-round. From lawn mowing and hedge trimming to weeding and seasonal clearances.",
    features: [
      "Lawn mowing and edging",
      "Hedge and shrub trimming",
      "Weeding and border maintenance",
      "Seasonal garden clearances",
    ],
    icon: "gardening",
    priceFrom: "£30",
    priceUnit: "per hour",
    image: "/images/home-hero.jpg",
    imageAlt: "Freshly maintained garden view seen through spotless patio doors",
    serviceType: "Gardening services",
    guaranteeNote: "Regular maintenance or one-off seasonal clearances by our insured team.",
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

/**
 * Exact 3 before/after case studies mirrored verbatim from propertiesmaidclean.co.uk/services
 */
export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "cs1",
    service: "End of Tenancy Cleaning",
    location: "London",
    before:
      "Property left in poor condition after long-term tenancy — grease, limescale, and general grime throughout.",
    after:
      "Full deposit returned. Landlord approved on first inspection. Property re-let within a week.",
    result: "Full deposit returned",
    quote:
      "Absolutely brilliant service — got every penny of my deposit back. Would highly recommend.",
    author: "Sarah T., London",
    rating: 5,
  },
  {
    id: "cs2",
    service: "Regular Home Cleaning",
    location: "Hertfordshire",
    before:
      "Busy family home struggling to keep on top of weekly cleaning with two young children.",
    after:
      "Weekly visits from a dedicated cleaner — consistent, reliable, and always to a high standard.",
    result: "Ongoing weekly service",
    quote:
      "Our cleaner is fantastic — same person every week, always thorough and trustworthy.",
    author: "James R., Hertfordshire",
    rating: 5,
  },
  {
    id: "cs3",
    service: "Airbnb & Short-Let Cleaning",
    location: "Essex",
    before:
      "Host receiving mixed reviews due to inconsistent cleaning between guest stays.",
    after:
      "Five-star cleanliness rating maintained across all bookings with same-day turnaround cleans.",
    result: "5-star rating achieved",
    quote:
      "My Airbnb went from 3 stars to 5 stars on cleanliness within a month. Game changer.",
    author: "Priya M., Essex",
    rating: 5,
  },
];

export const SERVICE_WHY_US = [
  {
    id: "w1",
    title: "Fully Insured",
    description: "All our cleaners are fully insured for your complete peace of mind.",
  },
  {
    id: "w2",
    title: "Satisfaction Guaranteed",
    description: "Not happy? We'll return and re-clean at no extra charge.",
  },
  {
    id: "w3",
    title: "DBS-Checked Staff",
    description: "Every cleaner is thoroughly vetted and DBS-checked for your safety.",
  },
  {
    id: "w4",
    title: "Your Own Client Hub",
    description: "Manage bookings, invoices and receipts online at any time.",
  },
];

export const SERVICE_PROSE = [
  "Properties Maid Clean provides professional cleaning services across London and the Home Counties, including Essex, Hertfordshire, Bedfordshire, Buckinghamshire, Berkshire, Cambridgeshire, Northamptonshire, and Oxfordshire. Our fully insured, DBS-checked team delivers consistent, high-quality results for homeowners, landlords, letting agents, and businesses of all sizes.",
  "Whether you need a regular weekly clean to keep your home in order, a one-off deep clean for a special occasion, or a thorough end of tenancy clean to secure your deposit, we have a service to suit your needs. We also specialise in post-construction cleaning, Airbnb and short-let turnarounds, office and commercial cleaning, carpet and upholstery cleaning, window cleaning, and gardening services.",
  "All our cleaners are carefully vetted, trained, and equipped with professional-grade products. We offer flexible scheduling seven days a week, including evenings and weekends, so your clean fits around your life — not the other way around. Every job comes with our satisfaction guarantee: if you are not happy, we will return and put it right at no extra cost.",
];
