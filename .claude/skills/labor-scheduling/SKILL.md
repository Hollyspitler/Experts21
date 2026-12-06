---
name: labor-scheduling
description: Build staff schedules by hour of day from expected sales, keep labor cost on target, and stay within wage rules. Use for weekly schedules, staffing models, labor budgets, and seasonal adjustments.
allowed-tools: Bash(python3 *)
---

# Schedule staff to sales

## Reference (docs/06-staffing.md)
| Time | Weekday | Weekend |
|---|---|---|
| 6:30–7:00 open | 2 | 2 |
| 7:00–10:30 rush | 3–4 | 3 |
| 10:30–14:00 | 2–3 | 4 (brunch) |
| 14:00–17:00 | 2 | 3 |
| 17:00–close | 1–2 | 2 |
Base case: ~800–900 paid hourly hours/month, ~$17/hr average, hourly labor ~22% of sales; total labor target 30–35% incl. manager and taxes.

## Steps
1. Get forecast transactions by hour and day (from POS or the base case shape × `seasonality-planning` index).
2. Convert to staff needed using a throughput standard (e.g., ~30–40 drinks/hour per barista on bar; adjust for food).
3. Build shifts (4–8 h), cover opening/closing duties, breaks, training shifts.
4. Check: weekly hours per person (overtime > 40), minors, the $15 floor, predictable schedules (retention).
5. Compute labor $ and labor % of forecast sales; adjust to target.

## Output
Weekly grid (day × hour → headcount), shift list, total hours, labor $, labor %, and notes for summer/peak.

## Rules
- Warning sign: labor > 38% of sales two months running (docs/08-risks.md).
- Cross-train so 2 people can run a slow evening safely.
