"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useCms } from "../CmsProvider";
import { BOOKING_TONE, estimateLabel } from "./AdminOpsTabs";
import { Badge, Drawer, Empty, PageHead, Panel, ViewDetails, openOnArrival } from "./kit";
import { DEMO } from "@/lib/demo/flag";
import { SAMPLE_CHATS, type Chat } from "@/lib/demo/sample-data";
import { pageName, useTraffic } from "./Traffic";
import { BarList, ChartData, ColumnChart, PRIMARY, lastWeeks, shortDate as dayMonth, weeksAgo } from "./viz";

const WEEKS = 8;

export const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

/** A dashboard column that stays in view while the taller column beside it scrolls. */
function StickyColumn({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const column = ref.current;
    const scroller = column?.closest<HTMLElement>(".adm-body");
    if (!column || !scroller) return;
    // A column taller than the window scrolls to its end first, then stays there.
    const observer = new ResizeObserver(() => {
      column.style.top = `${Math.min(16, scroller.clientHeight - column.offsetHeight - 16)}px`;
    });
    observer.observe(column);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="adm-stack adm-column">
      {children}
    </div>
  );
}

export function Dashboard({ go }: { go: (tab: "bookings" | "enquiries" | "staff" | "cleaners" | "analytics") => void }) {
  const { data } = useCms();
  const traffic = useTraffic();
  const [chat, setChat] = useState<Chat | null>(null);
  // Read once, so the figures do not move between renders.
  const [now] = useState(() => Date.now());

  const weekOf = (iso: string) => weeksAgo(iso, now);
  const weeks = lastWeeks(WEEKS, now).map((week) => ({
    key: week.label,
    label: week.label,
    title: week.title,
    values: [data.bookings.filter((b) => weekOf(b.createdAt) === week.back).length],
  }));
  const thisWeek = weeks[WEEKS - 1].values[0];
  const lastWeek = weeks[WEEKS - 2].values[0];

  const booked = data.bookings.filter(
    (b) => b.status !== "cancelled" && b.status !== "new" && weekOf(b.createdAt) < 4
  );
  const value = booked.reduce((sum, b) => sum + (b.estimateAmountGbp ?? 0), 0);

  // Services with no bookings yet are listed too, at zero.
  const byService = Array.from(
    data.bookings.reduce(
      (map, b) => map.set(b.serviceTitle, (map.get(b.serviceTitle) ?? 0) + 1),
      new Map<string, number>(data.services.map((s) => [s.title, 0]))
    ),
    ([label, count]) => ({ label, count })
  )
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const byStatus = (["new", "quoted", "confirmed", "assigned", "completed", "cancelled"] as const).map(
    (status) => ({ status, count: data.bookings.filter((b) => b.status === status).length })
  );

  const newEnquiries = data.enquiries.filter((e) => e.status === "new").length;
  const pending = data.staffApplications.filter((a) => a.status === "pending").length;
  const recent = [...data.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const today = new Date(now).toISOString().slice(0, 10);
  const upcoming = data.bookings
    .filter((b) => b.preferredDate >= today && b.status !== "cancelled" && b.status !== "completed")
    .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate))
    .slice(0, 5);
  const enquiries = [...data.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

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
        actions={DEMO ? <Badge tone="warn">Sample data</Badge> : undefined}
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

      <div className="adm-grid adm-grid--main">
        <StickyColumn>
          <Panel
            title="Bookings per week"
            actions={
              data.bookings.length > 0 && (
                <ChartData file="bookings-per-week.csv" head={["Week", "Bookings"]} rows={weeks.map((w) => [w.title, w.values[0]])} />
              )
            }
          >
            {data.bookings.length ? (
              <ColumnChart label="Bookings by week" points={weeks} series={[{ name: "Bookings", color: PRIMARY }]} />
            ) : (
              <Empty title="No bookings yet" text="The chart fills in as bookings arrive." />
            )}
          </Panel>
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
          <Panel title="Upcoming jobs" flush>
            {upcoming.length === 0 ? (
              <Empty title="Nothing scheduled" text="Jobs with a date from today onwards appear here." />
            ) : (
              <ul className="adm-rows">
                {upcoming.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      className="adm-chat"
                      onClick={() => {
                        openOnArrival(b.id);
                        go("bookings");
                      }}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="adm-cell-title">{b.customerName}</span>
                        <span className="adm-cell-sub truncate">{b.serviceTitle}, {b.areaName}</span>
                      </span>
                      <span className="adm-cell-sub">{dayMonth(new Date(b.preferredDate).getTime())}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel
            title="Latest enquiries"
            flush
            actions={<button type="button" className="adm-btn" onClick={() => go("enquiries")}>All enquiries</button>}
          >
            {enquiries.length === 0 ? (
              <Empty title="No enquiries yet" text="Messages from the contact and quote forms appear here." />
            ) : (
              <ul className="adm-rows">
                {enquiries.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      className="adm-chat"
                      onClick={() => {
                        openOnArrival(e.id);
                        go("enquiries");
                      }}
                    >
                      <span className="adm-avatar" aria-hidden="true">{initials(e.name)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="adm-cell-title">{e.name}</span>
                        <span className="adm-cell-sub truncate">{e.message}</span>
                      </span>
                      <span className="adm-cell-sub">{dayMonth(new Date(e.createdAt).getTime())}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </StickyColumn>

        <StickyColumn>
          <Panel title="Bookings by service">
            {byService.length ? <BarList head={["Service", "Bookings"]} rows={byService.map((r) => ({ label: r.label, value: r.count }))} /> : <Empty title="Nothing to compare yet" text="Services appear once booked." />}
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
          <Panel
            title="Website visitors, 30 days"
            flush
            actions={<button type="button" className="adm-btn" onClick={() => go("analytics")}>Analytics</button>}
          >
            {traffic === null || traffic === "error" ? (
              <Empty title={traffic ? "Could not load visitor figures" : "Loading…"} text="" />
            ) : (
              <ul className="adm-rows">
                <li><div className="adm-row"><span>Visitors</span><span>{traffic.visitors}</span></div></li>
                <li><div className="adm-row"><span>Page views</span><span>{traffic.views}</span></div></li>
                {traffic.pages.slice(0, 3).map((page) => (
                  <li key={page.label}>
                    <div className="adm-row"><span className="truncate">{pageName(page.label)}</span><span>{page.views}</span></div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {DEMO && (
            <Panel title="Recent chats" flush>
              <ul className="adm-rows">
                {SAMPLE_CHATS.map((item) => (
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
            </Panel>
          )}
        </StickyColumn>
      </div>

      {chat && (
        <Drawer title={chat.name} subtitle="Sample conversation. Chat is not part of the site yet." onClose={() => setChat(null)}>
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
