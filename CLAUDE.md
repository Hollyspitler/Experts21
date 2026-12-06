# Experts21: AI expert team for a Miami specialty coffee shop

This repository holds the research and an AI expert team that advises an owner opening an independent specialty coffee shop in Miami, Florida. Everything the team needs lives inside this project.

## What is here

| Path | What it is |
|---|---|
| `docs/01-market.md` … `docs/08-risks.md` | The research (dated December 2026): market, customers, competitors, costs, permits, staffing, marketing, risks |
| `docs/README.md` | Research index, key findings, and the five open decisions |
| `docs/expert-roster.md` | The source of truth for the team: 31 experts, 36 shared skills, who uses which skill, who owns each open decision |
| `docs/how-to-talk-to-your-experts.md` | Example prompts for the orchestrator, one expert, and the whole team |
| `.claude/agents/<group>/<agent-id>.md` | 32 project subagents: the 31 roster experts (with `engagement-lead` as the orchestrator) plus the `team-builder` meta agent |
| `.claude/skills/<skill-name>/SKILL.md` | 38 project skills: the 36 roster skills plus `team-orchestration` and `agent-and-skill-authoring` |
| `knowledge/<agent-id>/` | One knowledge folder per agent (32). Each has a README saying which documents belong there. The agent reads its whole folder before every answer |
| `docs/agent-brains.md` | Each agent's model (opus, sonnet or haiku), why, and its personality: first name, voice and working style |
| `web/` | React web app for chatting with any agent or the whole team; reads the agents, skills, knowledge folders and research at build time. Deploys to Netlify via `netlify.toml` (see `web/README.md`). Rebuild it after team changes by pushing to `main` |
| `scripts/validate_team.py` | Checks that agents, skills, the roster, `docs/agent-brains.md` and the knowledge folders agree. Run it after any change to the team |

## The team

**Orchestrator:** `engagement-lead` takes any question, picks the experts, briefs them in parallel, makes them reconcile conflicting answers, and returns one combined answer. It also owns the concept decision and keeps a project memory of decisions made.

**Meta agent:** `team-builder` creates new agents and skills, improves existing ones, and keeps the roster, wiring and docs in sync.

**Experts by group** (group slugs are used with `@team <group>:`):

- `strategy-and-business`: `engagement-lead`, `market-analyst`, `competitor-analyst`, `customer-insights`, `site-selection`
- `coffee-and-product`: `coffee-director`, `menu-developer`, `procurement`
- `finance`: `financial-analyst`, `funding-advisor`, `pricing-strategist`, `tax-accountant`
- `legal-and-compliance`: `business-attorney`, `permits-specialist`, `food-safety`, `employment-compliance`
- `design-build-and-technology`: `cafe-architect`, `construction-pm`, `equipment-specialist`, `tech-specialist`
- `operations-and-people`: `operations-manager`, `people-lead`
- `marketing-and-community`: `brand-strategist`, `social-content`, `digital-growth`, `pr-launch`, `community-partnerships`, `cultural-advisor`
- `risk`: `risk-manager`, `insurance-advisor`, `continuity-planner`

**Brains and personalities:** every agent has a model set in its file: `opus` for deep strategy, legal and finance judgment (9 agents, including `engagement-lead`, `financial-analyst`, `business-attorney`, `risk-manager` and `team-builder`), `haiku` for fast, simple lookups (4 agents), and `sonnet` for everyone else (19). Each also has a first name, a voice and a working style (for example Elena, the orchestrator, and Priya, the financial analyst). The full table is in `docs/agent-brains.md`. The owner may call an expert by first name ("ask Priya"); route that like `@agent-id`.

**Knowledge folders:** every agent reads `knowledge/<agent-id>/` before answering and treats it as newer and more specific than `docs/`. To give an expert new facts (a lease draft, quotes, visit notes), drop the document into its folder.

Each expert preloads the skills listed for it in `docs/expert-roster.md` through the `skills:` field of its frontmatter. Every expert has `research-library`; experts that check live facts also get web tools; experts that do math get Bash for Python calculations.

## How to route requests (instructions for Claude in this repo)

When the user asks a question about the coffee shop:

1. **Plain question** that touches more than one area, or any of the open decisions → delegate to the `engagement-lead` subagent and pass the user's message through unchanged.
2. **Starts with `@agent-id`** or names one expert by first name (for example `@financial-analyst …`, or Claude Code's own `@agent-financial-analyst …`) → delegate straight to that expert subagent and return its answer without merging it with other views. With two or three `@agent-id`s, ask each, show each view, then give a short shared recommendation (or hand the whole message to `engagement-lead`, which does the same).
3. **Starts with `@team`** or **`@team <group>:`** → delegate to `engagement-lead`, which asks the whole team (or that group) for short answers and summarizes them.
4. **Asks to add, change, review or retire an agent or skill** → delegate to `team-builder`.
5. A narrow question clearly inside one expert's area, without an `@` → it is fine to send it to that expert directly.

`engagement-lead` spawns the experts itself (main session → `engagement-lead` → experts, which stays inside Claude Code's subagent nesting limit). If nesting is unavailable, it says so and the main session should call the experts directly, following the `team-orchestration` skill.

## Ways to start

- Normal session in this folder: just ask, using the routing above. Example: `@team finance: check our startup budget`.
- Make the orchestrator the whole session: `claude --agent engagement-lead`. To make that the default for this project, add `"agent": "engagement-lead"` to `.claude/settings.json`.
- Run `/agents` to see and edit the team, or invoke any skill with `/skill-name` (for example `/decision-memo`).

## Working rules for everyone on the team

- Cite the research file for every figure (`docs/04-costs.md`) and flag items on a file's **To verify** list. The research is dated December 2026; check time-sensitive numbers before using them in a decision.
- Use one shared base case unless the owner gives other numbers: 1,200 sf, $8.50 average ticket, 250 transactions/day, about $64k monthly sales, break-even about 200 transactions/day.
- Legal, tax, permit, employment and insurance answers are planning guidance. Confirm with a licensed Florida attorney, CPA, insurance broker or the issuing agency.
- Read your own `knowledge/<agent-id>/` folder before every answer.
- Save files only when asked, in `outputs/` by default.
- Do not edit the research files (`docs/01`–`08`) unless the owner asks.

## Changing the team

Use `team-builder` (or follow `.claude/skills/agent-and-skill-authoring/SKILL.md`). For every change, keep these in sync: the agent or skill file, `docs/expert-roster.md`, `docs/agent-brains.md`, the agent's `knowledge/<agent-id>/README.md`, `.claude/skills/team-orchestration/roster.md`, the team list in `engagement-lead.md`, and this file. Every agent needs a model (opus, sonnet or haiku), a unique first name, a voice, a working style, and a knowledge folder. Then run:

```bash
python3 scripts/validate_team.py
```

Keep the team between 10 and 50 agents. The owner is fine with committing docs and team changes straight to `main`.
