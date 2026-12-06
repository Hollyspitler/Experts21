---
name: capital-planning
description: Size how much money to raise, compare SBA 7(a) loans, other debt, investors and owner cash, and plan the reserve. Use for the funding-mix decision, months of reserve cash, loan sizing, or investor terms.
allowed-tools: Bash(python3 *)
---

# Plan funding

## Steps

1. **Uses of funds:** startup budget (docs/04-costs.md 4.2) + contingency (10–15%) + working capital reserve (4–6 months of operating costs; the most underfunded line) + pre-opening rent from lease signing to opening (6–12 months of permits/build-out, less any free rent).
2. **Sources of funds:** owner cash, SBA 7(a) loan, equipment financing/leasing, friends-and-family notes, equity investors, landlord build-out allowance.
3. For each debt option estimate: amount, rate, term, monthly payment, collateral, personal guarantee, equity injection required (SBA lenders often ask for ~10%+ of project cost; confirm current SBA rules with `web-verification`).
4. For equity: share given up, investor rights, payback expectations.
5. Test the plan with `financial-modeling`: debt service vs. operating profit in the slow and base cases (base operating profit is only ~$6k/month before debt).

## Output
Sources-and-uses table, monthly debt service, debt service coverage in each scenario, months of runway at the slow case, and a recommended mix with reserve months.

| Uses | $ | | Sources | $ |
|---|---|---|---|---|

## Rules
- Arrange financing before signing the lease (docs/08-risks.md risk 1).
- Reserve recommendation must survive: slow start + a 5-day storm closure + summer dip.
- Planning guidance only; terms must come from lenders and a Florida attorney/accountant.
