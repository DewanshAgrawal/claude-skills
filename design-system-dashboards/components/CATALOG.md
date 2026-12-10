# Component catalog

Read this instead of `index.jsx`. One entry per component: when to use it, its props (**bold** = required) and the shape of each data row. `build_dashboard.py` checks every rule here before it writes anything.

`kind` is always one of `number`, `currency`, `percent`. Percent values are fractions: `0.12` shows as 12%.
A prop value `"@name"` means the dataset `name` from the spec's `data`.

| Component | Use it when the question is... | Props | Each data row |
|---|---|---|---|
| `KpiTile` (goes in `kpis`, not `sections`) | "What is the number now, and is it on track?" | **label**, **value**, previous, target, kind, higherIsBetter, definition, trend (list of numbers for a sparkline) | (none) |
| `TrendChart` | "How has it moved over time?" (1 to 4 series) | **title**, **data**, **series** `[{key,label}]`, kind, area, stacked, footnote | `{period, <series key>: number}` |
| `BarChart` | "Which category is biggest?" | **title**, **data**, kind, horizontal (default true), footnote | `{name, value}` |
| `StackedBar` | "How does each category split?" | **title**, **data**, **series** `[{key,label}]`, kind, stacked (false = grouped), footnote | `{name, <series key>: number}` |
| `ComboChart` | "Volume and a rate on one timeline" | **title**, **data**, **bar** `{key,label}`, **line** `{key,label}`, barKind, lineKind (default percent), footnote | `{period, <bar key>, <line key>}` |
| `RankChart` | "How has the ranking changed?" | **title**, **data**, **items** (names, in legend order), footnote | `{period, <item>: rank}` (1 = top) |
| `ShareBar` | "What is each part's share of the whole?" | **title**, **data**, footnote | `{name, value}` (shares are computed) |
| `BulletList` | "Are we hitting each target?" | **title**, **data**, kind, higherIsBetter, footnote | `{name, value, target}` |
| `Funnel` | "Where do people drop off?" | **title**, **data** (in stage order), kind, footnote | `{name, value}` |
| `Heatmap` | "When or where does it concentrate?" (e.g. day x hour) | **title**, **data**, **rows**, **cols** (display order), kind, footnote | `{row, col, value}` |
| `ScatterPlot` | "How do two measures relate?" | **title**, **data**, **xLabel**, **yLabel**, xKind, yKind, footnote | `{name, x, y, size?}` |
| `DataTable` | "Which rows need action?" | **title**, **rows**, **columns** `[{key,label,kind?,threshold?,higherIsBetter?}]`, footnote | one key per column |

## Picking well
- At most 6 KPI tiles; anything more goes in a `DataTable`.
- More than 4 parts of a whole: `BarChart`, not `ShareBar`. No pie charts.
- More than 4 lines on a `TrendChart`: keep the top 3 and group the rest as "Other", or use `RankChart`.
- A rate next to its volume: `ComboChart`, so a high rate on tiny volume is visible.
- `DataTable` `threshold` flags a cell (red and ⚠) when it is below the threshold, or above it if `higherIsBetter` is false.
- Long category names read better with `horizontal: true` (the default).

## Adding a component
Add it to `index.jsx` (styles only from tokens, `isAnimationActive={false}`, `initialDimension` on `ResponsiveContainer`), then add its required props to `REQUIRED` and its row keys to `ROW_KEYS` in `scripts/build_dashboard.py`, and a row to this table.
