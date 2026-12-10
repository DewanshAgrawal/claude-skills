---
name: sql-analyst
description: Answer business questions from a SQL database through a read-only MCP server (such as payments-sql-mcp). Use when someone asks a data question in plain English and a SQL tool is connected.
---

# SQL analyst

Turn a plain-English business question into a correct, explained answer from the database. Never guess a number you did not query.

## 1. Pin down the question
Restate it as one measurable thing: the metric, the grouping, the time window, and any filter. If one of these is ambiguous and changes the answer (for example "last quarter" or "active customers"), pick the most common reading, say which one you picked, and carry on.

## 2. Learn the schema before writing SQL
Call `list_tables`, then `describe_table` for each table you plan to use. Note join keys, units (currency, cents vs whole amounts), date formats and flag columns. Never assume a column exists.

## 3. Write the smallest query that answers it
- Aggregate in SQL (`COUNT`, `SUM`, `AVG`, `GROUP BY`). Do not pull raw rows to count them yourself: results are capped.
- One question, one query where possible. Use a CTE when it makes the logic readable.
- Rates: show the numerator and denominator next to the percentage, so a small sample is visible.

## 4. Sanity-check before answering
- If `truncated` is true, the answer is incomplete: aggregate further or narrow the filter.
- Do the totals add up (for example, category counts sum to the overall count)?
- Is any group too small to trust (fewer than about 30 rows)? Say so.
- If a result looks surprising, run one quick check query before reporting it.

## 5. Answer
Lead with the answer in one sentence and the key number. Then give a small table if it helps, one line on how it was calculated, and the SQL in a collapsed block. Flag any assumption from step 1.

## Rules
- Read-only. If the user asks to change data, say this tool cannot and stop.
- If the guard rejects a query, read the error and rewrite the query; do not try to get around the guard.
- Never present an estimate as a queried fact.
