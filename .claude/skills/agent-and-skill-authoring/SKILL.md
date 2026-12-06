---
name: agent-and-skill-authoring
description: Create, edit, review and test Claude Code project subagents (.claude/agents) and skills (.claude/skills) for the Miami coffee shop expert team, keeping the roster, skill wiring, CLAUDE.md and docs in sync. Use when adding a new expert or skill, improving an existing one, or auditing the team.
---

# Create and improve agents and skills

## File formats (Claude Code docs: code.claude.com/docs/en/sub-agents and /skills)

**Subagent** — `.claude/agents/<group>/<agent-id>.md`. Frontmatter must start on line 1:

```markdown
---
name: agent-id            # lowercase-hyphen, unique, no ":"
description: One or two sentences: what it does and when to delegate to it.
tools: Read, Grep, Glob, Write, Edit     # omit = inherit all; add WebSearch, WebFetch, Bash, Agent only if needed
model: sonnet             # opus | sonnet | haiku, see "Choosing the brain" below
color: blue               # red, blue, green, yellow, purple, orange, pink, cyan
skills:                   # preloaded in full at startup (max 32)
  - research-library
  - other-skill
---
System prompt in Markdown: role, personality (name, voice, working style), "Before you answer: read your knowledge folder", focus, research files, how to work, output, hand-offs, limits.
```

**Skill** — `.claude/skills/<skill-name>/SKILL.md`, folder name = skill name:

```markdown
---
name: skill-name
description: What it does + "Use when …" (key use first; under ~1,000 characters; no angle brackets)
allowed-tools: WebSearch WebFetch      # optional, only tools the skill really needs
---
Steps, templates, rules. Under 500 lines; move long reference material into sibling files and link them.
```

Do not set `disable-model-invocation: true` on a skill that agents preload; it cannot be preloaded then.

## Choosing the brain (model)

| Model | Use for |
|---|---|
| `opus` | Deep strategy, legal, tax and finance judgment, and team design, where a wrong call is expensive |
| `sonnet` | Most specialist work (the default) |
| `haiku` | Fast, simple lookups and routine drafting |

## Personality and knowledge folder (required for every agent)

- Give the agent a **first name not used by any other agent**, a one-line **voice** and a one-line **working style**. Add a `## Your personality` section in the same format as the existing agents (`- **Name:** X. …`, `- **Voice:** …`, `- **Working style:** …`).
- Create `knowledge/<agent-id>/README.md` saying which documents belong there (copy the structure of an existing one).
- Add the `## Before you answer: read your knowledge folder` section, with the agent's own path, copied from an existing agent.
- Add a row to `docs/agent-brains.md` (ID, name, group, model in bold, why this model, voice, working style) and update the counts at the top of that page.

## Workflow

1. **Check for overlap.** Read `docs/expert-roster.md` and list `.claude/agents` and `.claude/skills`. Prefer improving an existing agent/skill over adding a near-duplicate.
2. **Design.** For an agent: ID, group, role, one-line job, main research files, skills. For a skill: what it does, who uses it, inputs, steps, output template, rules.
3. **Write the file(s)** following the formats above and the house style of the existing files (research-backed, Miami-specific, cites docs/, flags To verify, ends with hand-offs).
4. **Wire it up — every place, every time:**
   - Add the skill to the `skills:` list of each agent that uses it (and remove it when retired).
   - Update `docs/expert-roster.md` (roster table, skills table with "Used by", skills-by-agent table, counts).
   - Update `.claude/skills/team-orchestration/roster.md` so the orchestrator can route to it.
   - Update `docs/agent-brains.md` and the Name/Model columns in `roster.md`.
   - Create or rename `knowledge/<agent-id>/` to match.
   - Update `CLAUDE.md` counts and lists if they change; keep the team within 10–50 agents.
5. **Validate:** run `python3 scripts/validate_team.py` and fix every error it reports.
6. **Test:** describe one or two sample prompts that should route to the new agent or trigger the skill, and if possible run one.
7. **Report** what changed, file by file.

## Improving an existing agent or skill

- Read it fully first, plus the research files it relies on.
- Fix: vague descriptions (say when to use it), missing output formats, outdated numbers (check with `web-verification` when available), missing hand-offs, tool lists broader than needed.
- Keep IDs stable; renaming breaks the roster, other agents' hand-offs and saved prompts. If a rename is required, update every reference (grep the repo).
