"use client";
import { useState, type ReactNode } from "react";
import { Area as RArea, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApp } from "@/lib/app-context";
import type { HistoryPoint } from "@/lib/types";

const INK = "#111111", MUTED = "#5b5a63", GRID = "#efe9dc", ROYAL = "#2541ff", EMBER = "#ff6b2c", QUIET = "#b9c2ff";

export function useMonth() {
  const { locale } = useApp();
  return (m: string, long = false) =>
    new Date(`${m}-01T00:00:00Z`).toLocaleDateString(locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB", { month: long ? "long" : "short", year: long ? "numeric" : "2-digit", timeZone: "UTC" });
}

const Tip = ({ rows, title }: { title: string; rows: { color: string; label: string; value: string }[] }) => (
  <div className="rounded-2xl border border-line bg-white px-3.5 py-2.5 text-sm shadow-lift" dir="auto">
    <p className="text-muted">{title}</p>
    {rows.map((r) => <p key={r.label} className="mt-1 flex items-center gap-2"><span className="h-0.5 w-3.5 rounded" style={{ background: r.color }} /><b>{r.value}</b><span className="text-muted">{r.label}</span></p>)}
  </div>
);

export function Sparkline({ points }: { points: HistoryPoint[] }) {
  const { money } = useApp();
  const month = useMonth();
  const values = points.map((p) => p.ppsf);
  const pad = (Math.max(...values) - Math.min(...values)) * 0.15;
  return (
    <div dir="ltr" className="h-16">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 280, height: 64 }}>
        <AreaChart data={points} margin={{ top: 6, right: 6, bottom: 2, left: 6 }} accessibilityLayer={false}>
          <YAxis hide domain={[Math.min(...values) - pad, Math.max(...values) + pad]} />
          <Tooltip cursor={{ stroke: GRID }} content={({ active, payload }) => active && payload?.[0] ? <Tip title={month(payload[0].payload.month)} rows={[{ color: ROYAL, label: "", value: money(payload[0].payload.ppsf) }]} /> : null} />
          <RArea dataKey="ppsf" type="monotone" stroke={ROYAL} strokeWidth={2} fill={ROYAL} fillOpacity={0.09} isAnimationActive={false} activeDot={{ r: 4, fill: ROYAL, stroke: "#fff", strokeWidth: 2 }}
            dot={(p: { key?: React.Key | null; index?: number; cx?: number; cy?: number }) => p.index === points.length - 1 ? <circle key="end" cx={p.cx} cy={p.cy} r={4} fill={ROYAL} stroke="#fff" strokeWidth={2} /> : <g key={p.index} />} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Card with a chart that can be switched to a plain table. */
function ChartCard({ title, sub, legend, table, children }: { title: string; sub: string; legend?: ReactNode; table: { head: [string, string]; rows: [string, string][] }; children: ReactNode }) {
  const { t } = useApp();
  const [asTable, setAsTable] = useState(false);
  return (
    <section className="card avoid-break flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div><h2 className="text-lg font-bold">{title}</h2><p className="mt-0.5 text-sm text-muted">{sub}</p></div>
        <button type="button" onClick={() => setAsTable(!asTable)} aria-pressed={asTable} className="min-h-10 shrink-0 text-sm font-semibold text-royal underline underline-offset-4 print:hidden">{t(asTable ? "report.chart" : "report.table")}</button>
      </div>
      {asTable ? (
        <div className="mt-4 max-h-80 overflow-y-auto" tabIndex={0} role="region" aria-label={title}>
          <table className="w-full text-sm">
            <thead><tr className="sticky top-0 bg-white text-muted"><th scope="col" className="py-2 text-start font-medium">{table.head[0]}</th><th scope="col" className="py-2 text-end font-medium">{table.head[1]}</th></tr></thead>
            <tbody>{table.rows.map(([a, b]) => <tr key={a} className="border-t border-line"><th scope="row" className="py-2 text-start font-normal">{a}</th><td className="py-2 text-end font-semibold tabular-nums">{b}</td></tr>)}</tbody>
          </table>
        </div>
      ) : <>{legend}<div dir="ltr" className="mt-4">{children}</div></>}
    </section>
  );
}

export function HistoryChart({ points, propertyPpsf, areaName }: { points: HistoryPoint[]; propertyPpsf: number; areaName: string }) {
  const { t, money } = useApp();
  const month = useMonth();
  const all = [...points.map((p) => p.ppsf), propertyPpsf];
  const step = (Math.max(...all) - Math.min(...all)) > 800 ? 400 : (Math.max(...all) - Math.min(...all)) > 400 ? 200 : 100;
  const lo = Math.floor((Math.min(...all) - step * 0.2) / step) * step, hi = Math.ceil((Math.max(...all) + step * 0.35) / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  return (
    <ChartCard title={t("report.history")} sub={t("report.historySub", { area: areaName })}
      legend={<ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <li className="flex items-center gap-2"><span className="h-0.5 w-5 rounded bg-royal" />{t("report.areaAverage")}: <b className="text-ink">{money(points[points.length - 1].ppsf)}</b></li>
        <li className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-muted" />{t("report.thisProperty")}: <b className="text-ink">{money(propertyPpsf)}</b></li>
      </ul>}
      table={{ head: [t("report.month"), t("report.areaAverage")], rows: [...points].reverse().map((p) => [month(p.month, true), money(p.ppsf)]) }}>
      <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 560, height: 260 }}>
        <LineChart data={points} margin={{ top: 10, right: 38, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="month" tickFormatter={(m: string) => month(m)} interval="equidistantPreserveEnd" minTickGap={28} tick={{ fill: MUTED, fontSize: 12 }} tickLine={false} axisLine={{ stroke: GRID }} tickMargin={8} />
          <YAxis domain={[lo, hi]} ticks={ticks} width={64} tickFormatter={(v: number) => money(v).replace(/^AED |\s?د\.إ$/g, "")} tick={{ fill: MUTED, fontSize: 12 }} tickLine={false} axisLine={false} />
          <ReferenceLine y={propertyPpsf} stroke={MUTED} strokeWidth={1.5} strokeDasharray="6 4" />
          <Tooltip cursor={{ stroke: "#c9c2b2" }} content={({ active, payload }) => active && payload?.[0] ? (
            <Tip title={month(payload[0].payload.month, true)} rows={[{ color: ROYAL, label: t("report.areaAverage"), value: money(payload[0].payload.ppsf) }, { color: MUTED, label: t("report.thisProperty"), value: money(propertyPpsf) }]} />
          ) : null} />
          <Line dataKey="ppsf" type="monotone" stroke={ROYAL} strokeWidth={2} strokeLinecap="round" isAnimationActive={false}
            dot={(p: { index?: number; cx?: number; cy?: number }) => p.index === points.length - 1 ? <circle key="end" cx={p.cx} cy={p.cy} r={4.5} fill={ROYAL} stroke="#fff" strokeWidth={2} /> : <g key={p.index} />}
            activeDot={{ r: 5, fill: ROYAL, stroke: "#fff", strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export interface AreaBar { name: string; ppsf: number; kind: "property" | "area" | "other" }

export function AreaBars({ bars, city }: { bars: AreaBar[]; city: string }) {
  const { t, money } = useApp();
  const color = { property: EMBER, area: ROYAL, other: QUIET };
  return (
    <ChartCard title={t("report.comparison")} sub={t("report.comparisonSub", { city })}
      table={{ head: [t("report.area"), t("report.ppsf")], rows: bars.map((b) => [b.name, money(b.ppsf)]) }}>
      <ResponsiveContainer width="100%" height={bars.length * 40 + 8} initialDimension={{ width: 560, height: bars.length * 40 + 8 }}>
        <BarChart data={bars} layout="vertical" margin={{ top: 0, right: 88, bottom: 0, left: 0 }} barSize={16}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="name" width={158} interval={0} tickLine={false} axisLine={{ stroke: "#d9d2c3" }} tickMargin={8}
            tick={({ x, y, payload }: { x: number | string; y: number | string; payload: { value: string } }) => {
              const own = bars.find((b) => b.name === payload.value)?.kind;
              return <text x={x} y={y} dy={4} textAnchor="end" fontSize={13} fill={own === "other" ? MUTED : INK} fontWeight={own === "other" ? 400 : 700}>{payload.value}</text>;
            }} />
          <Tooltip cursor={{ fill: "#f9f4e8" }} content={({ active, payload }) => active && payload?.[0] ? <Tip title={payload[0].payload.name} rows={[{ color: color[payload[0].payload.kind as AreaBar["kind"]], label: t("unit.perSqft"), value: money(payload[0].payload.ppsf) }]} /> : null} />
          <Bar dataKey="ppsf" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {bars.map((b) => <Cell key={b.name} fill={color[b.kind]} />)}
            <LabelList dataKey="ppsf" content={({ x, y, width, height, value }) => (
              <text x={Number(x) + Number(width) + 8} y={Number(y) + Number(height) / 2} dy={4.5} fontSize={13} fontWeight={600} fill={INK}>{money(Number(value))}</text>
            )} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
