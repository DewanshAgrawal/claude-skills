// Example dashboard built only from the shared components. Sample data, clearly labelled.
import React from "react";
import tokens from "../brand/tokens.json";
import { DashboardShell, KpiTile, TrendChart, BarChart, RankChart, ShareBar, DataTable } from "./index.jsx";

const SAMPLE = {
  volume: [
    { period: "Jul", ecom: 410, pos: 620 }, { period: "Aug", ecom: 445, pos: 610 },
    { period: "Sep", ecom: 480, pos: 640 }, { period: "Oct", ecom: 530, pos: 655 },
  ],
  categories: [
    { name: "Grocery", value: 1820000 }, { name: "Restaurants", value: 1240000 },
    { name: "Electronics", value: 990000 }, { name: "Travel", value: 760000 },
  ],
  rank: [
    { period: "Q1", Grocery: 1, Restaurants: 2, Electronics: 3, Travel: 4 },
    { period: "Q2", Grocery: 1, Restaurants: 3, Electronics: 2, Travel: 4 },
    { period: "Q3", Grocery: 2, Restaurants: 3, Electronics: 1, Travel: 4 },
  ],
  merchants: [
    { name: "Merchant 014", approval: 0.97, fraud: 0.004 },
    { name: "Merchant 102", approval: 0.88, fraud: 0.021 },
    { name: "Merchant 233", approval: 0.95, fraud: 0.006 },
  ],
};

export default function Example() {
  return (
    <DashboardShell
      tokens={tokens}
      title="Payments overview (sample data)"
      subtitle="October vs September"
      kpis={[
        <KpiTile key="v" label="Transaction value" value={4810000} previous={4520000} kind="currency" definition="Sum of approved transaction amounts" />,
        <KpiTile key="a" label="Approval rate" value={0.951} previous={0.955} target={0.96} kind="percent" definition="Approved / all authorisation attempts" />,
        <KpiTile key="f" label="Fraud rate" value={0.009} previous={0.011} kind="percent" higherIsBetter={false} definition="Confirmed fraud / approved transactions" />,
      ]}
    >
      <TrendChart title="Transactions by channel (thousands)" data={SAMPLE.volume} series={[{ key: "ecom", label: "E-commerce" }, { key: "pos", label: "In store" }]} />
      <BarChart title="Value by merchant category" data={SAMPLE.categories} kind="currency" />
      <RankChart title="Category ranking by value" data={SAMPLE.rank} items={["Grocery", "Restaurants", "Electronics", "Travel"]} />
      <ShareBar title="Share of value" data={SAMPLE.categories} />
      <DataTable
        title="Merchants needing attention"
        rows={SAMPLE.merchants}
        columns={[
          { key: "name", label: "Merchant" },
          { key: "approval", label: "Approval", kind: "percent", threshold: 0.9 },
          { key: "fraud", label: "Fraud", kind: "percent", threshold: 0.015, higherIsBetter: false },
        ]}
        footnote="Flagged: approval below 90% or fraud above 1.5%"
      />
    </DashboardShell>
  );
}
