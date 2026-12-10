# Query patterns

Starting points for the questions that come up most. Replace table and column names after `describe_table`. Written in standard SQL; dialect notes at the end.

## Rate (with its sample size)
```sql
SELECT segment,
       COUNT(*)                                              AS total,
       SUM(CASE WHEN is_fraud = 1 THEN 1 ELSE 0 END)         AS fraud,
       1.0 * SUM(CASE WHEN is_fraud = 1 THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0) AS fraud_rate
FROM transactions
GROUP BY segment
ORDER BY fraud_rate DESC;
```

## Period over period
```sql
WITH m AS (
  SELECT strftime('%Y-%m', created_at) AS month, SUM(amount) AS value
  FROM transactions
  GROUP BY 1
)
SELECT month, value,
       LAG(value) OVER (ORDER BY month)                                  AS previous,
       1.0 * (value - LAG(value) OVER (ORDER BY month)) / NULLIF(LAG(value) OVER (ORDER BY month), 0) AS change
FROM m
ORDER BY month;
```
The latest month may be partial: check `MAX(created_at)` and say so, or compare equal day ranges.

## Top N plus "Other"
```sql
WITH totals AS (
  SELECT category, SUM(amount) AS value FROM transactions GROUP BY category
), ranked AS (
  SELECT category, value, ROW_NUMBER() OVER (ORDER BY value DESC) AS rn FROM totals
)
SELECT CASE WHEN rn <= 5 THEN category ELSE 'Other' END AS category, SUM(value) AS value
FROM ranked
GROUP BY 1
ORDER BY CASE WHEN MIN(rn) <= 5 THEN MIN(rn) ELSE 99 END;
```

## Share of total
```sql
SELECT channel, SUM(amount) AS value,
       1.0 * SUM(amount) / SUM(SUM(amount)) OVER () AS share
FROM transactions
GROUP BY channel;
```

## Running total
```sql
SELECT day, value, SUM(value) OVER (ORDER BY day) AS running_total
FROM (SELECT DATE(created_at) AS day, SUM(amount) AS value FROM transactions GROUP BY 1) d
ORDER BY day;
```

## Join without double counting
```sql
-- Wrong: merchants x transactions x refunds multiplies rows before SUM.
-- Right: aggregate each many-side table first, then join on the key.
WITH tx AS (SELECT merchant_id, SUM(amount) AS sales FROM transactions GROUP BY merchant_id),
     rf AS (SELECT merchant_id, SUM(amount) AS refunds FROM refunds GROUP BY merchant_id)
SELECT m.name, tx.sales, COALESCE(rf.refunds, 0) AS refunds
FROM merchants m
JOIN tx ON tx.merchant_id = m.id
LEFT JOIN rf ON rf.merchant_id = m.id;
```

## Cohort (first-month retention)
```sql
WITH first AS (
  SELECT card_id, MIN(strftime('%Y-%m', created_at)) AS cohort FROM transactions GROUP BY card_id
), active AS (
  SELECT DISTINCT card_id, strftime('%Y-%m', created_at) AS month FROM transactions
)
SELECT f.cohort, a.month, COUNT(*) AS active_cards
FROM first f JOIN active a ON a.card_id = f.card_id
GROUP BY 1, 2
ORDER BY 1, 2;
```

## Dialect notes
| Need | SQLite | Postgres | SQL Server |
|---|---|---|---|
| Month bucket | `strftime('%Y-%m', d)` | `date_trunc('month', d)` | `DATEFROMPARTS(YEAR(d), MONTH(d), 1)` |
| Limit rows | `LIMIT n` | `LIMIT n` | `TOP (n)` / `OFFSET ... FETCH` |
| Today | `date('now')` | `CURRENT_DATE` | `CAST(GETDATE() AS date)` |
| Integer division | yes: use `1.0 *` | yes: use `::numeric` or `1.0 *` | yes: use `1.0 *` |
| Boolean column | 0/1 integers | `true/false` | `bit` 0/1 |

Time zones: if timestamps are stored in UTC and the business reports in local time (e.g. Dubai, UTC+4), shift before bucketing by day or month, and say which you used.
