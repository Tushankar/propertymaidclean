"use client";

/** Analytics charts, drawn only from stored enquiry and booking records. */

import { useState } from "react";
import { useCms } from "../CmsProvider";
import type { BookingStatus } from "@/data/professionals";
import { Empty, Panel } from "./kit";

const DAYS = 30;

// Checked together for colour-blind separation and contrast on white.
const BOOKING_COLOR = "#C01F6F";
const MESSAGE_COLOR = "#2a78d6";

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const shortDay = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Contact messages and booking or quote requests received on each of the last 30 days. */
export function LeadsChart() {
  const { data } = useCms();
  const [today] = useState(() => new Date());
  const [active, setActive] = useState<number | null>(null);

  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (DAYS - 1 - i));
    return { date, key: dayKey(date), bookings: 0, messages: 0 };
  });
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const b of data.bookings) {
    const day = byKey.get(dayKey(new Date(b.createdAt)));
    if (day) day.bookings += 1;
  }
  for (const e of data.enquiries) {
    const day = byKey.get(dayKey(new Date(e.createdAt)));
    if (day) day.messages += 1;
  }

  const bookings = days.reduce((sum, d) => sum + d.bookings, 0);
  const messages = days.reduce((sum, d) => sum + d.messages, 0);
  // An even top value, so the middle gridline is a whole number.
  const top = Math.max(4, Math.ceil(Math.max(...days.map((d) => d.bookings + d.messages)) / 2) * 2);
  const shown = active === null ? null : days[active];

  return (
    <Panel title="Enquiries and bookings, last 30 days">
      {bookings + messages === 0 ? (
        <Empty title="Nothing in the last 30 days" text="New messages, bookings and quote requests are counted here." />
      ) : (
        <div className="space-y-3">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: BOOKING_COLOR }} />
              Bookings and quote requests ({bookings})
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: MESSAGE_COLOR }} />
              Contact messages ({messages})
            </li>
          </ul>

          <div
            className="flex gap-2"
            role="img"
            aria-label={`${bookings} bookings and quote requests and ${messages} contact messages in the last 30 days. The table below lists them by day.`}
          >
            <div className="flex h-40 flex-col justify-between text-right text-[11px] leading-none text-muted-light">
              <span>{top}</span>
              <span>{top / 2}</span>
              <span>0</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="relative h-40" onMouseLeave={() => setActive(null)}>
                <div className="absolute inset-x-0 top-0 border-t border-border" />
                <div className="absolute inset-x-0 top-1/2 border-t border-border" />
                <div className="absolute inset-x-0 bottom-0 border-t border-border" />
                <div className="absolute inset-0 flex items-stretch">
                  {days.map((d, i) => (
                    <div
                      key={d.key}
                      className={`flex min-w-0 flex-1 flex-col items-center justify-end gap-[2px] px-px ${active === i ? "bg-surface" : ""}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => setActive(i)}
                    >
                      {d.messages > 0 && (
                        <span
                          className="w-full max-w-6 rounded-t"
                          style={{ height: `${(d.messages / top) * 100}%`, background: MESSAGE_COLOR }}
                        />
                      )}
                      {d.bookings > 0 && (
                        <span
                          className={`w-full max-w-6 ${d.messages > 0 ? "" : "rounded-t"}`}
                          style={{ height: `${(d.bookings / top) * 100}%`, background: BOOKING_COLOR }}
                        />
                      )}
                    </div>
                  ))}
                </div>
                {shown && active !== null && (
                  <div
                    className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-md"
                    style={{
                      left: `${((active + 0.5) / DAYS) * 100}%`,
                      transform: `translateX(-${(active / (DAYS - 1)) * 100}%)`,
                    }}
                  >
                    <p className="font-bold text-foreground">{shortDay(shown.date)}</p>
                    <p className="text-muted">Bookings and quotes: {shown.bookings}</p>
                    <p className="text-muted">Messages: {shown.messages}</p>
                  </div>
                )}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-muted-light">
                <span>{shortDay(days[0].date)}</span>
                <span>{shortDay(days[Math.floor(DAYS / 2)].date)}</span>
                <span>Today</span>
              </div>
            </div>
          </div>

          <details className="text-xs">
            <summary className="cursor-pointer font-semibold text-primary">Show as table</summary>
            <div className="adm-table-wrap mt-2">
              <table className="adm-table">
                <thead>
                  <tr><th>Day</th><th>Bookings and quotes</th><th>Messages</th></tr>
                </thead>
                <tbody>
                  {days
                    .filter((d) => d.bookings + d.messages > 0)
                    .reverse()
                    .map((d) => (
                      <tr key={d.key}>
                        <td>{shortDay(d.date)}</td>
                        <td>{d.bookings}</td>
                        <td>{d.messages}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="mt-1 text-muted-light">Days not listed had none.</p>
          </details>
        </div>
      )}
    </Panel>
  );
}

const STAGES: { label: string; statuses: BookingStatus[] | null }[] = [
  { label: "Received", statuses: null },
  { label: "Quoted or further", statuses: ["quoted", "confirmed", "assigned", "completed"] },
  { label: "Confirmed or further", statuses: ["confirmed", "assigned", "completed"] },
  { label: "Completed", statuses: ["completed"] },
];

/** How far booking and quote requests have got. */
export function ConversionFunnel() {
  const { data } = useCms();
  const total = data.bookings.length;

  return (
    <Panel title="Conversion from request to completed job">
      {total === 0 ? (
        <Empty title="No booking or quote requests yet" text="The funnel fills as requests arrive and their status changes." />
      ) : (
        <div className="space-y-3">
          {STAGES.map((stage) => {
            const count = stage.statuses
              ? data.bookings.filter((b) => stage.statuses!.includes(b.status)).length
              : total;
            const share = Math.round((count / total) * 100);
            return (
              <div key={stage.label}>
                <div className="flex justify-between gap-3 text-xs">
                  <span className="font-medium text-foreground">{stage.label}</span>
                  <span className="text-muted">
                    <b className="text-foreground">{count}</b> ({share}%)
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-r bg-surface">
                  <div className="h-full rounded-r" style={{ width: `${share}%`, background: BOOKING_COLOR }} />
                </div>
              </div>
            );
          })}
          <p className="text-xs text-muted-light">
            Based on each request&apos;s current status. Cancelled jobs count only as received.
          </p>
        </div>
      )}
    </Panel>
  );
}
