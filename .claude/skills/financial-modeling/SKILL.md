---
name: financial-modeling
description: Build and update the café's profit and loss model, cash flow, break-even and slow/base/strong scenarios. Use for any question about profit, break-even transactions, cash burn, runway, or the financial effect of a decision (site, concept, price, wage, rent).
allowed-tools: Bash(python3 *)
---

# Build financial models

## Base case (from `docs/04-costs.md` 4.3)
- 1,200 sf, open ~11 h/day, 7 days; $8.50 average ticket; 250 transactions/day; 30 days → **$63,750/month**.
- COGS 30%; hourly labor ~$14,000 (825 h × ~$17); manager $5,000; payroll taxes/benefits ~20% of payroll ($3,800); occupancy $7,500; card fees ~2.8%; utilities $1,500; insurance $1,000; marketing $1,300; R&M $700; software $500; supplies $600; accounting/legal $500; misc $400.
- Operating profit ≈ $6,000 (9%) before debt service and depreciation.
- Fixed costs ≈ $33k/month; contribution margin ≈ 65% → **break-even ≈ $51k/month ≈ 200 transactions/day**. Each +$1 ticket ≈ −20 transactions/day.
- Scenarios: slow 175 × $8.00; base 250 × $8.50; strong 350 × $9.00.

## Steps

1. State every assumption that differs from the base case, in a table.
2. Compute with Python (`python3 -c` or a short script) so the math is checkable; show formulas, not just results.
3. Always produce: monthly P&L, break-even (sales and transactions/day), and the three scenarios.
4. For cash flow, add startup spend, loan proceeds and debt service, ramp-up (months 1–6 at the slow case), seasonality (see `seasonality-planning`), and the reserve. Report the lowest cash point and the month it happens.
5. Run sensitivity on the drivers that matter: ticket, transactions, rent, wage rate, COGS %.

## Output
Assumptions table → P&L table → break-even → scenarios → sensitivity → **what this means** in 3 bullets.

## Rules
- Benchmarks: COGS 25–32%, total labor 30–35%, occupancy ≤ 10–12%, successful shops 10–20% net.
- Warning signs (docs/08-risks.md): COGS > 33% or labor > 38% two months running; reserve < 2 months of fixed costs.
- Round sensibly and label estimates.
