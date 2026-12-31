"use client";

import { useState, type ReactNode, useEffect } from "react";
import Link from "next/link";
import { Check, Mail, UserCheck, X } from "lucide-react";
import { useCms } from "../CmsProvider";
import {
  BOOKING_TIME_SLOTS,
  type BookingStatus,
  type EnquiryStatus,
  type StaffApplicationStatus,
} from "@/data/professionals";
import {
  Badge,
  ConfirmDelete,
  Drawer,
  Empty,
  PageHead,
  Panel,
  SearchField,
  Segmented,
  type Tone,
  ViewDetails,
  arrivalId,
  clearArrival,
} from "./kit";
import { WhatsAppIcon } from "@/components/BrandIcons";

type TabProps = { onToast: (msg: string) => void };

const BOOKING_STATUS_OPTIONS: BookingStatus[] = [
  "new",
  "quoted",
  "confirmed",
  "assigned",
  "completed",
  "cancelled",
];

export const BOOKING_TONE: Record<BookingStatus, Tone> = {
  new: "info",
  quoted: "warn",
  confirmed: "ok",
  assigned: "info",
  completed: "ok",
  cancelled: "neutral",
};

const ENQUIRY_TONE: Record<EnquiryStatus, Tone> = {
  new: "info",
  replied: "ok",
  archived: "neutral",
};

const APPLICATION_TONE: Record<StaffApplicationStatus, Tone> = {
  pending: "warn",
  approved: "ok",
  rejected: "danger",
};

const day = (value: string) =>
  value
    ? new Date(value.length === 10 ? `${value}T00:00:00` : value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not set";

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const matches = (query: string, parts: string[]) =>
  parts.join(" ").toLowerCase().includes(query.trim().toLowerCase());

/** A WhatsApp chat with the customer. A UK number typed as 07... becomes 447.... */
function customerWhatsApp(phone: string, message: string) {
  const number = phone.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "44");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function estimateLabel(b: { estimateIsCustomQuote: boolean; estimateAmountGbp: number | null }) {
  if (b.estimateIsCustomQuote) return "Custom quote";
  return b.estimateAmountGbp !== null ? `£${b.estimateAmountGbp}` : "Not set";
}

function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="adm-facts">
      {items.map(([term, detail]) => (
        <div key={term} className="contents">
          <dt>{term}</dt>
          <dd>{detail || "Not given"}</dd>
        </div>
      ))}
    </dl>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      {children}
    </label>
  );
}

export function AdminBookingsTab({ onToast }: TabProps) {
  const { data, updateBooking, deleteBooking } = useCms();
  const [filter, setFilter] = useState<BookingStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(arrivalId);
  useEffect(clearArrival, []);

  const rows = data.bookings.filter(
    (b) =>
      (filter === "all" || b.status === filter) &&
      matches(query, [b.reference, b.customerName, b.customerEmail, b.postcode, b.serviceTitle, b.areaName])
  );
  const b = data.bookings.find((item) => item.id === openId);
  const message = b
    ? `Hi ${b.customerName}, regarding your Properties Maid Clean booking (${b.reference}) for ${b.serviceTitle}.`
    : "";

  return (
    <>
      <PageHead title="Bookings" description="Assign cleaners, set dates and follow each job to completion." />
      <Panel flush>
        <div className="adm-toolbar">
          <SearchField label="Search name, reference or postcode" value={query} onChange={setQuery} />
          <Segmented
            label="Filter by status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: data.bookings.length },
              ...BOOKING_STATUS_OPTIONS.map((status) => ({
                value: status,
                label: titleCase(status),
                count: data.bookings.filter((item) => item.status === status).length,
              })),
            ]}
          />
        </div>
        {rows.length === 0 ? (
          <Empty
            title={data.bookings.length ? "No bookings match" : "No bookings yet"}
            text={
              data.bookings.length ? (
                "Clear the search or choose another status."
              ) : (
                <>
                  A booking made on <Link href="/book" className="text-primary underline">the booking page</Link> in
                  this browser appears here.
                </>
              )
            }
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--stack">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Preferred date</th>
                  <th>Status</th>
                  <th className="is-end">Estimate</th>
                  <th className="is-end"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id} data-clickable onClick={() => setOpenId(item.id)}>
                    <td>
                      <span className="adm-cell-title">{item.customerName}</span>
                      <span className="adm-cell-sub">{item.reference}</span>
                    </td>
                    <td data-label="Service">
                      <span className="adm-cell-title">{item.serviceTitle}</span>
                      <span className="adm-cell-sub">{item.areaName}</span>
                    </td>
                    <td data-label="Preferred date">{day(item.preferredDate)}</td>
                    <td data-label="Status"><Badge tone={BOOKING_TONE[item.status]}>{item.status}</Badge></td>
                    <td className="is-end" data-label="Estimate">{estimateLabel(item)}</td>
                    <td className="adm-cell-action"><ViewDetails of={item.customerName} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {b && (
        <Drawer
          title={b.customerName}
          subtitle={`${b.reference}, received ${day(b.createdAt)}`}
          onClose={() => setOpenId(null)}
          footer={
            <>
              <div className="adm-actions">
                <a href={`mailto:${b.customerEmail}?subject=${encodeURIComponent(`Your Cleaning Booking ${b.reference}`)}&body=${encodeURIComponent(message)}`} className="adm-btn adm-btn--primary">
                  <Mail size={15} aria-hidden="true" /> Email
                </a>
                <a href={customerWhatsApp(b.customerPhone, message)} target="_blank" rel="noopener noreferrer" className="adm-btn">
                  <WhatsAppIcon className="h-[15px] w-[15px]" /> WhatsApp
                </a>
              </div>
              <ConfirmDelete
                onConfirm={() => {
                  deleteBooking(b.id);
                  setOpenId(null);
                  onToast(`Booking ${b.reference} removed.`);
                }}
              />
            </>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status">
              <select
                className="adm-input"
                value={b.status}
                onChange={(e) => {
                  updateBooking(b.id, { status: e.target.value as BookingStatus });
                  onToast(`Booking ${b.reference} is now ${e.target.value}.`);
                }}
              >
                {BOOKING_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>{titleCase(st)}</option>
                ))}
              </select>
            </Field>
            <Field label="Cleaner">
              <select
                className="adm-input"
                value={b.assignedCleanerId ?? ""}
                onChange={(e) => {
                  const cleaner = e.target.value || null;
                  updateBooking(b.id, {
                    assignedCleanerId: cleaner,
                    status: cleaner && b.status === "new" ? "assigned" : b.status,
                  });
                  onToast(`Cleaner updated for ${b.reference}.`);
                }}
              >
                <option value="">Unassigned</option>
                {data.cleaners.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input
                type="date"
                className="adm-input"
                value={b.preferredDate}
                onChange={(e) => {
                  updateBooking(b.id, { preferredDate: e.target.value });
                  onToast(`Date updated for ${b.reference}.`);
                }}
              />
            </Field>
            <Field label="Time slot">
              <select
                className="adm-input"
                value={b.timeSlot}
                onChange={(e) => {
                  updateBooking(b.id, { timeSlot: e.target.value });
                  onToast(`Time updated for ${b.reference}.`);
                }}
              >
                {!BOOKING_TIME_SLOTS.includes(b.timeSlot as (typeof BOOKING_TIME_SLOTS)[number]) && (
                  <option value={b.timeSlot}>{b.timeSlot}</option>
                )}
                {BOOKING_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </Field>
          </div>
          <Facts
            items={[
              ["Service", b.serviceTitle],
              ["Estimate", estimateLabel(b)],
              ["Frequency", titleCase(b.frequency)],
              ["Property", `${titleCase(b.propertyType)}, ${b.bedrooms} bed, ${b.bathrooms} bath`],
              ["Extras", b.extras.join(", ") || "None"],
              ["Area", `${b.areaName} (${b.postcode})`],
              ["Phone", b.customerPhone],
              ["Email", b.customerEmail],
              ["Customer notes", b.notes],
            ]}
          />
          <Field label="Internal note">
            <textarea
              rows={3}
              className="adm-input"
              placeholder="Keys, confirmed price, cleaner briefing"
              value={b.adminNote ?? ""}
              onChange={(e) => updateBooking(b.id, { adminNote: e.target.value })}
            />
          </Field>
        </Drawer>
      )}
    </>
  );
}

export function AdminEnquiriesTab({ onToast }: TabProps) {
  const { data, updateEnquiry, deleteEnquiry, updateBooking } = useCms();
  const [view, setView] = useState<"messages" | "quotes">("messages");
  const [filter, setFilter] = useState<EnquiryStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const quotes = data.bookings.filter(
    (b) => b.source === "get-quote" && matches(query, [b.customerName, b.reference, b.postcode, b.serviceTitle])
  );
  const rows = data.enquiries.filter(
    (e) => (filter === "all" || e.status === filter) && matches(query, [e.name, e.email, e.phone, e.message])
  );
  const enq = data.enquiries.find((item) => item.id === openId);
  const [quoteId, setQuoteId] = useState<string | null>(null);
  const quote = data.bookings.find((item) => item.id === quoteId);
  const quoteReply = quote
    ? `Hi ${quote.customerName}, thank you for your quote request (${quote.reference}) for ${quote.serviceTitle}.`
    : "";

  return (
    <>
      <PageHead
        title="Enquiries"
        description="Contact messages and quote requests."
        actions={
          <Segmented
            label="Type of enquiry"
            value={view}
            onChange={setView}
            options={[
              { value: "messages", label: "Messages", count: data.enquiries.length },
              { value: "quotes", label: "Quote requests", count: data.bookings.filter((b) => b.source === "get-quote").length },
            ]}
          />
        }
      />
      <Panel flush>
        <div className="adm-toolbar">
          <SearchField label="Search enquiries" value={query} onChange={setQuery} />
          {view === "messages" && (
            <Segmented
              label="Filter by status"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "new", label: "New" },
                { value: "replied", label: "Replied" },
                { value: "archived", label: "Archived" },
              ]}
            />
          )}
        </div>

        {view === "quotes" ? (
          quotes.length === 0 ? (
            <Empty title="No quote requests" text="Requests from the quote form appear here and under Bookings." />
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table adm-table--stack">
                <thead>
                  <tr><th>Customer</th><th>Service</th><th>Contact</th><th>Status</th><th className="is-end"><span className="sr-only">Details</span></th></tr>
                </thead>
                <tbody>
                  {quotes.map((q) => (
                    <tr key={q.id} data-clickable onClick={() => setQuoteId(q.id)}>
                      <td><span className="adm-cell-title">{q.customerName}</span><span className="adm-cell-sub">{q.reference}</span></td>
                      <td data-label="Service"><span className="adm-cell-title">{q.serviceTitle}</span><span className="adm-cell-sub">{q.postcode}</span></td>
                      <td data-label="Contact"><span className="adm-cell-title">{q.customerPhone}</span><span className="adm-cell-sub">{q.customerEmail}</span></td>
                      <td data-label="Status"><Badge tone={BOOKING_TONE[q.status]}>{q.status}</Badge></td>
                      <td className="adm-cell-action"><ViewDetails of={q.customerName} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : rows.length === 0 ? (
          <Empty
            title={data.enquiries.length ? "No messages match" : "No messages yet"}
            text={data.enquiries.length ? "Clear the search or choose another status." : "A message sent from the contact page in this browser appears here."}
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--stack">
              <thead>
                <tr><th>From</th><th>Message</th><th>Received</th><th>Status</th><th className="is-end"><span className="sr-only">Details</span></th></tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id} data-clickable onClick={() => setOpenId(item.id)}>
                    <td><span className="adm-cell-title">{item.name}</span><span className="adm-cell-sub">{item.email}</span></td>
                    <td data-label="Message"><span className="line-clamp-2 max-w-md">{item.message}</span></td>
                    <td data-label="Received">{day(item.createdAt)}</td>
                    <td data-label="Status"><Badge tone={ENQUIRY_TONE[item.status]}>{item.status}</Badge></td>
                    <td className="adm-cell-action"><ViewDetails of={item.name} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {quote && (
        <Drawer
          title={quote.customerName}
          subtitle={`${quote.reference}, received ${day(quote.createdAt)}`}
          onClose={() => setQuoteId(null)}
          footer={
            <div className="adm-actions">
              <a href={`mailto:${quote.customerEmail}?subject=${encodeURIComponent(`Your Quote Request ${quote.reference}`)}&body=${encodeURIComponent(quoteReply)}`} className="adm-btn adm-btn--primary">
                <Mail size={15} aria-hidden="true" /> Reply by email
              </a>
              <a href={customerWhatsApp(quote.customerPhone, quoteReply)} target="_blank" rel="noopener noreferrer" className="adm-btn">
                <WhatsAppIcon className="h-[15px] w-[15px]" /> WhatsApp
              </a>
            </div>
          }
        >
          <Field label="Status">
            <select
              className="adm-input"
              value={quote.status}
              onChange={(e) => {
                updateBooking(quote.id, { status: e.target.value as BookingStatus });
                onToast(`Quote ${quote.reference} is now ${e.target.value}.`);
              }}
            >
              {BOOKING_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{titleCase(st)}</option>
              ))}
            </select>
          </Field>
          <Facts
            items={[
              ["Service", quote.serviceTitle],
              ["Estimate", estimateLabel(quote)],
              ["Area", `${quote.areaName} (${quote.postcode})`],
              ["Preferred date", day(quote.preferredDate)],
              ["Phone", quote.customerPhone],
              ["Email", quote.customerEmail],
              ["Details", quote.notes],
            ]}
          />
          <Field label="Reply notes">
            <textarea
              rows={3}
              className="adm-input"
              placeholder="Price given, how you replied, when to follow up"
              value={quote.adminNote ?? ""}
              onChange={(e) => updateBooking(quote.id, { adminNote: e.target.value })}
            />
          </Field>
        </Drawer>
      )}

      {enq && (
        <Drawer
          title={enq.name}
          subtitle={`Received ${day(enq.createdAt)}`}
          onClose={() => setOpenId(null)}
          footer={
            <>
              <div className="adm-actions">
                <a href={`mailto:${enq.email}?subject=${encodeURIComponent("Re: Your Properties Maid Clean Enquiry")}`} className="adm-btn adm-btn--primary">
                  <Mail size={15} aria-hidden="true" /> Reply by email
                </a>
                <a href={customerWhatsApp(enq.phone, `Hi ${enq.name}, thanks for contacting Properties Maid Clean!`)} target="_blank" rel="noopener noreferrer" className="adm-btn">
                  <WhatsAppIcon className="h-[15px] w-[15px]" /> WhatsApp
                </a>
              </div>
              <ConfirmDelete
                onConfirm={() => {
                  deleteEnquiry(enq.id);
                  setOpenId(null);
                  onToast("Enquiry deleted.");
                }}
              />
            </>
          }
        >
          <Field label="Status">
            <select
              className="adm-input"
              value={enq.status}
              onChange={(e) => {
                updateEnquiry(enq.id, { status: e.target.value as EnquiryStatus });
                onToast("Enquiry status updated.");
              }}
            >
              <option value="new">New</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          <Facts items={[["Email", enq.email], ["Phone", enq.phone], ["Message", enq.message]]} />
          <Field label="Follow-up notes">
            <textarea
              rows={3}
              className="adm-input"
              placeholder="Quoted price, call outcome, reminder"
              value={enq.adminNote ?? ""}
              onChange={(e) => updateEnquiry(enq.id, { adminNote: e.target.value })}
            />
          </Field>
        </Drawer>
      )}
    </>
  );
}

export function AdminStaffAppsTab({ onToast }: TabProps) {
  const { data, approveStaffApplication, rejectStaffApplication, deleteStaffApplication } = useCms();
  const [filter, setFilter] = useState<StaffApplicationStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const rows = data.staffApplications.filter(
    (a) =>
      (filter === "all" || a.status === filter) &&
      matches(query, [a.fullName, a.email, a.postcode, ...a.areas, ...a.services])
  );
  const app = data.staffApplications.find((item) => item.id === openId);

  return (
    <>
      <PageHead title="Staff applications" description="Approving an application publishes the cleaner profile. The DBS, insured, vetted and right to work badges stay off until you tick them under Cleaners." />
      <Panel flush>
        <div className="adm-toolbar">
          <SearchField label="Search applicant or area" value={query} onChange={setQuery} />
          <Segmented
            label="Filter by status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: data.staffApplications.length },
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </div>
        {rows.length === 0 ? (
          <Empty
            title={data.staffApplications.length ? "No applications match" : "No applications yet"}
            text={data.staffApplications.length ? "Clear the search or choose another status." : "An application sent from the Join our team page in this browser appears here."}
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--stack">
              <thead>
                <tr><th>Applicant</th><th>Areas</th><th>Experience</th><th>Submitted</th><th>Status</th><th className="is-end"><span className="sr-only">Details</span></th></tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id} data-clickable onClick={() => setOpenId(item.id)}>
                    <td><span className="adm-cell-title">{item.fullName}</span><span className="adm-cell-sub">{item.email}</span></td>
                    <td data-label="Areas"><span className="line-clamp-2 max-w-xs">{item.areas.join(", ")}</span></td>
                    <td data-label="Experience">{item.yearsExperience || "Not given"}</td>
                    <td data-label="Submitted">{day(item.submittedAt)}</td>
                    <td data-label="Status"><Badge tone={APPLICATION_TONE[item.status]}>{item.status}</Badge></td>
                    <td className="adm-cell-action"><ViewDetails of={item.fullName} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {app && (
        <Drawer
          title={app.fullName}
          subtitle={`Submitted ${day(app.submittedAt)}`}
          onClose={() => setOpenId(null)}
          footer={
            <>
              <div className="adm-actions">
                {app.status !== "approved" && (
                  <button
                    type="button"
                    className="adm-btn adm-btn--primary"
                    onClick={() => {
                      approveStaffApplication(app.id, notes[app.id]);
                      onToast(`${app.fullName} approved and published.`);
                    }}
                  >
                    <Check size={15} aria-hidden="true" /> Approve and publish
                  </button>
                )}
                {app.status !== "rejected" && (
                  <button
                    type="button"
                    className="adm-btn"
                    onClick={() => {
                      rejectStaffApplication(app.id, notes[app.id]);
                      onToast(`${app.fullName} rejected.`);
                    }}
                  >
                    <X size={15} aria-hidden="true" /> Reject
                  </button>
                )}
              </div>
              <ConfirmDelete
                onConfirm={() => {
                  deleteStaffApplication(app.id);
                  setOpenId(null);
                  onToast("Application removed.");
                }}
              />
            </>
          }
        >
          <div className="flex items-center gap-3">
            {app.photoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={app.photoDataUrl} alt="" className="h-14 w-14 rounded-full border border-border object-cover" />
            ) : (
              <span className="grid h-14 w-14 place-items-center rounded-full bg-surface text-muted-light">
                <UserCheck size={24} aria-hidden="true" />
              </span>
            )}
            <Badge tone={APPLICATION_TONE[app.status]}>{app.status}</Badge>
          </div>
          <Facts
            items={[
              ["Email", app.email],
              ["Phone", app.phone],
              ["Postcode", app.postcode],
              ["Areas", app.areas.join(", ")],
              ["Services", app.services.join(", ")],
              ["Availability", `${app.availabilityDays.join(", ")} (${app.availabilityTimes.join(", ")})`],
              ["Experience", app.yearsExperience],
              ["Right to work", app.rightToWorkStatus],
              ["DBS status", app.dbsStatus],
              ["About", app.bio],
            ]}
          />
          <Field label="Review note">
            <textarea
              rows={3}
              className="adm-input"
              placeholder="DBS checked, references verified"
              value={notes[app.id] ?? app.reviewNote ?? ""}
              onChange={(e) => setNotes((prev) => ({ ...prev, [app.id]: e.target.value }))}
            />
          </Field>
        </Drawer>
      )}
    </>
  );
}
