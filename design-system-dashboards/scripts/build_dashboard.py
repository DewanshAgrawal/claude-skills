"""Build one self-contained React dashboard (Dashboard.jsx) from a small JSON spec.

The model writes only the spec (layout, KPIs, which component shows which data);
this script adds the shared components, brand tokens and data, so no chart code
is written by hand. The output runs as a Claude React artifact or in any React
app that has `react` and `recharts`.

Usage:
    python scripts/build_dashboard.py SPEC.json [--out Dashboard.jsx]

Spec (see layouts/*.json for complete examples):
{
  "title": "Payments overview",
  "subtitle": "October vs September",          optional
  "sample_data": false,                         true adds "(sample data)" to the title
  "tokens": "brand/tokens.json",                optional, relative to the skill folder
  "data": { "trend": [ ... ], "by_category": [ ... ] },   or a path to a JSON file
  "kpis": [ { "label": "...", "value": 123, ... } ],
  "sections": [ { "component": "TrendChart", "props": { "title": "...", "data": "@trend", ... } } ]
}
A prop value written as "@name" is replaced by the dataset `name` from "data".
"""
import argparse
import json
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
COMPONENTS = SKILL / "components" / "index.jsx"

# Required props per component. Keep in step with CATALOG.md.
REQUIRED = {
    "KpiTile": ["label", "value"],
    "TrendChart": ["title", "data", "series"],
    "BarChart": ["title", "data"],
    "StackedBar": ["title", "data", "series"],
    "ComboChart": ["title", "data", "bar", "line"],
    "RankChart": ["title", "data", "items"],
    "ShareBar": ["title", "data"],
    "BulletList": ["title", "data"],
    "Funnel": ["title", "data"],
    "Heatmap": ["title", "data", "rows", "cols"],
    "ScatterPlot": ["title", "data", "xLabel", "yLabel"],
    "DataTable": ["title", "rows", "columns"],
}
# Keys every row of the component's dataset must have. Keep in step with CATALOG.md.
ROW_KEYS = {
    "TrendChart": ["period"], "BarChart": ["name", "value"], "StackedBar": ["name"],
    "ComboChart": ["period"], "RankChart": ["period"], "ShareBar": ["name", "value"],
    "BulletList": ["name", "value", "target"], "Funnel": ["name", "value"],
    "Heatmap": ["row", "col", "value"], "ScatterPlot": ["name", "x", "y"],
}
KINDS = {"number", "currency", "percent"}
# Embedded data is shipped inside the page; beyond this, aggregate in SQL first.
MAX_ROWS_PER_DATASET = 1000
MAX_KPIS = 6


class SpecError(ValueError):
    pass


def load_json(value, base: Path):
    if isinstance(value, str):
        p = (base / value).resolve()
        if not p.exists():
            raise SpecError(f"File not found: {value}")
        return json.loads(p.read_text())
    return value


def jsx_value(v, data: dict) -> str:
    if isinstance(v, str) and v.startswith("@"):
        key = v[1:]
        if key not in data:
            raise SpecError(f'"{v}" refers to a dataset that is not in "data". Datasets: {sorted(data)}')
        return f"DATA[{json.dumps(key)}]"
    return json.dumps(v, ensure_ascii=False)


def props_to_jsx(props: dict, data: dict) -> str:
    return " ".join(f"{k}={{{jsx_value(v, data)}}}" for k, v in props.items())


def resolve(v, data: dict):
    return data.get(v[1:]) if isinstance(v, str) and v.startswith("@") else v


def check_shape(i: int, comp: str, props: dict, data: dict) -> None:
    """Catch the mistakes that would otherwise render as an empty or wrong chart."""
    where = f"sections[{i}] {comp}"
    for k, v in props.items():
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", k):
            raise SpecError(f'{where}: "{k}" is not a valid prop name.')
        if k.lower().endswith("kind") and v not in KINDS:
            raise SpecError(f'{where}: {k} must be one of {sorted(KINDS)}, not "{v}".')
    rows = resolve(props.get("rows" if comp == "DataTable" else "data"), data)
    if not isinstance(rows, list) or not rows:
        raise SpecError(f"{where}: its data is empty or not a list of rows.")
    if not all(isinstance(r, dict) for r in rows):
        raise SpecError(f"{where}: every data row must be an object.")
    need = list(ROW_KEYS.get(comp, []))
    for key in ("series",):
        need += [s["key"] for s in props.get(key, [])]
    for key in ("bar", "line"):
        if key in props:
            need.append(props[key]["key"])
    if comp == "RankChart":
        need += list(props["items"])
    if comp == "DataTable":
        need += [c["key"] for c in props["columns"]]
    for n, r in enumerate(rows):
        gap = [k for k in need if k not in r]
        if gap:
            raise SpecError(f"{where}: row {n} of its data has no {gap}. Row keys: {sorted(r)}")
    if comp == "Heatmap":
        stray = {(r["row"], r["col"]) for r in rows if r["row"] not in props["rows"] or r["col"] not in props["cols"]}
        if stray:
            raise SpecError(f"{where}: cells {sorted(stray)[:3]} use a row or col not listed in rows/cols.")


def validate(spec: dict, data: dict) -> list:
    warnings = []
    if not spec.get("title"):
        raise SpecError('Spec needs a "title".')
    kpis = spec.get("kpis", [])
    if len(kpis) > MAX_KPIS:
        raise SpecError(f"{len(kpis)} KPI tiles; keep it to {MAX_KPIS} or fewer and move the rest into a table.")
    for i, k in enumerate(kpis):
        for r in REQUIRED["KpiTile"]:
            if r not in k:
                raise SpecError(f'kpis[{i}] is missing "{r}".')
        if k.get("kind", "number") not in KINDS:
            raise SpecError(f'kpis[{i}]: kind must be one of {sorted(KINDS)}.')
        if k.get("kind") != "percent" and isinstance(k.get("value"), (int, float)) and 0 < abs(k["value"]) < 1 and "%" in k["label"]:
            warnings.append(f'kpis[{i}] "{k["label"]}" looks like a rate; set "kind": "percent" so 0.12 shows as 12%.')
        if "definition" not in k:
            warnings.append(f'kpis[{i}] "{k["label"]}" has no "definition"; readers will not know how it is calculated.')
    for i, s in enumerate(spec.get("sections", [])):
        comp = s.get("component")
        if comp not in REQUIRED:
            raise SpecError(f'sections[{i}]: unknown component "{comp}". Use one of: {", ".join(REQUIRED)}.')
        props = s.get("props", {})
        missing = [r for r in REQUIRED[comp] if r not in props]
        if missing:
            raise SpecError(f'sections[{i}] {comp} is missing {missing}.')
        check_shape(i, comp, props, data)
    for name, rows in data.items():
        if isinstance(rows, list) and len(rows) > MAX_ROWS_PER_DATASET:
            raise SpecError(f'Dataset "{name}" has {len(rows)} rows; aggregate it to {MAX_ROWS_PER_DATASET} or fewer before embedding.')
    return warnings


def component_source() -> str:
    src = COMPONENTS.read_text()
    src = re.sub(r'^import[\s\S]*?;\n', "", src, flags=re.M)          # drop imports; header re-adds them
    src = re.sub(r'^export (function|const) ', r'\1 ', src, flags=re.M)
    return src.strip()


def build(spec: dict, base: Path) -> tuple[str, list]:
    data = load_json(spec.get("data", {}), base) or {}
    tok = spec.get("tokens", "brand/tokens.json")
    # A brand file next to the spec wins; otherwise use the skill's own.
    tokens = load_json(tok, base if isinstance(tok, str) and (base / tok).exists() else SKILL)
    warnings = validate(spec, data)

    title = spec["title"] + (" (sample data)" if spec.get("sample_data") else "")
    kpis = ",\n        ".join(f"<KpiTile key={{{i}}} {props_to_jsx(k, data)} />" for i, k in enumerate(spec.get("kpis", [])))
    sections = "\n      ".join(f"<{s['component']} {props_to_jsx(s.get('props', {}), data)} />" for s in spec.get("sections", []))

    header = """// Generated by design-system-dashboards/scripts/build_dashboard.py. Edit the spec, not this file.
import React, { createContext, useContext } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart as RBarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend, AreaChart, Area, ComposedChart, ScatterChart, Scatter, ZAxis,
} from "recharts";
"""
    body = f"""
const TOKENS = {json.dumps(tokens, indent=2, ensure_ascii=False)};

const DATA = {json.dumps(data, ensure_ascii=False)};

export default function Dashboard() {{
  return (
    <DashboardShell
      tokens={{TOKENS}}
      title={{{json.dumps(title, ensure_ascii=False)}}}
      subtitle={{{json.dumps(spec.get("subtitle", ""), ensure_ascii=False)}}}
      kpis={{[
        {kpis}
      ]}}
    >
      {sections}
    </DashboardShell>
  );
}}
"""
    return header + "\n" + component_source() + "\n" + body, warnings


def main() -> None:
    ap = argparse.ArgumentParser(description="Build Dashboard.jsx from a JSON spec")
    ap.add_argument("spec")
    ap.add_argument("--out", default="Dashboard.jsx")
    a = ap.parse_args()
    spec_path = Path(a.spec).resolve()
    try:
        jsx, warnings = build(json.loads(spec_path.read_text()), spec_path.parent)
    except (SpecError, json.JSONDecodeError) as e:
        sys.exit(f"Spec error: {e}")
    Path(a.out).write_text(jsx)
    for w in warnings:
        print(f"Warning: {w}")
    print(f"Wrote {a.out}")


if __name__ == "__main__":
    main()
