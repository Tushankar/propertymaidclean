"use client";

/** Website visitors, counted by this site without cookies. */
import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";
import type { Traffic } from "@/lib/server/analytics";
import { Empty, Panel } from "./kit";
import { BarList, ChartTable, Figures, TrendChart, shortDate } from "./viz";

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

// One series, so one colour and no legend: the panel title names it.
function VisitorChart({ traffic }: { traffic: Traffic }) {
  const { days, visitors, views } = traffic;
  return (
    <>
      <Figures
        items={[
          { label: "Visitors", value: visitors.toLocaleString("en-GB") },
          { label: "Page views", value: views.toLocaleString("en-GB") },
          { label: "Visitors a day, on average", value: Math.round(visitors / days.length).toLocaleString("en-GB") },
        ]}
      />
      <TrendChart
        label="Visitors on each of the last 30 days"
        name="Visitors"
        points={days.map((d, i) => ({
          key: d.day,
          label: i === days.length - 1 ? "Today" : shortDay(d.day),
          title: shortDay(d.day),
          value: d.visitors,
          extra: { name: "Page views", value: d.views },
        }))}
      />
      <ChartTable
        head={["Day", "Visitors", "Page views"]}
        rows={days.filter((d) => d.views > 0).reverse().map((d) => [shortDay(d.day), d.visitors, d.views])}
      />
    </>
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
        <VisitorChart traffic={traffic} />
      </Panel>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Panel title="Most viewed pages">
          <BarList rows={traffic.pages.map((p) => ({ label: p.label, value: p.views }))} />
        </Panel>
        <Panel title="Where visitors came from">
          {traffic.referrers.length ? (
            <BarList rows={traffic.referrers.map((r) => ({ label: r.label, value: r.visitors }))} />
          ) : (
            <Empty title="No other websites yet" text="Visits that arrive from Google and other sites are listed here." />
          )}
        </Panel>
      </div>
    </>
  );
}
