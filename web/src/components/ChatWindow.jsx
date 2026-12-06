import { useEffect, useRef, useState } from "react";
import { Avatar, Markdown, ModelBadge } from "./bits.jsx";
import { groupLabel } from "./Sidebar.jsx";

const TEAM_EXAMPLES = [
  "Should we open in Little Havana or Brickell, given our $375k budget?",
  "@team finance: check our startup budget and how much reserve we need.",
  "What could go wrong in our first hurricane season, and how do we prepare?",
];

const expertExamples = (agent) => [
  `Hi ${agent.name}, what should I focus on first in your area?`,
  "What are the three biggest risks you see in our current plan?",
  "Which numbers in the research should I verify before signing a lease?",
];

function Header({ agent, isTeam, orchestrator, onClear, onMenu, hasMessages }) {
  return (
    <header className="chat-head">
      <button className="menu" onClick={onMenu} aria-label="Show agents">
        ☰
      </button>
      {isTeam ? (
        <>
          <span className="team-icon big" aria-hidden>
            ✦
          </span>
          <div className="who">
            <div className="who-line">
              <strong>Ask the whole team</strong>
            </div>
            <div className="who-sub">
              <span>
                {orchestrator.name}, the {orchestrator.title} (<ModelBadge model={orchestrator.model} />), picks the experts, briefs them in parallel and merges their answers.
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          <Avatar agent={agent} size={40} />
          <div className="who">
            <div className="who-line">
              <strong>{agent.name}</strong>
              <span className="muted">
                {agent.title} · {groupLabel(agent.group)}
              </span>
              <ModelBadge model={agent.model} />
              <code className="muted small">{agent.modelId}</code>
            </div>
            <div className="who-sub">
              <span>
                <b>Voice:</b> {agent.voice}
              </span>
              <span>
                <b>Works by:</b> {agent.workingStyle}
              </span>
            </div>
          </div>
        </>
      )}
      {hasMessages && (
        <button className="ghost small" onClick={onClear}>
          Clear
        </button>
      )}
    </header>
  );
}

function TeamAnswer({ msg, agentsById, orchestrator }) {
  const [open, setOpen] = useState({});
  const statusText = {
    planning: `${orchestrator.name} is choosing the experts…`,
    consulting: "The experts are working on their briefs…",
    synthesizing: `${orchestrator.name} is merging the answers…`,
  }[msg.status];

  return (
    <div className="bubble assistant team">
      <div className="byline">
        <Avatar agent={orchestrator} size={24} /> <strong>{orchestrator.name}</strong> <span className="muted">for the team</span>
      </div>
      {msg.approach && <p className="approach">{msg.approach}</p>}
      {msg.experts?.length > 0 && (
        <div className="experts">
          {msg.experts.map((e, i) => {
            const a = agentsById[e.agentId];
            const isOpen = open[i] ?? false;
            return (
              <div key={e.agentId} className={`expert-card ${e.status}`}>
                <button className="expert-toggle" onClick={() => setOpen((o) => ({ ...o, [i]: !isOpen }))} aria-expanded={isOpen}>
                  <Avatar agent={a} size={22} />
                  <strong>{a?.name}</strong>
                  <span className="muted small">{a?.title}</span>
                  <span className={`state ${e.status}`}>{e.status === "working" ? "working…" : e.status === "error" ? "failed" : "done"}</span>
                  <span className="chev">{isOpen ? "▾" : "▸"}</span>
                </button>
                {isOpen && (
                  <div className="expert-body">
                    <p className="brief">
                      <b>Brief:</b> {e.brief}
                    </p>
                    {e.answer ? <Markdown>{e.answer}</Markdown> : e.status === "working" && <p className="muted">Thinking…</p>}
                    {e.error && <p className="error">{e.error}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {msg.content && <Markdown>{msg.content}</Markdown>}
      {msg.pending && statusText && (
        <p className="status">
          <span className="spinner" /> {statusText}
        </p>
      )}
      {msg.error && <p className="error">{msg.error}</p>}
    </div>
  );
}

export default function ChatWindow({ agent, isTeam, orchestrator, agentsById, messages, busy, onSend, onStop, onClear, onMenu }) {
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [agent, isTeam]);

  const submit = (text) => {
    const value = (text ?? draft).trim();
    if (!value || busy) return;
    onSend(value);
    setDraft("");
  };

  const examples = isTeam ? TEAM_EXAMPLES : expertExamples(agent);
  const speaker = isTeam ? orchestrator : agent;

  return (
    <main className="chat">
      <Header agent={agent} isTeam={isTeam} orchestrator={orchestrator} onClear={onClear} onMenu={onMenu} hasMessages={messages.length > 0} />

      <div className="messages">
        {messages.length === 0 && (
          <div className="empty">
            {isTeam ? <span className="team-icon huge">✦</span> : <Avatar agent={agent} size={64} />}
            <h2>{isTeam ? "Ask the whole team" : `Talk to ${agent.name}`}</h2>
            <p className="muted">
              {isTeam
                ? `${orchestrator.name} reads your question, briefs the experts who can answer it, and gives you one combined answer. You can open each expert's answer too. Name experts or a group (for example “@team finance:”) to steer it.`
                : agent.description}
            </p>
            {!isTeam && (
              <p className="muted small">
                Reads {agent.knowledgeFiles.length} knowledge file{agent.knowledgeFiles.length === 1 ? "" : "s"} from <code>knowledge/{agent.id}/</code> and{" "}
                {agent.skills.length} skills, plus the research in <code>docs/</code>.
              </p>
            )}
            <div className="examples">
              {examples.map((ex) => (
                <button key={ex} onClick={() => submit(ex)}>
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="bubble user">
              <Markdown>{m.content}</Markdown>
            </div>
          ) : m.role === "team" ? (
            <TeamAnswer key={i} msg={m} agentsById={agentsById} orchestrator={orchestrator} />
          ) : (
            <div key={i} className="bubble assistant">
              <div className="byline">
                <Avatar agent={speaker} size={24} /> <strong>{speaker.name}</strong>
              </div>
              {m.content ? <Markdown>{m.content}</Markdown> : m.pending && <p className="status"><span className="spinner" /> Thinking…</p>}
              {m.error && <p className="error">{m.error}</p>}
            </div>
          )
        )}
        <div ref={endRef} />
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={inputRef}
          rows={2}
          value={draft}
          placeholder={isTeam ? "Ask the whole team…" : `Message ${agent.name}…`}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
        />
        {busy ? (
          <button type="button" className="primary" onClick={onStop}>
            Stop
          </button>
        ) : (
          <button type="submit" className="primary" disabled={!draft.trim()}>
            Send
          </button>
        )}
      </form>
    </main>
  );
}
