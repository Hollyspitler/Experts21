---
name: recipe-costing
description: Calculate ingredient, cup/packaging and labor cost per menu item and the margin at a given price. Use when building or changing the menu, setting prices, comparing suppliers, or checking food and beverage cost (COGS).
allowed-tools: Bash(python3 *)
---

# Cost each menu item

## Steps

1. Write the recipe spec: every ingredient with quantity (grams of coffee, ml of milk, syrup, ice, garnish), cup, lid, sleeve, straw, napkin.
2. Price each input per unit from supplier sheets (`procurement`) or research estimates. Coffee: price per lb ÷ 453.6 = per gram. Note that green arabica (~$2.68/lb Dec 2026, docs/08-risks.md) is not roasted price; roasted wholesale is several times higher, so ask the roaster.
3. Add waste/yield allowance (espresso purge, milk waste: 5–10%).
4. Labor (optional): seconds to make × loaded hourly rate (~$17 + 20%).
5. Compute: item cost, cost %, gross margin $ and %, at the proposed price and at ±$0.50.

## Output

| Item | Price | Coffee | Milk/alt milk | Other ingredients | Packaging | Total cost | Cost % | Margin $ |
|---|---|---|---|---|---|---|---|---|

Then the blended COGS for the expected sales mix and a comparison to the 30% base-case target (drinks 20–25%, food 30–35%).

## Rules
- Coffee beans are only about $0.10–$0.40 of a latte; cups, lids and alt milks often cost more. Show this.
- Price iced drinks with the right cup size and ice displacement.
- Mark every unit price as quoted (with supplier and date) or estimated.
