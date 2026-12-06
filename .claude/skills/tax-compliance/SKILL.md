---
name: tax-compliance
description: Apply Florida and Miami-Dade sales tax, local resort taxes, payroll and reemployment tax, and yearly filing rules to the café. Use for POS tax setup, pricing with tax, payroll setup, entity choice tax effects, and the tax calendar.
---

# Handle tax rules

## Rules in the research (docs/05-permits-licenses.md, 04-costs.md)
- **Sales tax:** Miami-Dade 7% (6% state + 1% county surtax). Register with Florida DOR (Form DR-1). Check extra local taxes (for example Miami Beach resort tax on food and beverage).
- **Commercial rent:** sales tax repealed Oct 1, 2025 (HB 7031).
- **Reemployment tax:** register with Florida DOR at first hire.
- **Federal:** EIN; payroll withholding, FICA, FUTA; tip reporting (Form 8027 rules for large food and beverage establishments where tipping is customary; check applicability).
- **Local business tax:** city BTR + county Local Business Tax Receipt, both expire **Sept 30**.
- **Sunbiz annual report:** due **May 1** (~$138.75 for an LLC, $400 late fee).

## Steps
1. Identify jurisdiction (city vs. unincorporated) and any resort-tax area.
2. List each tax: who collects, rate/base, filing frequency, due dates, registration step.
3. For POS: taxable vs. exempt items (check Florida rules for food sold for on-premises vs. to-go, bakery items, beans), tax-inclusive vs. added pricing.
4. Feed dates to `compliance-calendar`.

## Output
Tax register table (tax, agency, rate, frequency, next due, setup status) and open questions for the CPA.

## Rules
- Verify current rates and taxable-item rules with `web-verification` or Florida DOR before relying on them.
- Planning guidance only; a Florida CPA confirms.
