/**
 * Made-up records so the admin can be reviewed before a backend exists.
 * Every id starts with "sample-", so all of it can be removed in one step.
 */

import { useCallback } from "react";
import { useCms } from "../CmsProvider";
import type { BookingRecord, EnquiryRecord, StaffApplication } from "@/data/professionals";

export const SAMPLE_PREFIX = "sample-";
export const SAMPLE_FLAG = "pmc_admin_sample_v1";

const ago = (days: number, hours = 0) =>
  new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();
const dateIn = (days: number) => ago(-days).slice(0, 10);

const SERVICES = [
  ["regular-cleaning", "Regular Home Cleaning", 75],
  ["deep-cleaning", "Deep Cleaning", 120],
  ["end-of-tenancy-cleaning", "End of Tenancy Cleaning", 149],
  ["office-cleaning", "Office & Commercial Cleaning", 100],
  ["airbnb-cleaning", "Airbnb & Short-Let Cleaning", 75],
  ["carpet-cleaning", "Carpet & Upholstery Cleaning", 150],
] as const;

const PEOPLE = [
  "Olivia Brown", "Arjun Patel", "Grace Thompson", "Daniel Okafor", "Sophie Turner",
  "Mohammed Ali", "Hannah Clarke", "James Wilson", "Priya Shah", "Lucy Evans",
];
const AREAS = ["Luton", "Dunstable", "Islington", "Ealing", "Bedford", "Clapham"];

/** Weeks ago for each booking: busier in recent weeks. */
const BOOKING_WEEKS = [7, 7, 6, 6, 6, 5, 5, 4, 4, 4, 4, 3, 3, 3, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0];

const email = (name: string) => `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`;
const phone = (n: number) => `07700 900${String(100 + n).slice(-3)}`;

export function sampleBookings(): BookingRecord[] {
  return BOOKING_WEEKS.map((week, i) => {
    const [slug, title, amount] = SERVICES[(i * 5 + (i % 3 === 0 ? 0 : 1)) % SERVICES.length];
    const name = PEOPLE[(i * 3) % PEOPLE.length];
    const status: BookingRecord["status"] =
      week >= 3 ? (i % 9 === 4 ? "cancelled" : "completed")
      : week === 2 ? (i % 2 ? "completed" : "confirmed")
      : week === 1 ? (["confirmed", "assigned", "quoted"] as const)[i % 3]
      : (["new", "new", "quoted", "confirmed"] as const)[i % 4];
    return {
      id: `${SAMPLE_PREFIX}bk-${i}`,
      reference: `PMC-S${String(1001 + i)}`,
      createdAt: ago(week * 7 + (i % (week === 0 ? 3 : 6)), i % 9),
      status,
      assignedCleanerId: null,
      source: "book-wizard",
      postcode: "LU1 2AA",
      areaName: AREAS[i % AREAS.length],
      serviceSlug: slug,
      serviceTitle: title,
      propertyType: i % 4 === 0 ? "flat" : "house",
      bedrooms: String(1 + (i % 4)),
      bathrooms: String(1 + (i % 2)),
      frequency: i % 3 === 0 ? "weekly" : "one-off",
      estimatedHours: 3,
      preferredDate: dateIn(10 - week * 7 + (i % 5)),
      timeSlot: (["morning", "afternoon", "evening", "flexible"] as const)[i % 4],
      extras: i % 4 === 1 ? ["Inside oven"] : [],
      estimateSummary: `Est. from £${amount}`,
      estimateAmountGbp: amount,
      estimateIsCustomQuote: false,
      customerName: name,
      customerEmail: email(name),
      customerPhone: phone(i % PEOPLE.length),
      addressLine: "",
      notes: "",
    };
  });
}

export function sampleEnquiries(): EnquiryRecord[] {
  return (
    [
      ["Grace Thompson", "new", 0, "Do you bring your own cleaning products, or should I supply them?"],
      ["Daniel Okafor", "new", 1, "I need an end of tenancy clean for a two bed flat next Friday. Is that possible?"],
      ["Hannah Clarke", "replied", 3, "Can I have the same cleaner every week?"],
      ["James Wilson", "replied", 6, "What would a fortnightly office clean cost for a small team of eight?"],
      ["Lucy Evans", "archived", 12, "Do you cover Bedford at weekends?"],
    ] as const
  ).map(([name, status, days, message], i) => ({
    id: `${SAMPLE_PREFIX}enq-${i}`,
    createdAt: ago(days, i + 1),
    status,
    name,
    email: email(name),
    phone: phone(20 + i),
    message,
  }));
}

export function sampleApplications(): StaffApplication[] {
  return (
    [
      ["Maria Santos", 1, "3 years"],
      ["Kofi Mensah", 2, "5 years"],
      ["Elena Popescu", 5, "1 year"],
    ] as const
  ).map(([name, days, experience], i) => ({
    id: `${SAMPLE_PREFIX}staff-${i}`,
    submittedAt: ago(days),
    status: "pending",
    fullName: name,
    email: email(name),
    phone: phone(40 + i),
    postcode: "LU2 0AA",
    address: "",
    areas: [AREAS[i], AREAS[i + 1]],
    services: ["regular-cleaning", "deep-cleaning"],
    yearsExperience: experience,
    bio: "",
    availabilityDays: ["Mon", "Tue", "Thu"],
    availabilityTimes: ["Morning"],
    rightToWorkStatus: "UK right to work",
    dbsStatus: "Willing to apply for DBS",
    ownTransport: i !== 2,
    hasOwnSupplies: false,
    referencesSummary: "",
    photoDataUrl: null,
    photoFileName: null,
  }));
}

export type Chat = {
  id: string;
  name: string;
  time: string;
  unread: number;
  messages: { from: "customer" | "us"; text: string }[];
};

export const SAMPLE_CHATS: Chat[] = [
  {
    id: "c1", name: "Olivia Brown", time: "5 min", unread: 2,
    messages: [
      { from: "customer", text: "Hi, is my cleaner still coming at 10 tomorrow?" },
      { from: "us", text: "Yes, she is booked for 10am to 1pm." },
      { from: "customer", text: "Great. Could she do inside the oven as well?" },
      { from: "customer", text: "Happy to pay the extra." },
    ],
  },
  {
    id: "c2", name: "Arjun Patel", time: "42 min", unread: 1,
    messages: [
      { from: "us", text: "Your quote for the deep clean is ready." },
      { from: "customer", text: "Thanks. Can we move it to Saturday?" },
    ],
  },
  {
    id: "c3", name: "Sophie Turner", time: "3 h", unread: 0,
    messages: [
      { from: "customer", text: "The flat looks brilliant, thank you." },
      { from: "us", text: "Lovely to hear. See you in two weeks." },
    ],
  },
  {
    id: "c4", name: "Mohammed Ali", time: "1 d", unread: 0,
    messages: [
      { from: "customer", text: "Do you invoice businesses monthly?" },
      { from: "us", text: "We do. I will send the details by email." },
    ],
  },
];

export function useSampleData() {
  const cms = useCms();
  const { data } = cms;
  const isSample = (item: { id: string }) => item.id.startsWith(SAMPLE_PREFIX);
  const loaded =
    data.bookings.some(isSample) || data.enquiries.some(isSample) || data.staffApplications.some(isSample);

  const { addBooking, addEnquiry, addStaffApplication, deleteBooking, deleteEnquiry, deleteStaffApplication, deleteCleaner } = cms;

  const load = useCallback(() => {
    sampleBookings().forEach(addBooking);
    sampleEnquiries().forEach(addEnquiry);
    sampleApplications().forEach(addStaffApplication);
    remember("loaded");
  }, [addBooking, addEnquiry, addStaffApplication]);

  const remove = () => {
    data.bookings.filter(isSample).forEach((b) => deleteBooking(b.id));
    data.enquiries.filter(isSample).forEach((e) => deleteEnquiry(e.id));
    data.staffApplications.filter(isSample).forEach((a) => deleteStaffApplication(a.id));
    // Approving a sample applicant publishes a profile, so take that down too.
    data.cleaners
      .filter((c) => c.sourceApplicationId?.startsWith(SAMPLE_PREFIX))
      .forEach((c) => deleteCleaner(c.id));
    remember("removed");
  };

  return { loaded, load, remove };
}

function remember(value: string) {
  try {
    window.localStorage.setItem(SAMPLE_FLAG, value);
  } catch {
    // Storage is blocked: the sample data question is asked again next visit.
  }
}
