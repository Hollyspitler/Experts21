---
name: location-analysis
description: Analyze a candidate address or neighborhood by combining foot traffic, ZIP-code demographics, parking, nearby offices and homes, rent and NNN, and flood zone. Use when shortlisting or scoring sites or when any expert needs the profile of a location.
---

# Analyze a location

## Inputs
Address or neighborhood, size range, concept. Pull rent by submarket from `docs/04-costs.md` 4.1, segments from `docs/02-target-customers.md`, seasonality from `docs/01-market.md`.

## Checklist

1. **Rent and occupancy cost:** submarket asking rent + NNN ($15–$30/sf). Occupancy target ≤ 10–12% of expected sales.
2. **Who is nearby (5–10 minute walk):** offices, residential towers, students, tourists. Map to the segments in `02-target-customers.md`.
3. **Demographics:** ZIP-level population, median income, % Hispanic, languages (Census ACS 5-year).
4. **Foot traffic:** counts by hour on a weekday and a weekend, in season and in summer, or Placer.ai-type data. Office areas peak weekday mornings; tourist areas weekends and afternoons; residential areas give regulars.
5. **Access:** parking, transit (Metromover, Metrorail, Brightline), shade and walkability in the heat, visibility, corner or window for an express ventanita.
6. **Jurisdiction:** which of Miami-Dade's 34 municipalities (or unincorporated county). Hand to `regulatory-lookup`.
7. **Flood and storm exposure:** FEMA flood zone, storm surge zone, history of street flooding.
8. **Competition:** call `competitor-mapping` results if available.

## Output
A one-page site profile with a score table:

| Factor | Weight | Score 1–5 | Evidence |
|---|---|---|---|
| Rent/occupancy vs. sales | 25% | | |
| Target customers in walking distance | 20% | | |
| Foot traffic | 15% | | |
| Competition gap | 15% | | |
| Access and parking | 10% | | |
| Permits/zoning ease | 10% | | |
| Flood/storm exposure | 5% | | |

Adjust weights only if you say why. Close with what to count or check on a site visit.
