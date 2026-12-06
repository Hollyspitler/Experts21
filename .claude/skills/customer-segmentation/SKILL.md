---
name: customer-segmentation
description: Turn demographic and behavior data into Miami customer segments and personas with needs, average ticket and visit frequency. Use when deciding who to target, designing a menu, setting the brand voice, planning loyalty, or checking concept fit.
---

# Build customer segments and personas

Start from the segment table in `docs/02-target-customers.md`:
young professionals (main target), remote/hybrid workers (main target), coffee enthusiasts, Latin coffee traditionalists, tourists, students, offices and catering, wellness crowd.

## Steps

1. Pick the segments that are actually present near the site (use `location-analysis` output if available).
2. For each, fill: where they are, jobs to be done, what they want, ticket, frequency, peak times, language, price sensitivity, channel that reaches them.
3. Estimate the share of daily transactions each segment brings and the blended average ticket. Check it against the base case ($8.50, 250/day).
4. Write one short persona per priority segment (name, age, routine, order, what makes them switch).
5. Say what each segment implies for menu, speed, seating, language and price.

## Output

| Segment | Share of transactions | Ticket | Visits/week | Peak time | Must-haves | Deal-breakers |
|---|---|---|---|---|---|---|

Then 2–4 personas, then **Implications** (bullets for menu, ops, brand, pricing).

## Rules
- Don't stereotype. Miami's Latin communities are diverse (Cuban, Venezuelan, Colombian, Nicaraguan, Honduran, Argentine, Puerto Rican, Dominican) and Haitian; name the specific community when it matters.
- Mark any share or ticket that is an estimate.
