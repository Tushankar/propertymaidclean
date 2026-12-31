"use client";

/** Analytics charts, drawn only from stored enquiry and booking records. */

import { useState } from "react";
import { useCms } from "../CmsProvider";
import type { BookingStatus } from "@/data/professionals";
import { Empty, Panel } from "./kit";
import { BarList, ChartTable, ColumnChart, Figures, PRIMARY, SECONDARY, lastWeeks, weeksAgo } from "./viz";

const WEEKS = 8;
const SERIES = [
  { name: "Bookings and quotes", color: PRIMARY },
  { name: "Contact messages", color: SECONDARY },
];

/** Contact messages and booking or quote requests received in each of the last eight weeks. */
export function LeadsChart() {
  const { data } = useCms();
  const [now] = useState(() => Date.now());

  const weeks = lastWeeks(WEEKS, now).map((week) => ({
    key: week.label,
    label: week.label,
    title: week.title,
    values: [data.bookings, data.enquiries].map(
      (records) => records.filter((r) => weeksAgo(r.createdAt, now) === week.back).length
    ),
  }));
  const [bookings, messages] = SERIES.map((_, n) => weeks.reduce((sum, w) => sum + w.values[n], 0));

  return (
    <Panel title="Enquiries and bookings, last 8 weeks">
      {bookings + messages === 0 ? (
        <Empty title="Nothing in the last 8 weeks" text="New messages, bookings and quote requests are counted here." />
      ) : (
        <>
          <Figures
            items={[
              { label: SERIES[0].name, value: bookings, color: SERIES[0].color },
              { label: SERIES[1].name, value: messages, color: SERIES[1].color },
            ]}
          />
          <ColumnChart label="Enquiries and bookings by week" points={weeks} series={SERIES} />
          <ChartTable
            head={["Week", ...SERIES.map((s) => s.name)]}
            rows={[...weeks].reverse().map((w) => [w.title, ...w.values])}
          />
        </>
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
  const counts = STAGES.map(({ statuses }) =>
    statuses ? data.bookings.filter((b) => statuses.includes(b.status)).length : total
  );
  const percent = (count: number) => `${Math.round((count / total) * 100)}%`;

  return (
    <Panel title="Conversion from request to completed job">
      {total === 0 ? (
        <Empty title="No booking or quote requests yet" text="The funnel fills as requests arrive and their status changes." />
      ) : (
        <>
          <Figures items={[{ label: "Requests that became completed jobs", value: percent(counts[counts.length - 1]) }]} />
          <BarList
            max={total}
            rows={STAGES.map((stage, i) => ({
              label: stage.label,
              value: counts[i],
              share: percent(counts[i]),
              detail: i ? `${counts[i - 1] - counts[i]} fewer than the step above` : "All requests",
            }))}
          />
          <p className="viz-note">Based on each request&apos;s current status. Cancelled jobs count only as received.</p>
        </>
      )}
    </Panel>
  );
}
