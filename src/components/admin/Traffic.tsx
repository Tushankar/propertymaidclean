"use client";

/** Website visitors, counted by this site without cookies. */
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import type { Traffic } from "@/lib/server/analytics";
import { Empty, Panel, Segmented } from "./kit";
import { BarList, ChartData, Delta, TrendChart, shortDate } from "./viz";

/** Null while loading, "error" when the figures could not be read. */
export function useTraffic(): Traffic | "error" | null {
  const [traffic, setTraffic] = useState<Traffic | "error" | null>(null);
  useEffect(() => {
    let current = true;
    backend.traffic().then(
      (result) => current && setTraffic(result),
      () => current && setTraffic("error")
    );
    return () => {
      current = false;
    };
  }, []);
  return traffic;
}

const shortDay = (day: string) => shortDate(new Date(`${day}T12:00:00`));

/** The home page reads as a word; "/" on its own says little. */
export const pageName = (path: string) => (path === "/" ? "Home" : path);

const METRICS = [
  { id: "visitors", label: "Visitors" },
  { id: "views", label: "Page views" },
] as const;

/** One chart, switched between measures by the totals above it. */
function VisitorChart({ traffic }: { traffic: Traffic }) {
  const [metric, setMetric] = useState<"visitors" | "views">("visitors");
  const [range, setRange] = useState<"7" | "30">("30");

  const length = Number(range);
  const days = traffic.days.slice(-length);
  const total = (list: Traffic["days"], key: "visitors" | "views") => list.reduce((sum, d) => sum + d[key], 0);
  const earlier = (key: "visitors" | "views") =>
    length === 30 ? traffic.previous[key] : total(traffic.days.slice(-14, -7), key);
  const name = METRICS.find((m) => m.id === metric)!.label;

  return (
    <section className="adm-panel">
      <div className="viz-head">
        <div className="viz-tabs" role="group" aria-label="Measure shown in the chart">
          {METRICS.map((m) => (
            <button key={m.id} type="button" className="viz-tab" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>
              <span>{m.label}</span>
              <strong>{total(days, m.id).toLocaleString("en-GB")}</strong>
              <Delta now={total(days, m.id)} before={earlier(m.id)} period={`${length} days`} />
            </button>
          ))}
        </div>
        <div className="viz-head-actions">
          <Segmented
            label="Period"
            value={range}
            onChange={setRange}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
            ]}
          />
          <ChartData
            file="visitors.csv"
            head={["Day", "Visitors", "Page views"]}
            rows={days.map((d) => [d.day, d.visitors, d.views])}
          />
        </div>
      </div>
      <div className="adm-panel-body">
        <TrendChart
          label={`${name} on each of the last ${length} days`}
          name={name}
          points={days.map((d, i) => ({
            key: d.day,
            label: i === days.length - 1 ? "Today" : shortDay(d.day),
            title: i === days.length - 1 ? "Today so far" : shortDay(d.day),
            value: d[metric],
          }))}
        />
      </div>
    </section>
  );
}

export function TrafficPanels({ traffic }: { traffic: Traffic | "error" | null }) {
  if (traffic === null || traffic === "error") {
    return (
      <Panel title="Visitors">
        <Empty
          title={traffic ? "Visitor figures could not be loaded" : "Loading visitor figures…"}
          text={traffic ? "Reload the page to try again." : ""}
        />
      </Panel>
    );
  }
  if (traffic.views === 0) {
    return (
      <Panel title="Visitors">
        <Empty
          title="No visits counted yet"
          text="Visits are counted from now on. Your own visits while signed in are left out."
        />
      </Panel>
    );
  }
  return (
    <>
      <VisitorChart traffic={traffic} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Panel title="Top pages" actions={<span className="viz-period">Last 30 days</span>}>
          <BarList head={["Page", "Views"]} rows={traffic.pages.map((p) => ({ label: pageName(p.label), value: p.views }))} />
        </Panel>
        <Panel title="Sources" actions={<span className="viz-period">Last 30 days</span>}>
          {traffic.referrers.length ? (
            <BarList head={["Website", "Visitors"]} rows={traffic.referrers.map((r) => ({ label: r.label, value: r.visitors }))} />
          ) : (
            <Empty title="No other websites yet" text="Visits that arrive from Google and other sites are listed here." />
          )}
        </Panel>
      </div>
    </>
  );
}
