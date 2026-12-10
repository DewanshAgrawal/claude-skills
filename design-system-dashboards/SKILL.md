---
name: design-system-dashboards
description: Build a dashboard in the company's own design language from a list of KPIs. Asks short questions to pin down purpose, audience and data source, then assembles pre-made, on-brand components into a React dashboard or a Power BI theme. Use when someone asks for a dashboard, KPI view or report page.
---

# Design-system dashboards

Every dashboard should look like it came from the same company: same colours, fonts, spacing and chart styles. This skill keeps the design decisions in one place (`brand/tokens.json`) and builds every dashboard from the same pre-made components, so the only new work each time is choosing the right KPIs and charts.

## 1. Brief: ask only what is missing
Read the request first. Then ask, in **one** message, only the questions it does not already answer:

1. **Purpose:** what decision will this dashboard help someone make?
2. **Audience:** who reads it, and how often (live, daily, monthly board pack)?
3. **KPIs:** for each one, its exact definition (numerator, denominator, filters) and the target or threshold, if any.
4. **Data source:** where each KPI comes from (SQL table, CSV, API, MCP server). If none is given, ask. Never invent numbers; use clearly labelled sample data only if the user asks for a mock-up.
5. **Time:** period shown, comparison (vs last period, vs target) and granularity (day, week, month).
6. **Output:** React (default), a static HTML page, or a Power BI theme.

If the user says "just build it", go with sensible defaults and list them at the top of your reply.

## 2. Load the design system
Read `brand/tokens.json`. If the company has its own, the user replaces this file once; never hard-code a colour or font in a dashboard. Use:
- `color.primary` for the main series, `color.chart` (in order) for extra series
- `color.positive` / `color.negative` only for good and bad changes, never decoratively
- `font`, `radius` and `spacing` exactly as given

## 3. Choose a component for each KPI
Use the components in `components/`, matched to the question each KPI answers:

| The KPI answers... | Component |
|---|---|
| "What is the number now, and is it on track?" | `KpiTile` (value, change vs comparison, target) |
| "How has it moved over time?" | `TrendChart` (line) |
| "Which category is biggest?" | `BarChart` (horizontal when labels are long) |
| "How has the ranking changed over time?" | `RankChart` (ribbon/bump chart) |
| "What is the share of the whole?" | `ShareBar` (stacked bar; avoid pie charts with more than 4 slices) |
| "Which rows need action?" | `DataTable` with threshold highlighting |

Lay them out with `DashboardShell`: KPI tiles across the top (at most 4 to 6), the single most important chart next, details and tables last.

## 4. Build
- **React:** import from `components/index.jsx`, pass `tokens` once to `DashboardShell`, and wire each component to the data source from step 1. Keep data loading in one function so it is easy to swap the source.
- **Power BI:** run `python powerbi/theme_from_tokens.py brand/tokens.json` to produce `theme.json`, import it in Power BI (View > Themes > Browse for themes), and give the user a page layout that matches step 3.

## 5. Check before handing over
- Every KPI shows its definition (tooltip or footnote) and its data source.
- Numbers are formatted consistently (thousands separators, currency, %, decimals).
- Colour is never the only signal: changes also show an arrow or sign.
- Nothing is hard-coded that should come from `tokens.json`.
- State which numbers are real and which are sample data.
