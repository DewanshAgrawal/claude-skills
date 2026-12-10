// Pre-made, on-brand dashboard components. Every style comes from tokens.json.
import React, { createContext, useContext } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart as RBarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend, AreaChart, Area, ComposedChart, ScatterChart, Scatter, ZAxis,
} from "recharts";

const Tokens = createContext(null);
const useTokens = () => useContext(Tokens);

export function formatValue(value, kind, t) {
  const { locale, currency } = t.number;
  if (value == null || Number.isNaN(value)) return "–";
  if (kind === "currency") return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  if (kind === "percent") return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(value);
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
}

const card = (t) => ({
  background: t.color.surface, border: `1px solid ${t.color.border}`,
  borderRadius: t.radius, padding: t.spacing,
});

function Card({ title, footnote, children }) {
  const t = useTokens();
  return (
    <section style={card(t)}>
      {title && <h3 style={{ margin: 0, marginBottom: t.spacing / 2, fontSize: 14, fontWeight: t.font.heading, color: t.color.text }}>{title}</h3>}
      {children}
      {footnote && <p style={{ margin: 0, marginTop: t.spacing / 2, fontSize: 11, color: t.color.muted }}>{footnote}</p>}
    </section>
  );
}

export function DashboardShell({ tokens, title, subtitle, kpis = [], children }) {
  const t = tokens;
  return (
    <Tokens.Provider value={t}>
      <main style={{ fontFamily: t.font.family, background: t.color.background, color: t.color.text, padding: t.spacing * 1.5, minHeight: "100vh" }}>
        <header style={{ marginBottom: t.spacing }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: t.font.heading }}>{title}</h1>
          {subtitle && <p style={{ margin: "4px 0 0", color: t.color.muted }}>{subtitle}</p>}
        </header>
        {kpis.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(kpis.length, 6)}, minmax(0, 1fr))`, gap: t.spacing, marginBottom: t.spacing }}>
            {kpis}
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: t.spacing }}>{children}</div>
      </main>
    </Tokens.Provider>
  );
}

// value: current value; previous: comparison value; target: optional; higherIsBetter: direction of "good"
// trend: optional array of numbers for a sparkline (oldest first)
export function KpiTile({ label, value, previous, target, kind = "number", higherIsBetter = true, definition, trend }) {
  const t = useTokens();
  const change = previous ? (value - previous) / Math.abs(previous) : null;
  const good = change == null ? null : (change >= 0) === higherIsBetter;
  return (
    <Card footnote={definition}>
      <div style={{ fontSize: 12, color: t.color.muted }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: t.font.heading, margin: "4px 0" }}>{formatValue(value, kind, t)}</div>
      {change != null && (
        <div style={{ fontSize: 12, color: good ? t.color.positive : t.color.negative }}>
          {change >= 0 ? "▲" : "▼"} {formatValue(Math.abs(change), "percent", t)} vs previous
        </div>
      )}
      {target != null && <div style={{ fontSize: 12, color: t.color.muted }}>Target {formatValue(target, kind, t)}</div>}
      {trend && trend.length > 1 && (
        <ResponsiveContainer width="100%" height={36} initialDimension={{ width: 520, height: 36 }}>
          <LineChart data={trend.map((v, i) => ({ i, v }))}>
            <YAxis hide domain={["dataMin", "dataMax"]} />
            <Line dataKey="v" stroke={t.color.primary} strokeWidth={1.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

// data: [{ period, <series>: value }]; series: [{ key, label }]
// area: fill under the lines; stacked: stack areas (only with area)
export function TrendChart({ title, data, series, kind = "number", footnote, area = false, stacked = false }) {
  const t = useTokens();
  if (area) {
    return (
      <Card title={title} footnote={footnote}>
        <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
          <AreaChart data={data}>
            <CartesianGrid stroke={t.color.border} vertical={false} />
            <XAxis dataKey="period" tick={{ fill: t.color.muted, fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatValue(v, kind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={70} />
            <Tooltip formatter={(v) => formatValue(v, kind, t)} />
            {series.length > 1 && <Legend />}
            {series.map((s, i) => {
              const c = t.color.chart[i % t.color.chart.length];
              return <Area isAnimationActive={false} key={s.key} dataKey={s.key} name={s.label} stroke={c} fill={c} fillOpacity={0.2} stackId={stacked ? "1" : undefined} />;
            })}
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    );
  }
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
        <LineChart data={data}>
          <CartesianGrid stroke={t.color.border} vertical={false} />
          <XAxis dataKey="period" tick={{ fill: t.color.muted, fontSize: 11 }} />
          <YAxis tickFormatter={(v) => formatValue(v, kind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={70} />
          <Tooltip formatter={(v) => formatValue(v, kind, t)} />
          {series.length > 1 && <Legend />}
          {series.map((s, i) => (
            <Line isAnimationActive={false} key={s.key} dataKey={s.key} name={s.label} stroke={t.color.chart[i % t.color.chart.length]} strokeWidth={2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

// data: [{ name, value }]
export function BarChart({ title, data, kind = "number", horizontal = true, footnote }) {
  const t = useTokens();
  const sorted = [...data].sort((a, b) => b.value - a.value);
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={Math.max(200, sorted.length * 32)} initialDimension={{ width: 520, height: Math.max(200, sorted.length * 32) }}>
        <RBarChart data={sorted} layout={horizontal ? "vertical" : "horizontal"} margin={{ left: 8 }}>
          <CartesianGrid stroke={t.color.border} horizontal={!horizontal} vertical={horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tickFormatter={(v) => formatValue(v, kind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fill: t.color.text, fontSize: 12 }} />
            </>
          ) : (
            <>
              <XAxis dataKey="name" tick={{ fill: t.color.text, fontSize: 12 }} />
              <YAxis tickFormatter={(v) => formatValue(v, kind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} />
            </>
          )}
          <Tooltip formatter={(v) => formatValue(v, kind, t)} />
          <Bar isAnimationActive={false} dataKey="value" fill={t.color.primary} radius={[0, t.radius / 2, t.radius / 2, 0]} />
        </RBarChart>
      </ResponsiveContainer>
    </Card>
  );
}

// Ribbon/bump chart: rank of each item per period. data: [{ period, <item>: rank }]
export function RankChart({ title, data, items, footnote }) {
  const t = useTokens();
  const maxRank = items.length;
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
        <LineChart data={data}>
          <XAxis dataKey="period" tick={{ fill: t.color.muted, fontSize: 11 }} />
          <YAxis reversed domain={[1, maxRank]} allowDecimals={false} tickFormatter={(v) => `#${v}`} tick={{ fill: t.color.muted, fontSize: 11 }} width={40} />
          <Tooltip formatter={(v) => `#${v}`} />
          <Legend />
          {items.map((it, i) => (
            <Line isAnimationActive={false} key={it} dataKey={it} stroke={t.color.chart[i % t.color.chart.length]} strokeWidth={6} strokeLinecap="round" dot={{ r: 5 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

// Share of the whole as one stacked bar. data: [{ name, value }]
export function ShareBar({ title, data, footnote }) {
  const t = useTokens();
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <Card title={title} footnote={footnote}>
      <div style={{ display: "flex", height: 18, borderRadius: t.radius, overflow: "hidden" }}>
        {data.map((d, i) => (
          <div key={d.name} title={d.name} style={{ width: `${(100 * d.value) / total}%`, background: t.color.chart[i % t.color.chart.length] }} />
        ))}
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: `${t.spacing / 2}px 0 0`, fontSize: 12 }}>
        {data.map((d, i) => (
          <li key={d.name} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0" }}>
            <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, marginRight: 6, background: t.color.chart[i % t.color.chart.length] }} />{d.name}</span>
            <span>{formatValue(d.value / total, "percent", t)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// columns: [{ key, label, kind, threshold?, higherIsBetter? }]
export function DataTable({ title, rows, columns, footnote }) {
  const t = useTokens();
  const flag = (c, v) => c.threshold != null && ((c.higherIsBetter ?? true) ? v < c.threshold : v > c.threshold);
  return (
    <Card title={title} footnote={footnote}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} style={{ textAlign: c.kind ? "right" : "left", color: t.color.muted, fontWeight: t.font.heading, borderBottom: `1px solid ${t.color.border}`, padding: "6px 4px" }}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c.key} style={{ textAlign: c.kind ? "right" : "left", padding: "6px 4px", borderBottom: `1px solid ${t.color.border}`, color: flag(c, r[c.key]) ? t.color.negative : t.color.text, fontWeight: flag(c, r[c.key]) ? t.font.heading : t.font.body }}>
                  {c.kind ? formatValue(r[c.key], c.kind, t) : r[c.key]}{flag(c, r[c.key]) ? " ⚠" : ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

// Category x series, stacked or grouped. data: [{ name, <series>: value }]; series: [{ key, label }]
export function StackedBar({ title, data, series, kind = "number", stacked = true, footnote }) {
  const t = useTokens();
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
        <RBarChart data={data}>
          <CartesianGrid stroke={t.color.border} vertical={false} />
          <XAxis dataKey="name" tick={{ fill: t.color.text, fontSize: 12 }} />
          <YAxis tickFormatter={(v) => formatValue(v, kind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={70} />
          <Tooltip formatter={(v) => formatValue(v, kind, t)} />
          <Legend />
          {series.map((s, i) => (
            <Bar isAnimationActive={false} key={s.key} dataKey={s.key} name={s.label} stackId={stacked ? "1" : undefined} fill={t.color.chart[i % t.color.chart.length]} />
          ))}
        </RBarChart>
      </ResponsiveContainer>
    </Card>
  );
}

// Bars for volume plus a line for a rate on a second axis. data: [{ period, <barKey>, <lineKey> }]
export function ComboChart({ title, data, bar, line, barKind = "number", lineKind = "percent", footnote }) {
  const t = useTokens();
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
        <ComposedChart data={data}>
          <CartesianGrid stroke={t.color.border} vertical={false} />
          <XAxis dataKey="period" tick={{ fill: t.color.muted, fontSize: 11 }} />
          <YAxis yAxisId="l" tickFormatter={(v) => formatValue(v, barKind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={70} />
          <YAxis yAxisId="r" orientation="right" tickFormatter={(v) => formatValue(v, lineKind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={60} />
          <Tooltip formatter={(v, n) => formatValue(v, n === line.label ? lineKind : barKind, t)} />
          <Legend />
          <Bar isAnimationActive={false} yAxisId="l" dataKey={bar.key} name={bar.label} fill={t.color.primary} />
          <Line isAnimationActive={false} yAxisId="r" dataKey={line.key} name={line.label} stroke={t.color.accent} strokeWidth={2} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  );
}

// Progress of several items toward their targets. data: [{ name, value, target }]
export function BulletList({ title, data, kind = "number", higherIsBetter = true, footnote }) {
  const t = useTokens();
  return (
    <Card title={title} footnote={footnote}>
      {data.map((d) => {
        const pct = d.target ? Math.min(d.value / d.target, 1.5) : 0;
        const ok = higherIsBetter ? d.value >= d.target : d.value <= d.target;
        return (
          <div key={d.name} style={{ marginBottom: t.spacing / 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span>{d.name}</span>
              <span style={{ color: ok ? t.color.positive : t.color.negative }}>{ok ? "✓" : "✗"} {formatValue(d.value, kind, t)} / {formatValue(d.target, kind, t)}</span>
            </div>
            <div style={{ position: "relative", height: 8, background: t.color.border, borderRadius: 4, marginTop: 4 }}>
              <div style={{ width: `${(100 * Math.min(pct, 1))}%`, height: "100%", background: ok ? t.color.positive : t.color.primary, borderRadius: 4 }} />
            </div>
          </div>
        );
      })}
    </Card>
  );
}

// Steps of a process with step-to-step conversion. data: [{ name, value }] in order
export function Funnel({ title, data, kind = "number", footnote }) {
  const t = useTokens();
  const top = data[0]?.value || 1;
  return (
    <Card title={title} footnote={footnote}>
      {data.map((d, i) => (
        <div key={d.name} style={{ marginBottom: t.spacing / 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
            <span>{d.name}</span>
            <span>{formatValue(d.value, kind, t)}{i > 0 && data[i - 1].value ? ` · ${formatValue(d.value / data[i - 1].value, "percent", t)} of previous` : ""}</span>
          </div>
          <div style={{ height: 14, width: `${(100 * d.value) / top}%`, background: t.color.chart[0], opacity: 1 - i * 0.12, borderRadius: 3, marginTop: 4 }} />
        </div>
      ))}
    </Card>
  );
}

// Intensity grid, e.g. day x hour. data: [{ row, col, value }]; rows/cols give the order
export function Heatmap({ title, data, rows, cols, kind = "number", footnote }) {
  const t = useTokens();
  const max = Math.max(...data.map((d) => d.value), 1);
  const get = (r, c) => data.find((d) => d.row === r && d.col === c)?.value ?? 0;
  return (
    <Card title={title} footnote={footnote}>
      <div style={{ display: "grid", gridTemplateColumns: `80px repeat(${cols.length}, 1fr)`, gap: 2, fontSize: 10 }}>
        <div />
        {cols.map((c) => <div key={c} style={{ textAlign: "center", color: t.color.muted }}>{c}</div>)}
        {rows.map((r) => (
          <React.Fragment key={r}>
            <div style={{ color: t.color.muted, alignSelf: "center" }}>{r}</div>
            {cols.map((c) => {
              const v = get(r, c);
              return <div key={c} title={`${r} ${c}: ${formatValue(v, kind, t)}`} style={{ height: 20, borderRadius: 2, background: t.color.primary, opacity: 0.08 + 0.92 * (v / max) }} />;
            })}
          </React.Fragment>
        ))}
      </div>
    </Card>
  );
}

// Relationship between two measures. data: [{ name, x, y, size? }]
export function ScatterPlot({ title, data, xLabel, yLabel, xKind = "number", yKind = "number", footnote }) {
  const t = useTokens();
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 520, height: 260 }}>
        <ScatterChart>
          <CartesianGrid stroke={t.color.border} />
          <XAxis type="number" dataKey="x" name={xLabel} tickFormatter={(v) => formatValue(v, xKind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} />
          <YAxis type="number" dataKey="y" name={yLabel} tickFormatter={(v) => formatValue(v, yKind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={70} />
          <ZAxis type="number" dataKey="size" range={[40, 400]} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} />
          <Scatter isAnimationActive={false} data={data} fill={t.color.primary} />
        </ScatterChart>
      </ResponsiveContainer>
    </Card>
  );
}
