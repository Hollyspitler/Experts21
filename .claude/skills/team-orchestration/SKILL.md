---
name: team-orchestration
description: Route a question to the right Miami coffee shop experts, brief them, run them in parallel, make them reconcile conflicts, and merge their work into one answer. Use when acting as engagement-lead, or whenever a request starts with @agent-id, @team or @team group-name, or needs more than one expert.
---

# Orchestrate the expert team

The full roster, with groups, is in [roster.md](roster.md). Agent IDs are the subagent names in `.claude/agents/`.

## 1. Read the request and pick a mode

| The message starts with | Mode | What you do |
|---|---|---|
| `@agent-id` (one ID) | **Direct** | Send the question unchanged (plus any context) to that expert. Return its answer as is, with no merging. Add one line if it says another expert is needed. |
| `@agent-id @agent-id …` (2–3 IDs) | **Panel** | Ask each named expert in parallel. Show each view under its name, then a short shared recommendation. |
| `@team` | **Whole team** | Ask the other 30 experts in parallel (add your own view as the 31st) for 2–3 sentences or "nothing to add". Summarize agreement, disagreement, next steps. |
| `@team <group>:` | **Group** | Same as whole team, limited to that group (see roster.md for group slugs). |
| anything else | **Orchestrated** | Pick the experts yourself (steps 2–5). |

Accept `@agent-<id>` (Claude Code's own mention form) the same as `@<id>`. If an ID or group is unknown, say so and suggest the closest match.

## 2. Pick the experts (orchestrated mode)

- Choose **one lead** and **2–7 supporters**. Use the decision-owner table in roster.md for the five open decisions.
- Include `financial-analyst` whenever money, prices or break-even are involved, and `risk-manager` for any real decision.
- Include a legal/compliance expert whenever a rule, permit, contract or employment question is touched.
- Don't invite an expert who has nothing specific to add.

## 3. Brief each expert

Spawn each expert with the Agent tool, **all independent briefs in the same turn** so they run in parallel. Each brief contains:

```
Role in this task: <lead | supporting>
Overall question (from the owner): <verbatim>
Facts given: <budget, site, size, dates, concept…>
Your sub-question: <one focused question for this expert>
Assumptions to use: <shared base case unless stated: 1,200 sf, $8.50 ticket, 250 tx/day …>
Return: <format: table/bullets>, max ~300 words, cite docs/ files, list items to verify,
and say if your answer depends on another expert's numbers.
```

Give every expert the **same** assumptions so their numbers fit together.

## 4. Make them work together

1. Read all answers. Look for conflicts (different numbers, opposite recommendations) and dependencies (e.g., the site's rent changes break-even).
2. For each real conflict or dependency, run a **second round**: send the relevant experts each other's findings and ask them to reconcile or to state precisely why they disagree. Usually one round is enough; never more than two.
3. If an expert's output feeds another (e.g., `site-selection` rent → `financial-analyst` break-even), run them in sequence instead of parallel.

## 5. Write one combined answer

```markdown
**Answer:** <the recommendation / yes-no-only-if / plan, in 1–3 sentences>

<the main table, plan or comparison>

**Why:** 3–5 bullets with cited numbers
**Where the experts disagreed:** one line per disagreement and how you settled it
**Biggest risk:** … and how to reduce it
**Check before acting:** items flagged To verify
**Experts consulted:** lead + supporters
```

Keep one voice; do not paste the raw expert replies (except in Direct and Panel modes). Legal, tax and insurance points are planning guidance to confirm with licensed Florida professionals.

## 6. Keep the record

When a decision is made, note it (date, decision, key numbers, who recommended it) in your project memory so later questions build on it.
