export interface CleanerProfile {
  id: string;
  /** Real cleaner name once entered by the owner; default cards are clearly labelled placeholders. */
  name: string;
  roleTitle: string;
  /** Optional photo path (bundled `/images/...`) or compressed data URL preview from Admin/Staff upload. */
  photoUrl: string | null;
  bio: string;
  /** Matches county/town names (e.g. "London", "Luton", "Bedfordshire"). */
  areas: string[];
  /** Service slugs matching SERVICES[].slug. */
  services: string[];
  availability: string;
  experienceLabel: string;
  rating: number | null;
  reviewCount: number | null;
  dbsChecked: boolean;
  insured: boolean;
  vetted: boolean;
  rightToWorkVerified: boolean;
  status: "active" | "paused";
  isPlaceholder: boolean;
  sourceApplicationId?: string;
}

export type StaffApplicationStatus = "pending" | "approved" | "rejected";

export interface StaffApplication {
  id: string;
  submittedAt: string;
  status: StaffApplicationStatus;
  fullName: string;
  email: string;
  phone: string;
  postcode: string;
  address: string;
  areas: string[];
  services: string[];
  yearsExperience: string;
  bio: string;
  availabilityDays: string[];
  availabilityTimes: string[];
  rightToWorkStatus: string;
  dbsStatus: string;
  ownTransport: boolean;
  hasOwnSupplies: boolean;
  referencesSummary: string;
  photoDataUrl: string | null;
  photoFileName: string | null;
  reviewNote?: string;
  publishedCleanerId?: string;
}

export type BookingStatus =
  | "new"
  | "quoted"
  | "confirmed"
  | "assigned"
  | "completed"
  | "cancelled";

export interface BookingRecord {
  id: string;
  reference: string;
  createdAt: string;
  status: BookingStatus;
  assignedCleanerId: string | null;
  source: "book-wizard" | "get-quote";
  postcode: string;
  areaName: string;
  serviceSlug: string;
  serviceTitle: string;
  propertyType: "flat" | "house" | "office" | "airbnb" | "other";
  bedrooms: string;
  bathrooms: string;
  frequency: "one-off" | "weekly" | "fortnightly" | "monthly" | "contract";
  estimatedHours: number;
  preferredDate: string;
  timeSlot: string;
  extras: string[];
  estimateSummary: string;
  estimateAmountGbp: number | null;
  estimateIsCustomQuote: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  notes: string;
  adminNote?: string;
}

export type EnquiryStatus = "new" | "replied" | "archived";

export interface EnquiryRecord {
  id: string;
  createdAt: string;
  status: EnquiryStatus;
  name: string;
  email: string;
  phone: string;
  message: string;
  adminNote?: string;
}

/**
 * Clearly labelled placeholder profiles — NO invented cleaner names, photos,
 * ratings, or review counts. Owner replaces/deletes these in /admin → Cleaner Profiles
 * or approves real applicants from /join-our-team.
 */
export const DEFAULT_CLEANERS: CleanerProfile[] = [
  {
    id: "placeholder-cleaner-1",
    name: "Cleaner Profile Placeholder #1",
    roleTitle: "Replace with real team member in /admin",
    photoUrl: null,
    bio: "[Placeholder profile — add this cleaner's real introduction, experience and specialities inside /admin → Cleaner Profiles.]",
    areas: ["London", "Islington", "Canary Wharf", "Stratford"],
    services: ["regular-cleaning", "deep-cleaning", "airbnb-cleaning"],
    availability: "[Set working days in Admin]",
    experienceLabel: "[Add verified experience]",
    rating: null,
    reviewCount: null,
    dbsChecked: true,
    insured: true,
    vetted: true,
    rightToWorkVerified: true,
    status: "active",
    isPlaceholder: true,
  },
  {
    id: "placeholder-cleaner-2",
    name: "Cleaner Profile Placeholder #2",
    roleTitle: "Replace with real team member in /admin",
    photoUrl: null,
    bio: "[Placeholder profile — add this cleaner's real introduction, experience and specialities inside /admin → Cleaner Profiles.]",
    areas: ["Bedfordshire", "Luton", "Dunstable", "Bedford"],
    services: ["regular-cleaning", "end-of-tenancy-cleaning", "deep-cleaning"],
    availability: "[Set working days in Admin]",
    experienceLabel: "[Add verified experience]",
    rating: null,
    reviewCount: null,
    dbsChecked: true,
    insured: true,
    vetted: true,
    rightToWorkVerified: true,
    status: "active",
    isPlaceholder: true,
  },
  {
    id: "placeholder-cleaner-3",
    name: "Cleaner Profile Placeholder #3",
    roleTitle: "Replace with real team member in /admin",
    photoUrl: null,
    bio: "[Placeholder profile — add this cleaner's real introduction, experience and specialities inside /admin → Cleaner Profiles.]",
    areas: ["Hertfordshire", "Essex", "Buckinghamshire"],
    services: ["regular-cleaning", "office-cleaning", "carpet-cleaning"],
    availability: "[Set working days in Admin]",
    experienceLabel: "[Add verified experience]",
    rating: null,
    reviewCount: null,
    dbsChecked: true,
    insured: true,
    vetted: true,
    rightToWorkVerified: true,
    status: "active",
    isPlaceholder: true,
  },
  {
    id: "placeholder-cleaner-4",
    name: "Cleaner Profile Placeholder #4",
    roleTitle: "Replace with real team member in /admin",
    photoUrl: null,
    bio: "[Placeholder profile — add this cleaner's real introduction, experience and specialities inside /admin → Cleaner Profiles.]",
    areas: ["London", "Clapham", "Barnet", "Ealing", "Berkshire", "Oxfordshire"],
    services: [
      "end-of-tenancy-cleaning",
      "post-construction-cleaning",
      "window-cleaning",
      "gardening-services",
    ],
    availability: "[Set working days in Admin]",
    experienceLabel: "[Add verified experience]",
    rating: null,
    reviewCount: null,
    dbsChecked: true,
    insured: true,
    vetted: true,
    rightToWorkVerified: true,
    status: "active",
    isPlaceholder: true,
  },
];

export const BOOKING_TIME_SLOTS = [
  "08:00 – 10:00",
  "10:00 – 12:00",
  "12:00 – 14:00",
  "14:00 – 16:00",
  "16:00 – 18:00",
  "18:00 – 20:00",
  "Flexible (8am – 8pm)",
] as const;

export const BOOKING_EXTRAS_OPTIONS = [
  "Inside oven",
  "Inside fridge / freezer",
  "Inside cupboards",
  "Carpet & upholstery",
  "Interior windows",
  "Eco-friendly products",
] as const;

export const AVAILABILITY_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const AVAILABILITY_WINDOWS = [
  "Early Morning (8am–10am)",
  "Morning (8am–12pm)",
  "Afternoon (12pm–5pm)",
  "Evening (5pm–8pm)",
] as const;

export const RIGHT_TO_WORK_OPTIONS = [
  "British or Irish Citizen",
  "EU Settled / Pre-settled Status (share code available)",
  "Valid UK Work / Skilled / Student Visa (share code available)",
  "Other / Prefer to discuss at interview",
] as const;

export const DBS_STATUS_OPTIONS = [
  "Enhanced DBS certificate (current)",
  "Basic DBS certificate (current)",
  "Willing to complete DBS check during onboarding",
  "Expired / Pending renewal",
] as const;
