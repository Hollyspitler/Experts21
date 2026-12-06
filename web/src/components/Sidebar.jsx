import { useMemo, useState } from "react";
import { TEAM_ID } from "../constants.js";
import { Avatar, ModelBadge } from "./bits.jsx";

const GROUP_LABELS = {
  "strategy-and-business": "Strategy and business",
  "coffee-and-product": "Coffee and product",
  finance: "Finance",
  "legal-and-compliance": "Legal and compliance",
  "design-build-and-technology": "Design, build and technology",
  "operations-and-people": "Operations and people",
  "marketing-and-community": "Marketing and community",
  risk: "Risk",
  meta: "Team building",
};

export const groupLabel = (g) => GROUP_LABELS[g] || g;

export default function Sidebar({ agents, selected, busy, onSelect, orchestrator }) {
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (a) => !q || [a.name, a.id, a.title, a.voice, a.workingStyle, a.group, a.model].join(" ").toLowerCase().includes(q);
    const out = new Map();
    for (const a of agents.filter(match)) {
      if (!out.has(a.group)) out.set(a.group, []);
      out.get(a.group).push(a);
    }
    return [...out.entries()];
  }, [agents, query]);

  const counts = agents.reduce((acc, a) => ((acc[a.model] = (acc[a.model] || 0) + 1), acc), {});

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <div className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <div>
            <div className="brand-title">Experts</div>
            <div className="brand-sub">Miami specialty coffee shop team</div>
          </div>
        </div>
        <button className={`team-button ${selected === TEAM_ID ? "active" : ""}`} onClick={() => onSelect(TEAM_ID)}>
          <span className="team-icon" aria-hidden>
            ✦
          </span>
          <span>
            <strong>Ask the whole team</strong>
            <small>{orchestrator?.name} routes it to the right experts</small>
          </span>
          {busy[TEAM_ID] && <span className="dot" aria-label="working" />}
        </button>
        <input className="search" type="search" placeholder={`Search ${agents.length} agents`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="model-counts">
          {Object.entries(counts).map(([m, n]) => (
            <span key={m}>
              <ModelBadge model={m} /> {n}
            </span>
          ))}
        </div>
      </div>

      <nav className="agent-list">
        {groups.map(([group, list]) => (
          <section key={group}>
            <h3>{groupLabel(group)}</h3>
            {list.map((a) => (
              <button
                key={a.id}
                className={`agent ${selected === a.id ? "active" : ""}`}
                onClick={() => onSelect(a.id)}
                title={`${a.title}\n\nVoice: ${a.voice}\n\nWorking style: ${a.workingStyle}`}
              >
                <Avatar agent={a} />
                <span className="agent-text">
                  <span className="agent-line">
                    <strong>{a.name}</strong>
                    <ModelBadge model={a.model} />
                    {a.isOrchestrator && <span className="tag">lead</span>}
                    {busy[a.id] && <span className="dot" aria-label="working" />}
                  </span>
                  <span className="agent-title">{a.title}</span>
                  <span className="agent-voice">{a.voice}</span>
                </span>
              </button>
            ))}
          </section>
        ))}
        {!groups.length && <p className="empty-search">No agent matches “{query}”.</p>}
      </nav>
    </aside>
  );
}
