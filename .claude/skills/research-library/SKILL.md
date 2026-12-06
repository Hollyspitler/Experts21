---
name: research-library
description: Find, read and cite the Miami coffee shop research in docs/ (files 01 to 08). Use whenever an answer needs a figure, rule, price, rent, wage, competitor or risk from the research, so every number is quoted with its source file, its own source and date, and any "To verify" caveat.
---

# Read and cite the research files

The research lives in `docs/`. It is dated **December 2026**. Start with your own main files (listed in your agent prompt), then search the rest.

| File | Topic |
|---|---|
| `docs/README.md` | Index, key findings, the five open decisions |
| `docs/01-market.md` | Market size, Miami demand drivers, seasonality |
| `docs/02-target-customers.md` | Demographics, customer segments, expectations |
| `docs/03-competitors.md` | Specialty cafés, ventanitas, chains, gaps |
| `docs/04-costs.md` | Rent by submarket, startup budget, monthly P&L, scenarios, break-even |
| `docs/05-permits-licenses.md` | Business setup, zoning, build-out permits, licenses, timeline |
| `docs/06-staffing.md` | Wage rules, pay, team size, hiring, compliance |
| `docs/07-marketing.md` | Positioning, channels, launch plan, event calendar, pricing, metrics |
| `docs/08-risks.md` | Risk register, early warning signs |
| `docs/expert-roster.md` | Who the experts are and which skills they use |

## Steps

1. Use Grep on `docs/` for the key term (for example `NNN`, `tip credit`, `Coral Way`, `break-even`) before reading whole files.
2. Read the matching section in full so the number keeps its context (assumptions, ranges, footnotes).
3. Quote the figure with a citation in this form: `($89.13/sf/yr Brickell asking rent, docs/04-costs.md, C&W Q2 2025)`.
4. Check the file's **To verify** list. If the figure is on it, say so: "flagged To verify in 04-costs.md".
5. If the research does not cover the point, say "not in the research" and either use `web-verification` (if you have it) or mark the item as an assumption.

## Rules

- Never present an estimate as a fact. Keep ranges as ranges (for example "$300k–$450k").
- Prefer the research's own base case for consistency: 1,200 sf, $8.50 average ticket, 250 transactions/day, ~$64k monthly sales, break-even ~200 transactions/day.
- Note the age of a source when it is older than 12 months (for example the Q2 2025 rent data).
- End answers that use numbers with a short **Sources and checks** list: files used, and items still to verify.
