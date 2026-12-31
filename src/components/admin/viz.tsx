"use client";

/** The parts every admin chart is built from. Styles are the `.viz-` rules in admin.css. */

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

// Checked together for colour-blind separation and contrast on white.
export const PRIMARY = "#C01F6F";
export const SECONDARY = "#2a78d6";

const DAY_MS = 86_400_000;

export const shortDate = (date: number | Date) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** The calendar day of a moment, as a day number. */
const dayNumber = (date: number | string) => {
  const d = new Date(date);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS;
};

/** Seven-day periods of whole calendar days, ending today, oldest first. */
export function lastWeeks(count: number, now: number) {
  const today = new Date(now);
  const daysAgo = (n: number) => shortDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n));
  return Array.from({ length: count }, (_, i) => {
    const back = count - 1 - i;
    const label = daysAgo(back * 7 + 6);
    return { back, label, title: `${label} to ${daysAgo(back * 7)}` };
  });
}

/** Which of those periods a record falls in: 0 is the latest, including anything that arrived since `now` was read. */
export const weeksAgo = (iso: string, now: number) =>
  Math.max(0, Math.floor((dayNumber(now) - dayNumber(iso)) / 7));

/** Round gridline values, in whole numbers. */
function scale(max: number) {
  const peak = Math.max(4, max);
  const power = 10 ** Math.floor(Math.log10(peak / 4));
  const step = Math.max(1, [1, 2, 5, 10].find((m) => m * power >= peak / 4)! * power);
  const top = Math.ceil(peak / step) * step;
  return { top, ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step) };
}

/** The headline totals above a chart. A colour marks which series a total belongs to. */
export function Figures({ items }: { items: { label: string; value: ReactNode; color?: string }[] }) {
  return (
    <dl className="viz-figures">
      {items.map((item) => (
        <div key={item.label}>
          <dt>
            {item.color && <i style={{ background: item.color }} aria-hidden="true" />}
            {item.label}
          </dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface Point {
  key: string;
  /** Under the axis. */
  label: string;
  /** At the head of the tooltip. */
  title: string;
}

/** Axes, gridlines, the hover and keyboard readout, and the date labels. */
function Plot({
  label,
  points,
  max,
  xLabels,
  readout,
  children,
}: {
  label: string;
  points: Point[];
  max: number;
  /** Which points are named under the axis. */
  xLabels: number[];
  readout: (i: number) => { name: string; value: number; color: string }[];
  children: (top: number, active: number | null) => ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);
  const { top, ticks } = scale(max);
  const count = points.length;
  const centre = (i: number) => ((i + 0.5) / count) * 100;

  function point(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(Math.min(count - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * count))));
  }

  function step(e: KeyboardEvent) {
    if (e.key === "Escape") return setActive(null);
    const from = active ?? count - 1;
    const to =
      e.key === "ArrowLeft" ? from - 1
      : e.key === "ArrowRight" ? from + 1
      : e.key === "Home" ? 0
      : e.key === "End" ? count - 1
      : null;
    if (to === null) return;
    e.preventDefault();
    setActive(Math.min(count - 1, Math.max(0, to)));
  }

  return (
    <div className="viz-plot">
      <div
        className="viz-area"
        role="group"
        aria-label={`${label}. Use the arrow keys to read each value.`}
        tabIndex={0}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        onFocus={() => setActive((i) => i ?? count - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={step}
      >
        {ticks.map((tick) => (
          <div key={tick} className="viz-grid" data-base={tick === 0 || undefined} style={{ bottom: `${(tick / top) * 100}%` }}>
            <span aria-hidden="true">{tick}</span>
          </div>
        ))}
        {children(top, active)}
        <div aria-live="polite">
          {/* Beside the point, on whichever side has room, so the mark stays visible. */}
          {active !== null && (
            <div className="viz-tip" data-side={centre(active) > 50 ? "left" : "right"} style={{ left: `${centre(active)}%` }}>
              <p>{points[active].title}</p>
              {readout(active).map((row) => (
                <p key={row.name}>
                  <i style={{ background: row.color }} aria-hidden="true" />
                  <span>{row.name}</span>
                  <b>{row.value}</b>
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="viz-x" aria-hidden="true">
        {xLabels.map((i, n) => (
          <span
            key={points[i].key}
            // Every other label gives way on a narrow screen, keeping the latest.
            data-minor={(xLabels.length - 1 - n) % 2 === 1 || undefined}
            style={{
              left: `${centre(i)}%`,
              transform: `translateX(-${centre(i) < 4 ? centre(i) : centre(i) > 96 ? centre(i) : 50}%)`,
            }}
          >
            {points[i].label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Columns, stacked when there is more than one series. The latest total is labelled. */
export function ColumnChart({
  label,
  points,
  series,
}: {
  label: string;
  points: (Point & { values: number[] })[];
  series: { name: string; color: string }[];
}) {
  const totals = points.map((p) => p.values.reduce((sum, v) => sum + v, 0));
  return (
    <Plot
      label={label}
      points={points}
      max={Math.max(...totals)}
      xLabels={points.map((_, i) => i)}
      readout={(i) => series.map((s, n) => ({ ...s, value: points[i].values[n] }))}
    >
      {(top, active) => (
        <div className="viz-cols">
          {points.map((p, i) => (
            <div key={p.key} className="viz-col" data-active={active === i || undefined}>
              {i === points.length - 1 && totals[i] > 0 && <b style={{ bottom: `${(totals[i] / top) * 100}%` }}>{totals[i]}</b>}
              <div className="viz-stack" style={{ height: `${(totals[i] / top) * 100}%` }}>
                {p.values.map(
                  (value, n) => value > 0 && <i key={series[n].name} style={{ flexGrow: value, background: series[n].color }} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Plot>
  );
}

/** One series over time, as a line with a soft fill. */
export function TrendChart({
  label,
  points,
  name,
  color = PRIMARY,
}: {
  label: string;
  points: (Point & { value: number; extra?: { name: string; value: number } })[];
  name: string;
  color?: string;
}) {
  const count = points.length;
  const x = (i: number) => ((i + 0.5) / count) * 100;
  return (
    <Plot
      label={label}
      points={points}
      max={Math.max(...points.map((p) => p.value))}
      // Five dates, evenly spaced, from the first day to today.
      xLabels={[0, 1, 2, 3, 4].map((n) => Math.round((n * (count - 1)) / 4))}
      readout={(i) => {
        const { value, extra } = points[i];
        return [{ name, value, color }, ...(extra ? [{ ...extra, color: "transparent" }] : [])];
      }}
    >
      {(top, active) => {
        const y = (value: number) => 100 - (value / top) * 100;
        const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join("");
        const marked = active ?? count - 1;
        return (
          <>
            <svg className="viz-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`${line}L${x(count - 1)},100L${x(0)},100Z`} fill={color} opacity="0.09" />
              <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {active !== null && <div className="viz-cross" style={{ left: `${x(active)}%` }} />}
            <span className="viz-dot" style={{ left: `${x(marked)}%`, top: `${y(points[marked].value)}%`, background: color }} />
          </>
        );
      }}
    </Plot>
  );
}

/** Ranked or ordered rows: name, bar and figure lined up in columns. */
export function BarList({
  rows,
  max,
}: {
  rows: { label: string; value: number; share?: string; detail?: string; muted?: boolean }[];
  /** What a full bar stands for. The largest row when not given. */
  max?: number;
}) {
  const full = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="viz-bars">
      {rows.map((row) => (
        <li key={row.label} data-muted={row.muted || undefined}>
          <span className="viz-bars-label">
            {row.label}
            {row.detail && <small>{row.detail}</small>}
          </span>
          <span className="viz-bars-track" aria-hidden="true">
            <i style={{ width: `${(row.value / full) * 100}%` }} />
          </span>
          <span className="viz-bars-value">
            {row.value.toLocaleString("en-GB")}
            {row.share && <small>{row.share}</small>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The same figures as numbers, closed until asked for. */
export function ChartTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="viz-data">
      <summary>View data table</summary>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              {head.map((cell, i) => (
                <th key={cell} className={i ? "is-end" : undefined}>{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={head[i]} className={i ? "is-end" : undefined}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
