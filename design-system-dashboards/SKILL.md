---
name: design-system-dashboards
description: Builds a dashboard in the company's own design language from a list of KPIs. Asks one round of questions (purpose, audience, KPI definitions, data source), picks a base layout, writes a short JSON spec and runs a script that assembles pre-made on-brand components into a React dashboard, or a Power BI theme. Use when someone asks for a dashboard, KPI view or report page.
---

# Design-system dashboards

Every dashboard should look like it came from the same company. Design decisions live in one file (`brand/tokens.json`), charts are pre-made (`components/`), and four base layouts cover most requests (`layouts/`). You write only a small JSON spec; `scripts/build_dashboard.py` does the rest. Do not write chart code by hand and do not read `components/index.jsx`: `components/CATALOG.md` has everything you need.

## 1. Brief: ask once
Read the request, then ask in **one** numbered message only what it does not answer:
1. **Purpose:** what decision will this dashboard help someone make?
2. **Audience and rhythm:** who reads it, and how often (live, daily, monthly)?
3. **KPIs:** for each, the exact definition (numerator, denominator, filters) and any target. Ask whether higher is better when it is not obvious (cost, churn, wait time).
4. **Data source:** SQL database or MCP server, CSV or Excel file, pasted numbers, or "sample data for a mock-up".
5. **Time:** period shown, comparison (previous period, target, same period last year), granularity.
6. **Output:** React (default; runs as a Claude artifact) or a Power BI theme plus page plan.

If the user says "just build it", use the defaults (closest layout, previous-period comparison, monthly, React) and list them at the top of the reply. Never invent numbers: with no data source, the dashboard uses sample data and says so in its title (`"sample_data": true`).

## 2. Pick a base layout
Read the `_about` line of each file in `layouts/` (not the whole file) and start from the closest:

| Layout | For |
|---|---|
| `executive-overview` | Leadership, monthly: headline KPIs, one trend, one breakdown, goals |
| `operations-monitor` | Daily ops: health KPIs, volume vs rate, when load happens, rows needing action |
| `funnel-conversion` | Pipeline or journey: drop-off by stage, conversion over time, outcome by source |
| `category-deep-dive` | Analyst view of one dimension: share, ranking over time, two measures compared |

Copy it to the working folder as `spec.json`, then change only what the brief needs: title, KPIs, sections, data. Use `components/CATALOG.md` to swap or add a section; it lists every component, its props and its data row shape.

## 3. Get the data into the spec
- **SQL or MCP:** aggregate in the query to exactly the row shape the catalog asks for (for example `{period, revenue, target}`). Use the `sql-analyst` skill if it is installed.
- **CSV or Excel:** aggregate with pandas to the same shape.
- **Pasted numbers:** put them in as given; ask about any that are ambiguous.
- Keep each dataset under 1,000 rows (the script refuses more). Large data goes in a separate JSON file and `"data": "data.json"`.
- Percentages are fractions (0.12) with `"kind": "percent"`.
- Every KPI gets a `definition`; the tile shows it as a footnote.

## 4. Build
- **React:** `python scripts/build_dashboard.py spec.json --out Dashboard.jsx` (the script path is relative to this skill's folder). It checks the spec first and stops with a plain message naming the section, row and key at fault: fix the spec and run it again. The output is one self-contained file that needs only `react` and `recharts`. Show it as a React artifact, or add it to the user's app.
- **Power BI:** `python powerbi/theme_from_tokens.py brand/tokens.json` writes `theme.json` (import via View > Themes > Browse for themes). Then give a page plan: one line per visual, in the order of the chosen layout, with the Power BI visual matching each catalog component and its measure written as DAX.
- **Company brand:** if the user has brand colours or fonts, write them into a copy of `brand/tokens.json` once, set `"tokens": "<path>"` in the spec, and reuse that file for every later dashboard.

## 5. Check before handing over
- The build printed no warnings, or each warning is fixed or explained.
- Each KPI has a definition and the data source is named in the subtitle or a footnote.
- `higherIsBetter` is right for every KPI (a fall in churn is good news).
- Colour is never the only signal: changes show ▲ or ▼, flags show ⚠.
- Real numbers and sample numbers are clearly labelled.

Hand over the dashboard and `spec.json`. To change the dashboard later, edit the spec and run the script again; never edit `Dashboard.jsx` by hand.
