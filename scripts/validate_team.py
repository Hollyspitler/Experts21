#!/usr/bin/env python3
"""Check that the agents and skills in .claude/ match docs/expert-roster.md.

Run from the repo root:  python3 scripts/validate_team.py
Exits with code 1 if any error is found.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from roster_data import parse, ROOT  # noqa: E402

AGENTS_DIR = ROOT / ".claude" / "agents"
KNOWLEDGE_DIR = ROOT / "knowledge"
BRAINS = ROOT / "docs" / "agent-brains.md"
MODELS = {"opus", "sonnet", "haiku"}
SKILLS_DIR = ROOT / ".claude" / "skills"
EXTRA_AGENTS = {"team-builder"}  # agents outside the roster
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
errors, warnings = [], []


def frontmatter(path):
    text = path.read_text()
    if not text.startswith("---\n"):
        errors.append(f"{path.relative_to(ROOT)}: frontmatter must start on line 1")
        return {}, ""
    head, _, body = text[4:].partition("\n---\n")
    try:
        import yaml  # optional: strict check that Claude Code can parse it
        yaml.safe_load(head)
    except ImportError:
        pass
    except Exception as exc:  # noqa: BLE001
        errors.append(f"{path.relative_to(ROOT)}: YAML does not parse ({exc.__class__.__name__}); quote values that contain ': '")
    data, key = {}, None
    for line in head.splitlines():
        m = re.match(r"^([A-Za-z-]+):\s*(.*)$", line)
        if m:
            key, val = m.group(1), m.group(2).strip()
            if len(val) > 1 and val[0] == val[-1] == '"':
                val = val[1:-1]
            data[key] = val if val else []
        elif key and line.strip().startswith("- "):
            data[key].append(line.strip()[2:].strip())
    return data, body


roster, roster_skills = parse()

# Skills
skill_files = {}
for d in sorted(p for p in SKILLS_DIR.iterdir() if p.is_dir()):
    f = d / "SKILL.md"
    if not f.exists():
        errors.append(f"skill folder {d.name} has no SKILL.md")
        continue
    fm, body = frontmatter(f)
    skill_files[d.name] = fm
    if fm.get("name") != d.name:
        errors.append(f"skill {d.name}: name '{fm.get('name')}' must match folder")
    desc = fm.get("description") or ""
    if not desc:
        errors.append(f"skill {d.name}: missing description")
    if len(desc) > 1536:
        errors.append(f"skill {d.name}: description over 1,536 characters")
    if "<" in desc or ">" in desc:
        warnings.append(f"skill {d.name}: avoid angle brackets in description")
    if str(fm.get("disable-model-invocation", "")).lower() in ("true", "yes", "on", "1"):
        warnings.append(f"skill {d.name}: disable-model-invocation prevents preloading into agents")
    if len(body.splitlines()) > 500:
        warnings.append(f"skill {d.name}: body over 500 lines")
for s in roster_skills:
    if s not in skill_files:
        errors.append(f"roster skill {s} has no .claude/skills/{s}/SKILL.md")

# Agents
agent_files, used_by = {}, {}
for f in sorted(AGENTS_DIR.rglob("*.md")):
    fm, body = frontmatter(f)
    name = fm.get("name")
    if not name or not NAME_RE.match(name):
        errors.append(f"{f.relative_to(ROOT)}: missing or invalid name")
        continue
    if name in agent_files:
        errors.append(f"duplicate agent name {name}")
    if f.stem != name:
        warnings.append(f"{f.relative_to(ROOT)}: file name differs from agent name {name}")
    if not fm.get("description"):
        errors.append(f"agent {name}: missing description")
    sk = fm.get("skills") or []
    if isinstance(sk, str):
        sk = [s.strip() for s in sk.split(",") if s.strip()]
    if len(sk) > 32:
        errors.append(f"agent {name}: more than 32 preloaded skills")
    for s in sk:
        if s not in skill_files:
            errors.append(f"agent {name}: skill {s} does not exist")
        used_by.setdefault(s, set()).add(name)
    agent_files[name] = sk
    if not body.strip():
        errors.append(f"agent {name}: empty system prompt")

for aid, a in roster.items():
    if aid not in agent_files:
        errors.append(f"roster agent {aid} has no file in .claude/agents/")
        continue
    missing = set(a.get("skills", [])) - set(agent_files[aid])
    if missing:
        errors.append(f"agent {aid}: missing roster skills {sorted(missing)}")
    extra = set(agent_files[aid]) - set(a.get("skills", [])) - {"team-orchestration"}
    if extra:
        warnings.append(f"agent {aid}: skills not in roster {sorted(extra)}")
for name in agent_files:
    if name not in roster and name not in EXTRA_AGENTS:
        warnings.append(f"agent {name} is not in docs/expert-roster.md")

# Roster section 2 (used by) vs section 3 (skills by agent)
for s, info in roster_skills.items():
    sec3 = {aid for aid, a in roster.items() if s in a.get("skills", [])}
    if set(info["used_by"]) != sec3:
        errors.append(f"roster tables disagree for skill {s}: section 2 {sorted(set(info['used_by']) ^ sec3)}")

unused = set(skill_files) - set(used_by)
for s in sorted(unused):
    warnings.append(f"skill {s} is not used by any agent")

# Brains, personalities and knowledge folders
brains = {}
if BRAINS.exists():
    for line in BRAINS.read_text().splitlines():
        m = re.match(r"\|\s*`([a-z0-9-]+)`\s*\|\s*([^|]+?)\s*\|[^|]*\|\s*\*\*([a-z]+)\*\*\s*\|", line)
        if m:
            brains[m.group(1)] = (m.group(2), m.group(3))
else:
    errors.append("docs/agent-brains.md is missing")
names_seen = {}
for f in sorted(AGENTS_DIR.rglob("*.md")):
    fm, body = frontmatter(f)
    name = fm.get("name")
    if not name:
        continue
    model = fm.get("model")
    if model not in MODELS:
        errors.append(f"agent {name}: model must be one of {sorted(MODELS)}, got {model!r}")
    if name not in brains:
        errors.append(f"agent {name}: no row in docs/agent-brains.md")
    else:
        first, bmodel = brains[name]
        if bmodel != model:
            errors.append(f"agent {name}: model {model} in file but {bmodel} in docs/agent-brains.md")
        if f"**Name:** {first}." not in body:
            errors.append(f"agent {name}: personality name {first} from docs/agent-brains.md not in its prompt")
        if first in names_seen:
            errors.append(f"agents {names_seen[first]} and {name} share the first name {first}")
        names_seen[first] = name
    if "## Your personality" not in body or "**Voice:**" not in body or "**Working style:**" not in body:
        errors.append(f"agent {name}: missing personality section (name, voice, working style)")
    if not (KNOWLEDGE_DIR / name / "README.md").exists():
        errors.append(f"agent {name}: missing knowledge/{name}/README.md")
    if f"knowledge/{name}/" not in body:
        errors.append(f"agent {name}: prompt does not tell it to read knowledge/{name}/")
for b in brains:
    if b not in agent_files:
        errors.append(f"docs/agent-brains.md lists unknown agent {b}")
if KNOWLEDGE_DIR.exists():
    for d in KNOWLEDGE_DIR.iterdir():
        if d.is_dir() and d.name not in agent_files:
            warnings.append(f"knowledge/{d.name}/ has no matching agent")

n = len(agent_files)
if not 10 <= n <= 50:
    errors.append(f"team has {n} agents; keep it between 10 and 50")

print(f"{n} agents, {len(skill_files)} skills")
for w in warnings:
    print("WARN ", w)
for e in errors:
    print("ERROR", e)
print("OK" if not errors else f"{len(errors)} error(s)")
sys.exit(1 if errors else 0)
