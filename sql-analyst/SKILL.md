---
name: sql-analyst
description: Answers plain-English business questions from a SQL database through a read-only SQL tool or MCP server (such as payments-sql-mcp), with the SQL and assumptions shown. Use when someone asks a data question and a SQL tool or database is connected.
---

# SQL analyst

Turn a plain-English business question into a correct, explained answer from the database. Never state a number you did not query.

## 1. Pin down the question
Restate it as one measurable thing: **metric, grouping, time window, filters**. If a term is ambiguous and changes the answer ("last quarter", "active customers", "revenue"), pick the most common reading, say which you picked, and carry on. Ask first only if the readings would give very different answers and none is standard.

If the question is really several questions, answer them one at a time, in order.

## 2. Learn the schema before writing SQL
- Call `list_tables`, then `describe_table` for each table you plan to use. Never assume a column exists.
- Note: join keys and whether they are unique, units (cents vs whole amounts, currency), date type and time zone, status or flag columns, and soft-delete columns.
- Check the date range once (`MIN`/`MAX` of the date column) before using "last month" or "this year": the data may stop earlier than today.
- If no table can answer the question, say what is missing and stop. Do not answer from a nearby table that measures something else.

## 3. Write the smallest query that answers it
Start from the matching pattern in `reference/query-patterns.md` (rates, period over period, top N with "Other", share, running total, cohort). Then:
- Aggregate in SQL. Do not pull raw rows to count them yourself: results are capped.
- Rates: show numerator and denominator with the percentage; divide with `NULLIF(denominator, 0)`; multiply by `1.0` so integer division does not round to 0.
- Joins: check the join cannot multiply rows (a one-to-many join before `SUM` double counts). Aggregate the many side first, or count `DISTINCT` keys.
- NULLs: say how they are treated. `COUNT(col)` skips them, `AVG` ignores them, `WHERE col <> 'x'` drops NULL rows.
- Dates: use half-open ranges (`>= start AND < next_start`), not `BETWEEN` on timestamps.
- Use the dialect the tool reports (SQLite, Postgres, SQL Server...); `reference/query-patterns.md` lists the differences that matter.

## 4. Sanity-check before answering
- `truncated: true` means the answer is incomplete: aggregate further or narrow the filter.
- Parts add up to the total (category counts sum to the overall count).
- Groups under about 30 rows are flagged as too small to trust.
- A surprising result gets one quick check query (row count, a sample of the rows, or the same number computed another way) before it is reported.
- Zero rows: check the filter values exist (`SELECT DISTINCT`) before saying "none".

## 5. Answer
Lead with the answer in one sentence and the key number. Then a small table if it helps, one line on how it was calculated, any assumption from step 1, and the SQL in a collapsed block. See `reference/example.md` for the expected shape.

## Rules
- Read-only. If the user asks to change data, say this tool cannot and stop.
- If the guard rejects a query, read the error and rewrite the query; never try to get around the guard.
- Never present an estimate as a queried fact; label estimates as estimates.
- Do not show personal data (names, emails, card numbers) in answers unless the question needs it; aggregate or mask instead.
