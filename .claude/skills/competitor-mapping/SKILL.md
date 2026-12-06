---
name: competitor-mapping
description: Map every competing café, ventanita and chain within a set radius of a site, with prices, hours, ratings, review counts and busy times, and find the gaps. Use when scoring a site, setting prices, or positioning the brand against nearby competitors.
allowed-tools: WebSearch WebFetch
---

# Map competitors around a site

## Inputs
- Address or neighborhood, and radius (default 0.5 mile; 0.25 mile in dense Brickell/Downtown).
- Start from `docs/03-competitors.md` (three layers: specialty, ventanitas, chains) and its price check.

## Steps

1. List every coffee seller in the radius by layer:
   - **Specialty** (direct): Panther, Vice City Bean, Pasión del Cielo, Tinta y Café, OTL, newer independents.
   - **Ventanitas and bakeries** (price and habit): Versailles, La Carreta, Sergio's, neighborhood windows.
   - **Chains** (convenience): Starbucks, Dunkin', Dutch Bros, Joe & the Juice, Pressed.
2. For each, record the fields below. Use live sources if you have web tools; otherwise mark fields "check on site".
3. Mark the gaps from `03-competitors.md`: no good espresso nearby, no specialty cortadito/colada, slow mornings, weak cold-drink menu, early closing.
4. Score competitive pressure 1–5 for the site and say why.

## Output

| Name | Layer | Distance | Latte | Cortado / cafecito | Cold brew | Hours | Google rating (reviews) | Busy times | Seating | Notes |
|---|---|---|---|---|---|---|---|---|---|---|

Then: **Gaps we can fill**, **Price band to target**, **Pressure score**, and **To verify on a site visit**.

## Rules
- Note the date of every price and rating. Competitors change hours and close often.
- Review count is only a rough proxy for traffic; say so.
