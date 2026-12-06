---
name: kpi-tracking
description: Define and build dashboards for transactions, average ticket, COGS, labor, reviews, loyalty and repeat visits, with targets and alert thresholds. Use when setting up reporting, reviewing performance, or checking early warning signs.
allowed-tools: Bash(python3 *)
---

# Track performance metrics

## Metrics and targets (docs/04-costs.md, 07-marketing.md, 08-risks.md)

| KPI | Target | Alert |
|---|---|---|
| Transactions/day (by daypart) | 250 base; 200 break-even | < 150 after month 3; < 200 after month 6 |
| Average ticket | $8.50+ | falling 3 weeks running |
| COGS % | 25–32% (30% base) | > 33% two months running |
| Total labor % | 30–35% | > 38% two months running |
| Occupancy % | ≤ 10–12% | |
| Cash reserve | ≥ 4–6 months fixed costs | < 2 months |
| Google rating / reviews | 4.7+ / 100+ in first 90 days | < 4.5 |
| Loyalty share of sales; 30-day repeat rate | rising | |
| App order share | rising | |
| Marketing cost per new loyalty member | | |
| Social followers and engagement rate | | |

## Steps
1. Define each KPI precisely (formula, data source: POS, payroll, accounting, Google, loyalty app; frequency).
2. Set targets and alert thresholds; adjust for season.
3. Build the report: weekly flash (sales, transactions, ticket, labor %) and monthly P&L KPIs. Use Python for calculations on exported CSVs if data is provided.
4. Explain the cause of any alert and the action.

## Output
KPI table with actual vs. target and status (green/amber/red), and 3 actions.
