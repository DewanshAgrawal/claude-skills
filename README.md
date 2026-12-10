# Claude Skills

Skills I've designed and written for Claude: reusable instructions that turn a multi-step workflow into something Claude does the same way every time. Each folder holds one skill as a `SKILL.md`.

| Skill | What it does |
|---|---|
| [design-system-dashboards](design-system-dashboards/SKILL.md) | Builds a dashboard in the company's own design language from a list of KPIs. A short brief, then one of four base layouts and a small JSON spec; a script assembles 12 pre-made on-brand chart components (KPI tiles with sparklines, trend, bar, stacked, combo, ranking, share, goals, funnel, heatmap, scatter, table) driven by one `tokens.json`. Also generates a matching Power BI theme. |
| [doc-format-saver](doc-format-saver/SKILL.md) + [doc-from-format](doc-from-format/SKILL.md) | A pair. Make a document once (say, a monthly newsletter), say "save this format", and the structure, tone, fixed text and the questions to ask are saved as a recipe. Next time, ask for the document by name: it asks only what's missing and fills in the saved skeleton, so every issue looks the same. |
| [sql-analyst](sql-analyst/SKILL.md) | Answers plain-English business questions through a read-only SQL MCP server: schema first, aggregate in SQL, sanity-check, then explain, with tested query patterns for rates, period over period, top N, shares and cohorts. Pairs with [payments-sql-mcp](https://github.com/DewanshAgrawal/payments-sql-mcp). |
| [request-triage](request-triage/SKILL.md) | Classifies an inbound customer request, routes it to an owner from a routing table, and drafts a reply for a person to approve. Handles several asks in one message, other languages, spam, security issues and pasted personal data, with worked examples. |

## Design choices

- **A person approves anything customer-facing.** Skills draft; people send.
- **Ask once, then work.** Skills gather every missing input in a single message instead of a back-and-forth.
- **One source of truth for design.** Dashboards read colours, fonts and spacing from `tokens.json`, so a rebrand is a one-file change.
- **Bases, not blank pages.** Each skill ships the reusable pieces it needs (components, layouts, query patterns, skeletons, worked examples) so Claude fills in a base instead of writing from scratch. That keeps output consistent and uses fewer tokens.
- **No invented facts.** Each skill says what to do when data is missing, instead of letting the model fill the gap.

## Using them

- **Claude Code:** copy a skill folder into `~/.claude/skills/` (or `.claude/skills/` in a project).
- **Claude apps:** zip the skill folder and upload it in the Skills section of Settings.

The dashboards need `react` and `recharts`. Try one: `python design-system-dashboards/scripts/build_dashboard.py design-system-dashboards/layouts/executive-overview.json --out Dashboard.jsx` (sample data).
