// Pre-made, on-brand dashboard components. Every style comes from tokens.json.
import React, { createContext, useContext } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart as RBarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend,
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
export function KpiTile({ label, value, previous, target, kind = "number", higherIsBetter = true, definition }) {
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
    </Card>
  );
}

// data: [{ period, <series>: value }]; series: [{ key, label }]
export function TrendChart({ title, data, series, kind = "number", footnote }) {
  const t = useTokens();
  return (
    <Card title={title} footnote={footnote}>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid stroke={t.color.border} vertical={false} />
          <XAxis dataKey="period" tick={{ fill: t.color.muted, fontSize: 11 }} />
          <YAxis tickFormatter={(v) => formatValue(v, kind, t)} tick={{ fill: t.color.muted, fontSize: 11 }} width={70} />
          <Tooltip formatter={(v) => formatValue(v, kind, t)} />
          {series.length > 1 && <Legend />}
          {series.map((s, i) => (
            <Line key={s.key} dataKey={s.key} name={s.label} stroke={t.color.chart[i % t.color.chart.length]} strokeWidth={2} dot={false} />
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
      <ResponsiveContainer width="100%" height={Math.max(200, sorted.length * 32)}>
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
          <Bar dataKey="value" fill={t.color.primary} radius={[0, t.radius / 2, t.radius / 2, 0]} />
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
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <XAxis dataKey="period" tick={{ fill: t.color.muted, fontSize: 11 }} />
          <YAxis reversed domain={[1, maxRank]} allowDecimals={false} tickFormatter={(v) => `#${v}`} tick={{ fill: t.color.muted, fontSize: 11 }} width={40} />
          <Tooltip formatter={(v) => `#${v}`} />
          <Legend />
          {items.map((it, i) => (
            <Line key={it} dataKey={it} stroke={t.color.chart[i % t.color.chart.length]} strokeWidth={6} strokeLinecap="round" dot={{ r: 5 }} />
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
