"use client";

import { useState } from "react";
import { useCms } from "../CmsProvider";
import { BOOKING_TONE, estimateLabel } from "./AdminOpsTabs";
import { Badge, Drawer, Empty, PageHead, Panel, ViewDetails, openOnArrival } from "./kit";
import { SAMPLE_CHATS, useSampleData, type Chat } from "./sample-data";

const WEEKS = 8;
const WEEK_MS = 7 * 86_400_000;

const shortDate = (time: number) =>
  new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

/** One series, so one colour and no legend. The exact figure shows on hover or focus. */
function WeekChart({ weeks }: { weeks: { label: string; count: number }[] }) {
  const top = Math.max(4, Math.ceil(Math.max(...weeks.map((w) => w.count)) / 4) * 4);
  return (
    <figure>
      <div className="adm-chart" aria-hidden="true">
        {[top, top / 2, 0].map((tick) => (
          <div key={tick} className="adm-chart-line" style={{ bottom: `${(tick / top) * 100}%` }}>
            <span>{tick}</span>
          </div>
        ))}
        <div className="adm-chart-cols">
          {weeks.map((week, i) => (
            <div key={week.label} className="adm-chart-col" tabIndex={0}>
              <span className="adm-chart-tip">
                Week of {week.label}: {week.count} booking{week.count === 1 ? "" : "s"}
              </span>
              {i === weeks.length - 1 && <b>{week.count}</b>}
              <i style={{ height: `${(week.count / top) * 100}%` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="adm-chart-axis" aria-hidden="true">
        {weeks.map((week) => (
          <span key={week.label}>{week.label}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Bookings per week</caption>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.label}>
              <th>Week of {week.label}</th>
              <td>{week.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Bars({ rows }: { rows: { label: string; count: number }[] }) {
  const top = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-3.5">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1.5 flex justify-between gap-3">
            <span className="truncate">{row.label}</span>
            <span className="font-semibold tabular-nums">{row.count}</span>
          </div>
          <div className="adm-bar">
            <i style={{ width: `${(row.count / top) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Dashboard({ go }: { go: (tab: "bookings" | "enquiries" | "staff" | "cleaners") => void }) {
  const { data } = useCms();
  const sample = useSampleData();
  const [chat, setChat] = useState<Chat | null>(null);
  // Read once, so the figures do not move between renders.
  const [now] = useState(() => Date.now());

  const weekOf = (iso: string) => Math.floor((now - new Date(iso).getTime()) / WEEK_MS);
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const back = WEEKS - 1 - i;
    return {
      label: shortDate(now - (back + 1) * WEEK_MS + 86_400_000),
      count: data.bookings.filter((b) => weekOf(b.createdAt) === back).length,
    };
  });
  const thisWeek = weeks[WEEKS - 1].count;
  const lastWeek = weeks[WEEKS - 2].count;

  const booked = data.bookings.filter(
    (b) => b.status !== "cancelled" && b.status !== "new" && weekOf(b.createdAt) < 4
  );
  const value = booked.reduce((sum, b) => sum + (b.estimateAmountGbp ?? 0), 0);

  const byService = Array.from(
    data.bookings.reduce(
      (map, b) => map.set(b.serviceTitle, (map.get(b.serviceTitle) ?? 0) + 1),
      new Map<string, number>()
    ),
    ([label, count]) => ({ label, count })
  )
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const byStatus = (["new", "quoted", "confirmed", "assigned", "completed", "cancelled"] as const).map(
    (status) => ({ status, count: data.bookings.filter((b) => b.status === status).length })
  );

  const newEnquiries = data.enquiries.filter((e) => e.status === "new").length;
  const pending = data.staffApplications.filter((a) => a.status === "pending").length;
  const recent = [...data.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const chats = sample.loaded ? SAMPLE_CHATS : [];

  const stats = [
    { label: "Bookings this week", value: thisWeek, note: `${lastWeek} the week before`, tab: "bookings" },
    { label: "Booked value, 4 weeks", value: `£${value.toLocaleString("en-GB")}`, note: `${booked.length} quoted or booked jobs`, tab: "bookings" },
    { label: "New enquiries", value: newEnquiries, note: `${data.enquiries.length} in total`, tab: "enquiries" },
    { label: "Applications to review", value: pending, note: `${data.staffApplications.length} received`, tab: "staff" },
  ] as const;

  return (
    <>
      <PageHead
        title="Dashboard"
        description="Bookings, messages and what needs your attention."
        actions={
          sample.loaded ? (
            <>
              <Badge tone="warn">Showing sample data</Badge>
              <button type="button" className="adm-btn" onClick={sample.remove}>Remove sample data</button>
            </>
          ) : (
            <button type="button" className="adm-btn" onClick={sample.load}>Load sample data</button>
          )
        }
      />

      <div className="adm-stats">
        {stats.map((stat) => (
          <button key={stat.label} type="button" className="adm-stat" onClick={() => go(stat.tab)}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.note}</small>
          </button>
        ))}
      </div>

      <div className="adm-stack">
        <div className="adm-grid adm-grid--main">
          <Panel title="Bookings per week">
            {data.bookings.length ? <WeekChart weeks={weeks} /> : <Empty title="No bookings yet" text="The chart fills in as bookings arrive." />}
          </Panel>
          <Panel title="Bookings by service">
            {byService.length ? <Bars rows={byService} /> : <Empty title="Nothing to compare yet" text="Services appear once booked." />}
          </Panel>
        </div>

        <div className="adm-grid adm-grid--main">
          <Panel
            title="Recent bookings"
            flush
            actions={<button type="button" className="adm-btn" onClick={() => go("bookings")}>All bookings</button>}
          >
            {recent.length === 0 ? (
              <Empty title="No bookings yet" text="New bookings and quote requests appear here." />
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table adm-table--stack-sm">
                  <thead>
                    <tr><th>Customer</th><th>Service</th><th>Status</th><th className="is-end">Estimate</th><th className="is-end"><span className="sr-only">Details</span></th></tr>
                  </thead>
                  <tbody>
                    {recent.map((b) => (
                      <tr
                        key={b.id}
                        data-clickable
                        onClick={() => {
                          openOnArrival(b.id);
                          go("bookings");
                        }}
                      >
                        <td><span className="adm-cell-title">{b.customerName}</span><span className="adm-cell-sub">{b.reference}</span></td>
                        <td data-label="Service">{b.serviceTitle}</td>
                        <td data-label="Status"><Badge tone={BOOKING_TONE[b.status]}>{b.status}</Badge></td>
                        <td className="is-end" data-label="Estimate">{estimateLabel(b)}</td>
                        <td className="adm-cell-action"><ViewDetails of={b.customerName} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="adm-stack">
            <Panel title="Recent chats" flush>
              {chats.length === 0 ? (
                <Empty title="Chat is not connected" text="Customer conversations appear here once a chat service is connected." />
              ) : (
                <ul className="adm-rows">
                  {chats.map((item) => (
                    <li key={item.id}>
                      <button type="button" className="adm-chat" onClick={() => setChat(item)}>
                        <span className="adm-avatar" aria-hidden="true">{initials(item.name)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="adm-cell-title">{item.name}</span>
                          <span className="adm-cell-sub truncate">{item.messages[item.messages.length - 1].text}</span>
                        </span>
                        <span className="flex flex-col items-end gap-1">
                          <span className="adm-cell-sub">{item.time}</span>
                          {item.unread > 0 && <span className="adm-nav-count">{item.unread}</span>}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="Bookings by status" flush>
              <ul className="adm-rows">
                {byStatus.map((row) => (
                  <li key={row.status}>
                    <button type="button" className="adm-row" onClick={() => go("bookings")}>
                      <Badge tone={BOOKING_TONE[row.status]}>{row.status}</Badge>
                      <span>{row.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </div>

      {chat && (
        <Drawer title={chat.name} subtitle="Sample conversation. Chat is not connected yet." onClose={() => setChat(null)}>
          <ul className="flex flex-col gap-2.5">
            {chat.messages.map((message, i) => (
              <li key={i} className={`adm-bubble ${message.from === "us" ? "is-us" : ""}`}>
                <span className="sr-only">{message.from === "us" ? "You: " : `${chat.name}: `}</span>
                {message.text}
              </li>
            ))}
          </ul>
        </Drawer>
      )}
    </>
  );
}
