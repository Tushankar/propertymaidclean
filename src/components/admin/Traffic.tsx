"use client";

/** Website visitors, counted by this site without cookies. */
import { useEffect, useState } from "react";
import { loadTrafficAction } from "@/app/actions/admin";
import type { Traffic } from "@/lib/server/analytics";
import { Empty, Panel } from "./kit";

// One series, so one colour and no legend: the panel title names it.
const COLOR = "#C01F6F";

/** Null while loading, "error" when the figures could not be read. */
export function useTraffic(): Traffic | "error" | null {
  const [traffic, setTraffic] = useState<Traffic | "error" | null>(null);
  useEffect(() => {
    let current = true;
    loadTrafficAction().then(
      (result) => current && setTraffic(result),
      () => current && setTraffic("error")
    );
    return () => {
      current = false;
    };
  }, []);
  return traffic;
}

const shortDay = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function VisitorChart({ days }: { days: Traffic["days"] }) {
  const [active, setActive] = useState<number | null>(null);
  // An even top value, so the middle gridline is a whole number.
  const top = Math.max(4, Math.ceil(Math.max(...days.map((d) => d.visitors)) / 2) * 2);
  const shown = active === null ? null : days[active];

  return (
    <div className="space-y-3">
      <div
        className="flex gap-2"
        role="img"
        aria-label="Visitors on each of the last 30 days. The table below lists them by day."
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
                  key={d.day}
                  className={`flex min-w-0 flex-1 items-end justify-center px-px ${active === i ? "bg-surface" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  {d.visitors > 0 && (
                    <span
                      className="w-full max-w-6 rounded-t"
                      style={{ height: `${(d.visitors / top) * 100}%`, background: COLOR }}
                    />
                  )}
                </div>
              ))}
            </div>
            {shown && active !== null && (
              <div
                className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-md"
                style={{
                  left: `${((active + 0.5) / days.length) * 100}%`,
                  transform: `translateX(-${(active / (days.length - 1)) * 100}%)`,
                }}
              >
                <p className="font-bold text-foreground">{shortDay(shown.day)}</p>
                <p className="text-muted">Visitors: {shown.visitors}</p>
                <p className="text-muted">Page views: {shown.views}</p>
              </div>
            )}
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-muted-light">
            <span>{shortDay(days[0].day)}</span>
            <span>{shortDay(days[Math.floor(days.length / 2)].day)}</span>
            <span>Today</span>
          </div>
        </div>
      </div>

      <details className="text-xs">
        <summary className="cursor-pointer font-semibold text-primary">Show as table</summary>
        <div className="adm-table-wrap mt-2">
          <table className="adm-table">
            <thead>
              <tr><th>Day</th><th>Visitors</th><th>Page views</th></tr>
            </thead>
            <tbody>
              {days
                .filter((d) => d.views > 0)
                .reverse()
                .map((d) => (
                  <tr key={d.day}>
                    <td>{shortDay(d.day)}</td>
                    <td>{d.visitors}</td>
                    <td>{d.views}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="mt-1 text-muted-light">Days not listed had none.</p>
      </details>
    </div>
  );
}

function CountList({ head, rows }: { head: [string, string]; rows: [string, number][] }) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr><th>{head[0]}</th><th>{head[1]}</th></tr>
        </thead>
        <tbody>
          {rows.map(([label, count]) => (
            <tr key={label}>
              <td className="break-all">{label}</td>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TrafficPanels({ traffic }: { traffic: Traffic | "error" | null }) {
  if (traffic === null || traffic === "error") {
    return (
      <Panel title="Visitors over the last 30 days">
        <Empty
          title={traffic ? "Visitor figures could not be loaded" : "Loading visitor figures…"}
          text={traffic ? "Reload the page to try again." : ""}
        />
      </Panel>
    );
  }
  if (traffic.views === 0) {
    return (
      <Panel title="Visitors over the last 30 days">
        <Empty
          title="No visits counted yet"
          text="Visits are counted from now on. Your own visits while signed in are left out."
        />
      </Panel>
    );
  }
  return (
    <>
      <Panel title="Visitors over the last 30 days">
        <VisitorChart days={traffic.days} />
      </Panel>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Most viewed pages" flush>
          <CountList head={["Page", "Views"]} rows={traffic.pages.map((p) => [p.label, p.views])} />
        </Panel>
        <Panel title="Where visitors came from" flush>
          {traffic.referrers.length ? (
            <CountList head={["Website", "Visitors"]} rows={traffic.referrers.map((r) => [r.label, r.visitors])} />
          ) : (
            <Empty title="No other websites yet" text="Visits that arrive from Google and other sites are listed here." />
          )}
        </Panel>
      </div>
    </>
  );
}
