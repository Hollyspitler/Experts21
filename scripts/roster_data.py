"""Parse docs/expert-roster.md into Python data. Used by validate_team.py."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ROSTER = ROOT / "docs" / "expert-roster.md"


def slug(group_title):
    return re.sub(r"[^a-z0-9]+", "-", group_title.lower().replace(",", "").replace(" and ", " and ")).strip("-")


def parse():
    text = ROSTER.read_text()
    agents, group = {}, None
    sec1 = text.split("## 1. Expert roster")[1].split("## 2.")[0]
    for line in sec1.splitlines():
        if line.startswith("### "):
            group = line[4:].strip()
        m = re.match(r"\|\s*\d+\s*\|\s*`([a-z0-9-]+)`\s*\|([^|]+)\|([^|]+)\|([^|]+)\|", line)
        if m:
            agents[m.group(1)] = dict(id=m.group(1), group=group, group_slug=slug(group),
                                      role=m.group(2).strip(), job=m.group(3).strip(),
                                      files=m.group(4).strip())
    sec3 = text.split("## 3. Skills by agent")[1].split("## 4.")[0]
    for line in sec3.splitlines():
        m = re.match(r"\|\s*`([a-z0-9-]+)`\s*\|[^|]+\|(.+)\|\s*$", line)
        if m and m.group(1) in agents:
            agents[m.group(1)]["skills"] = re.findall(r"`([a-z0-9-]+)`", m.group(2))
    sec2 = text.split("## 2. Skills and the agents")[1].split("## 3.")[0]
    skills = {}
    for line in sec2.splitlines():
        m = re.match(r"\|\s*\d+\s*\|\s*`([a-z0-9-]+)`\s*\|([^|]+)\|([^|]+)\|(.+)\|\s*$", line)
        if m:
            used = re.findall(r"`([a-z0-9-]+)`", m.group(4))
            if "All 31" in m.group(4):
                used = list(agents)
            skills[m.group(1)] = dict(id=m.group(1), title=m.group(2).strip(), what=m.group(3).strip(), used_by=used)
    return agents, skills


if __name__ == "__main__":
    a, s = parse()
    print(len(a), "agents,", len(s), "skills")
    print(sorted({v["group_slug"] for v in a.values()}))
