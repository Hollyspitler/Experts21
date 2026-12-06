---
name: commodity-monitoring
description: Track arabica coffee prices, harvest and weather news, and tariffs, and advise when to lock in fixed-price supply contracts. Use when negotiating with a roaster, forecasting COGS, or when coffee prices move.
allowed-tools: WebSearch WebFetch
---

# Track coffee prices

## Context (docs/08-risks.md risk 5)
Arabica "C" price hit a record **$4.41/lb (Feb 2025)**, ~$3.69 after US tariffs on Brazilian coffee were removed (Nov 2025), and ~**$2.68/lb in Dec 2026** (−34% YoY). A "Super El Niño" puts Brazil's harvest at risk through H1 2027.

## Steps
1. Get the current ICE arabica front-month price and 12-month range (verify live if you have web tools).
2. Scan news: Brazil, Colombia, Central America harvests and weather; Vietnam (robusta); tariffs; freight; FX.
3. Translate to the café: roasted price per lb from the roaster, cost per drink (beans are ~$0.10–$0.40 of a latte), effect on COGS % at base-case volume.
4. Advise: lock now (and for how long, 6–12 months), lock part of volume, or wait — with the reason and the trigger price that would change the advice.

## Output
Price snapshot table, three-bullet outlook, effect on monthly COGS ($ and % points), recommendation.

## Rules
- Commodity price ≠ roasted specialty price; specialty premiums and roasting add cost.
- Date every price.
