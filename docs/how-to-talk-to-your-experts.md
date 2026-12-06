# How to Talk to Your Experts

This guide shows how to ask questions of the expert agents listed in [expert-roster.md](expert-roster.md). There are three ways to ask:

1. **Ask the orchestrator** and let it pull in the right experts (best for real decisions).
2. **Ask one specific expert** (best for a quick, narrow question).
3. **Ask the whole team** (best for a broad check where you want every point of view).

The orchestrator is `engagement-lead`. It reads your question, decides which experts to bring in, sends each one a focused sub-question, checks their answers against each other, and gives you one combined answer.

## Before you start

The experts are Claude Code project subagents in `.claude/agents/`, and their shared skills are in `.claude/skills/`. To use them:

1. Open Claude Code in this repository (`claude` in the repo folder, or open the repo in the Claude desktop app, web app or IDE extension). The project's `CLAUDE.md` tells Claude how to route your messages.
2. Type your question. The routing works like this:
   - A plain question goes to `engagement-lead`, which brings in the experts.
   - `@agent-id` (for example `@financial-analyst`) goes straight to that expert. Claude Code's own mention form, `@agent-financial-analyst`, picked from the `@` menu, works too.
   - `@team` or `@team group-name:` goes to `engagement-lead`, which asks everyone (or that group) for short answers.
3. Want every message to go through the orchestrator? Start the session with `claude --agent engagement-lead`.
4. You can also call an expert by first name, for example "Ask Priya…" for `financial-analyst`. Every name, model and personality is in [agent-brains.md](agent-brains.md).
5. To give an expert your own documents (a lease draft, quotes, visit notes), put them in its folder under `knowledge/<agent-id>/`. It reads that folder before every answer.
6. Type `/agents` to see the whole team, or run a skill yourself with `/skill-name` (for example `/decision-memo`).

If Claude doesn't route a plain question to the orchestrator, start it with "Ask engagement-lead:".

## 1. Ask the orchestrator: example prompts

Write the question in plain language. You don't have to name the experts; the orchestrator picks them. Give it the facts you already know and say what kind of answer you want.

### Example 1: Choose the first neighborhood

> We have about $400k to open our first café. Compare Brickell, Wynwood and Coral Way as the location. For each one, tell me the likely rent, the competition within half a mile, which customer groups are nearby, the permit and zoning issues, and how many transactions a day we'd need to break even. Then recommend one and tell me the biggest risk with that choice.

| Expert | What the orchestrator asks it for |
|---|---|
| `site-selection` (leads) | Scores each neighborhood on rent, foot traffic, parking and customer mix |
| `competitor-analyst` | Competitor map and prices within 0.5 miles of each area |
| `customer-insights` | Which segments live and work nearby, and what they want |
| `financial-analyst` | Break-even transactions per day at each area's rent |
| `business-attorney` | Typical lease terms and landlord demands in each area |
| `permits-specialist` | Which city's rules apply and any zoning problems |
| `risk-manager` | The biggest risk for each option |

**What you get back:** a comparison table, one recommendation, the main risk, and a list of facts to check before signing anything.

### Example 2: Decide the concept

> Should we open as an espresso bar only, a full café with food, or a café that roasts its own coffee? Compare startup cost, monthly profit at 250 transactions a day, permits, staff needed, and how well each fits Miami customers. Recommend one for the first location.

| Expert | What the orchestrator asks it for |
|---|---|
| `coffee-director` (leads) | Quality, sourcing and roasting trade-offs |
| `menu-developer` | Sample menu and average ticket for each concept |
| `financial-analyst` | Startup cost and monthly profit for each concept |
| `permits-specialist` | Extra permits (food service level, roaster air permit, grease interceptor) |
| `cafe-architect` and `equipment-specialist` | Space and equipment each concept needs |
| `people-lead` | Team size and roles for each concept |
| `customer-insights` and `cultural-advisor` | Which concept fits Miami's customers and coffee habits best |

**What you get back:** a side-by-side comparison of the three concepts, a recommendation, and what would make the orchestrator change its mind.

### Example 3: Plan the road from lease to opening day

> Assume we sign a lease on March 1, 2027 for a 1,200 sq ft space in Wynwood that used to be a café. Build a week-by-week plan from lease signing to opening day, with the budget for each phase, the permits in order, when to hire and train staff, and the launch marketing. Flag anything that could delay opening.

| Expert | What the orchestrator asks it for |
|---|---|
| `construction-pm` (leads) | Build-out schedule and contractor plan |
| `permits-specialist` | Permit order and realistic approval times |
| `financial-analyst` | Spending by phase and cash needed before opening |
| `people-lead` | Hiring and training timeline |
| `tech-specialist` | POS, mobile ordering and loyalty setup dates |
| `pr-launch` and `social-content` | Pre-opening pop-ups, press and social plan |
| `risk-manager` | Delay risks and buffers |

**What you get back:** one timeline, a phase-by-phase budget, and a list of the items most likely to delay opening.

### Example 4: Stress-test the first summer

> It's August of our first year. Sales are 20% below plan and a hurricane closes us for 5 days. Are we going to be OK? Tell me how much cash we'd burn, what insurance would and wouldn't cover, what we should cut or change, and what we should have set up in advance.

| Expert | What the orchestrator asks it for |
|---|---|
| `risk-manager` (leads) | Overall picture and early warning signs |
| `financial-analyst` | Cash burn and months of runway left |
| `insurance-advisor` | What business interruption, wind and flood coverage would pay |
| `continuity-planner` | Closure and reopening plan, protecting stock |
| `operations-manager` | Schedule and cost cuts that keep quality up |
| `digital-growth` and `menu-developer` | Summer promotions, loyalty offers and cold drink specials |
| `funding-advisor` | Whether and where to get extra cash |

**What you get back:** a yes, no or "only if" answer, the numbers behind it, an action list for now, and a list of things to set up before next hurricane season.

### Tips for orchestrator prompts

- **Give your facts:** budget, neighborhood, size, dates, concept. The fewer guesses the experts have to make, the better the answer.
- **Say what you want back:** a recommendation, a table, a plan, or a yes/no.
- **Ask for disagreements:** add "Tell me where the experts disagreed" to see the trade-offs instead of only the final answer.
- **Ask for sources:** add "Cite the research files and flag anything that needs checking" so you know which numbers are solid.
- **Ask who was involved:** add "List which experts you used" if you want to check the orchestrator picked the right people.

## 2. Ask one specific expert

Start the message with `@` and the agent ID from [expert-roster.md](expert-roster.md). The orchestrator passes the question straight to that expert and returns its answer without combining it with other views.

**Template**

> @agent-id [your question]. Context: [facts it needs]. Give me [the format you want].

**Examples**

> @financial-analyst If our average ticket is $9.25 instead of $8.50, how many transactions a day do we need to break even? Show the math.

> @permits-specialist We're looking at a space in Coral Gables, not the City of Miami. What changes in the permit and license list, and who issues each one?

> @employment-compliance Can our shift leads share in the tip pool if we pay everyone at least $15 an hour and don't take the tip credit?

> @coffee-director Suggest three Miami roasters we could partner with, and what to ask each one before signing a supply contract.

> @cultural-advisor Read our draft menu below and tell me if any names or descriptions would sound wrong to Cuban or Venezuelan customers. [paste menu]

**When to use it:** the question clearly belongs to one area and you want a quick answer. If the expert sees that the question also needs another expert, it should say so, and you can send the question to the orchestrator instead.

You can also ask two or three named experts at once:

> @financial-analyst @business-attorney Is a 10-year lease with 4% yearly increases and a full personal guarantee acceptable for us? Give me each of your views, then a shared recommendation.

## 3. Ask the whole team

Start the message with `@team`. The orchestrator sends the question to all 31 experts, each gives a short answer from its own point of view, and the orchestrator sums up where they agree, where they disagree, and what to do next.

**Template**

> @team [your question]. Each expert: answer in 2–3 sentences from your area, or say "nothing to add". Then summarize the top points.

**Examples**

> @team Read our business plan draft below. Each expert: what is the single biggest gap or mistake from your area? Then give me the top five fixes in order of importance. [paste plan]

> @team We're thinking of adding beer and wine in the evenings. Each expert: is this a good idea from your area, and why? Then give me a yes or no with conditions.

> @team What should we have done by the end of January 2027? Each expert: list up to three tasks from your area with a due date. Then merge them into one checklist.

**When to use it:** reviews, brainstorms, and "what are we missing?" questions. For a specific decision, the orchestrator prompts in section 1 work better, because only the experts who matter answer and they go deeper.

**Keep it manageable:** with 31 experts, ask for short answers and let them say "nothing to add". You can also ask one group at a time. The group names are:

| Group | Experts |
|---|---|
| `strategy-and-business` | `engagement-lead`, `market-analyst`, `competitor-analyst`, `customer-insights`, `site-selection` |
| `coffee-and-product` | `coffee-director`, `menu-developer`, `procurement` |
| `finance` | `financial-analyst`, `funding-advisor`, `pricing-strategist`, `tax-accountant` |
| `legal-and-compliance` | `business-attorney`, `permits-specialist`, `food-safety`, `employment-compliance` |
| `design-build-and-technology` | `cafe-architect`, `construction-pm`, `equipment-specialist`, `tech-specialist` |
| `operations-and-people` | `operations-manager`, `people-lead` |
| `marketing-and-community` | `brand-strategist`, `social-content`, `digital-growth`, `pr-launch`, `community-partnerships`, `cultural-advisor` |
| `risk` | `risk-manager`, `insurance-advisor`, `continuity-planner` |

Short forms such as `legal`, `marketing` or `operations` also work.

> @team finance: Check our startup budget and tell me which line items look too low.

> @team legal-and-compliance: What could get us fined or shut down in our first year?

## 4. Change the team

Ask the meta agent, `team-builder`, to add or improve experts and skills. It writes the files, wires skills to agents, updates the roster and this guide, and runs `python3 scripts/validate_team.py`.

> @team-builder Add a `catering-sales` expert who builds office catering packages and prices. Give it the skills it needs (such as `recipe-costing` and `community-engagement`), and add it to the marketing-and-community group.

> @team-builder Review the `lease-analysis` skill and make the counter-proposal section more specific to Miami landlords.

## Quick reference

| You want | Write | Who answers |
|---|---|---|
| A decision or plan that touches several areas | A plain question with your facts | `engagement-lead` picks the experts and combines their answers |
| A quick answer from one area | `@agent-id` + question | That expert only |
| Two or three specific views | `@agent-id @agent-id` + question | Those experts, plus a shared answer |
| Every point of view | `@team` + question | All 31 experts, summarized by `engagement-lead` |
| One group's view | `@team group-name:` + question | The experts in that roster group |
| Add or improve an expert or skill | `@team-builder` + request | The meta agent |
