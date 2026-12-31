"use client";

/** The parts every admin chart is built from. Styles are the `.viz-` rules in admin.css. */

import { useId, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Download } from "lucide-react";
import { downloadTextFile } from "@/lib/browser-utils";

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

/** The change against the period before. Nothing is shown when there is no earlier figure. */
export function Delta({ now, before, period }: { now: number; before: number; period: string }) {
  if (before <= 0) return null;
  const change = Math.round(((now - before) / before) * 100);
  const Arrow = change < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <span className="viz-delta" data-trend={change < 0 ? "down" : change > 0 ? "up" : "flat"} title={`${before.toLocaleString("en-GB")} in the ${period} before`}>
      {change !== 0 && <Arrow size={13} aria-hidden="true" />}
      {change > 0 ? "+" : ""}
      {change}%<span className="sr-only"> compared with the {period} before</span>
    </span>
  );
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
  edges = false,
  readout,
  children,
}: {
  label: string;
  points: Point[];
  max: number;
  /** Which points are named under the axis. */
  xLabels: number[];
  /** A line runs from one edge to the other; columns sit in the middle of their slots. */
  edges?: boolean;
  readout: (i: number) => { name: string; value: number; color?: string }[];
  children: (top: number, active: number | null) => ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);
  const { top, ticks } = scale(max);
  const count = points.length;
  const place = (i: number) => (edges ? (i / (count - 1)) * 100 : ((i + 0.5) / count) * 100);
  const clamp = (i: number) => Math.min(count - 1, Math.max(0, i));
  // The range can change under the pointer, so an old position is checked again.
  const shown = active === null ? null : clamp(active);

  function point(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const share = (e.clientX - box.left) / box.width;
    setActive(clamp(edges ? Math.round(share * (count - 1)) : Math.floor(share * count)));
  }

  function step(e: KeyboardEvent) {
    if (e.key === "Escape") return setActive(null);
    const from = shown ?? count - 1;
    const to =
      e.key === "ArrowLeft" ? from - 1
      : e.key === "ArrowRight" ? from + 1
      : e.key === "Home" ? 0
      : e.key === "End" ? count - 1
      : null;
    if (to === null) return;
    e.preventDefault();
    setActive(clamp(to));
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
          <div key={tick} className="viz-grid" style={{ bottom: `${(tick / top) * 100}%` }}>
            <span aria-hidden="true">{tick.toLocaleString("en-GB")}</span>
          </div>
        ))}
        {children(top, shown)}
        <div aria-live="polite">
          {/* Beside the point, on whichever side has room, so the mark stays visible. */}
          {shown !== null && (
            <div className="viz-tip" data-side={place(shown) > 50 ? "left" : "right"} style={{ left: `${place(shown)}%` }}>
              <p>{points[shown].title}</p>
              {readout(shown).map((row) => (
                <p key={row.name}>
                  <i style={{ background: row.color }} aria-hidden="true" />
                  <span>{row.name}</span>
                  <b>{row.value.toLocaleString("en-GB")}</b>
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
              left: `${place(i)}%`,
              transform: `translateX(-${place(i) < 4 || place(i) > 96 ? place(i) : 50}%)`,
            }}
          >
            {points[i].label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Columns, stacked when there is more than one series. */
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

/** One series over days, as a line with a fading fill. The last day is still under way, so its stretch is dashed. */
export function TrendChart({
  label,
  points,
  name,
}: {
  label: string;
  points: (Point & { value: number })[];
  name: string;
}) {
  const gradient = useId();
  const count = points.length;
  const x = (i: number) => (i / (count - 1)) * 100;
  // A week names every day; a month names five, evenly spaced.
  const xLabels =
    count <= 8 ? points.map((_, i) => i) : [0, 1, 2, 3, 4].map((n) => Math.round((n * (count - 1)) / 4));
  return (
    <Plot
      label={label}
      points={points}
      max={Math.max(...points.map((p) => p.value))}
      xLabels={xLabels}
      edges
      readout={(i) => [{ name, value: points[i].value, color: PRIMARY }]}
    >
      {(top, active) => {
        const y = (value: number) => 100 - (value / top) * 100;
        const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`);
        const stroke = { fill: "none", stroke: PRIMARY, strokeWidth: 2, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;
        return (
          <>
            <svg className="viz-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={PRIMARY} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={PRIMARY} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${path.join("")}L100,100L0,100Z`} fill={`url(#${gradient})`} />
              <path d={path.slice(0, -1).join("")} {...stroke} />
              <path d={`M${x(count - 2)},${y(points[count - 2].value)}L100,${y(points[count - 1].value)}`} {...stroke} strokeDasharray="4 4" />
            </svg>
            {active !== null && (
              <>
                <div className="viz-cross" style={{ left: `${x(active)}%` }} />
                <span className="viz-dot" style={{ left: `${x(active)}%`, top: `${y(points[active].value)}%`, background: PRIMARY }} />
              </>
            )}
          </>
        );
      }}
    </Plot>
  );
}

/** Rows with a bar behind each name, so the name, its size and its figure read as one line. */
export function BarList({
  head,
  rows,
  max,
}: {
  /** Column names, for the name and the figure. */
  head?: [string, string];
  rows: { label: string; value: number; share?: string }[];
  /** What a full bar stands for. The largest row when not given. */
  max?: number;
}) {
  const full = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="viz-list">
      {head && (
        <p className="viz-list-head" aria-hidden="true">
          <span>{head[0]}</span>
          <span>{head[1]}</span>
        </p>
      )}
      <ul>
        {rows.map((row) => (
          <li key={row.label}>
            <span className="viz-list-name">
              <i style={{ width: `${(row.value / full) * 100}%` }} aria-hidden="true" />
              <span title={row.label}>{row.label}</span>
            </span>
            <b>{row.value.toLocaleString("en-GB")}</b>
            {row.share && <small>{row.share}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A chart's figures: read out to screen readers, and downloadable by anyone. */
export function ChartData({ file, head, rows }: { file: string; head: string[]; rows: (string | number)[][] }) {
  const csv = [head, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  return (
    <>
      <button type="button" className="viz-export" onClick={() => downloadTextFile(file, csv, "text/csv")}>
        <Download size={14} aria-hidden="true" /> CSV
      </button>
      {/* A table ignores the size limit that hides it, so it sits in a block that obeys. */}
      <div className="sr-only">
        <table>
          <thead>
            <tr>{head.map((cell) => <th key={cell}>{cell}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>{row.map((cell, i) => <td key={head[i]}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
