# Example answer

**Question:** "Which merchant category had the highest fraud rate last month?"

**Assumptions stated:** "Last month" = the latest full calendar month in the data (the data ends on 30 Nov, so November). Fraud = `is_fraud = 1` at transaction level.

**Answer**

Electronics had the highest fraud rate in November: 3.1% (62 of 2,004 transactions), about 2.5 times the overall rate of 1.2%.

| Category | Transactions | Fraud | Fraud rate |
|---|---|---|---|
| Electronics | 2,004 | 62 | 3.1% |
| Travel | 1,180 | 24 | 2.0% |
| Online retail | 3,410 | 51 | 1.5% |
| All categories | 20,000 | 240 | 1.2% |

How: fraud transactions divided by all transactions per merchant category, November only. Categories with under 30 transactions are left out (1 category).

<details><summary>SQL</summary>

```sql
SELECT m.category,
       COUNT(*) AS transactions,
       SUM(t.is_fraud) AS fraud,
       1.0 * SUM(t.is_fraud) / NULLIF(COUNT(*), 0) AS fraud_rate
FROM transactions t
JOIN merchants m ON m.id = t.merchant_id
WHERE t.created_at >= '2026-11-01' AND t.created_at < '2026-12-01'
GROUP BY m.category
HAVING COUNT(*) >= 30
ORDER BY fraud_rate DESC;
```
</details>

(Numbers above are illustrative, to show the format.)
