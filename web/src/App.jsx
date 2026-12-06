import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import team from "./generated/team.json";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import PasswordDialog from "./components/PasswordDialog.jsx";
import { NeedsPassword, postJson, streamReply } from "./api.js";

import { TEAM_ID } from "./constants.js";
const STORAGE_KEY = "experts.conversations.v1";

const agentsById = Object.fromEntries(team.agents.map((a) => [a.id, a]));

function loadConversations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

// Team history sent back to the server: the owner's questions and Elena's combined answers.
function teamHistory(messages) {
  return messages
    .filter((m) => (m.role === "user" || m.role === "team") && m.content && !m.error)
    .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.content }));
}

export default function App() {
  const [selected, setSelected] = useState(TEAM_ID);
  const [conversations, setConversations] = useState(loadConversations);
  const [busy, setBusy] = useState({});
  const [askPassword, setAskPassword] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const controllers = useRef({});

  useEffect(() => {
    // Don't persist half-finished replies.
    const settled = Object.fromEntries(
      Object.entries(conversations).map(([k, list]) => [k, list.map((m) => (m.pending ? { ...m, pending: false, error: m.error || "Interrupted." } : m))])
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settled));
  }, [conversations]);

  const messages = conversations[selected] || [];

  // Update the last message of a conversation.
  const patchLast = useCallback((convId, patch) => {
    setConversations((all) => {
      const list = [...(all[convId] || [])];
      const last = list[list.length - 1];
      list[list.length - 1] = { ...last, ...(typeof patch === "function" ? patch(last) : patch) };
      return { ...all, [convId]: list };
    });
  }, []);

  const append = (convId, ...items) => setConversations((all) => ({ ...all, [convId]: [...(all[convId] || []), ...items] }));

  const handleError = (convId, err, partial) => {
    if (err.name === "AbortError") {
      patchLast(convId, (m) => ({ pending: false, status: "stopped", error: "Stopped." }));
      return;
    }
    if (err instanceof NeedsPassword) setAskPassword(true);
    patchLast(convId, { pending: false, status: "error", error: err.message, ...(partial ? { content: partial } : {}) });
  };

  async function askExpert(agentId, text, signal) {
    const history = [...(conversations[agentId] || []).filter((m) => !m.error && m.content), { role: "user", content: text }];
    append(agentId, { role: "user", content: text }, { role: "assistant", agentId, content: "", pending: true });
    try {
      await streamReply(
        { action: "chat", agentId, messages: history.map(({ role, content }) => ({ role, content })) },
        (full) => patchLast(agentId, { content: full }),
        signal
      );
      patchLast(agentId, { pending: false });
    } catch (err) {
      handleError(agentId, err, err.partial);
    }
  }

  async function askTeam(text, signal) {
    const history = teamHistory(conversations[TEAM_ID] || []);
    append(TEAM_ID, { role: "user", content: text }, { role: "team", status: "planning", experts: [], content: "", pending: true });
    try {
      const plan = await postJson({ action: "plan", question: text, history }, signal);
      const experts = plan.experts.map((e) => ({ ...e, answer: "", status: "working" }));
      patchLast(TEAM_ID, { status: "consulting", approach: plan.approach, experts });

      const setExpert = (i, patch) =>
        patchLast(TEAM_ID, (m) => ({ experts: m.experts.map((e, j) => (j === i ? { ...e, ...patch } : e)) }));

      const results = await Promise.allSettled(
        experts.map((e, i) =>
          streamReply(
            { action: "consult", agentId: e.agentId, question: text, brief: e.brief, history },
            (full) => setExpert(i, { answer: full }),
            signal
          ).then(
            (answer) => (setExpert(i, { status: "done" }), answer),
            (err) => {
              setExpert(i, { status: "error", error: err.message, answer: err.partial || "" });
              throw err;
            }
          )
        )
      );
      if (signal.aborted) throw Object.assign(new Error("Stopped."), { name: "AbortError" });
      if (results.every((r) => r.status === "rejected")) throw results[0].reason;

      patchLast(TEAM_ID, { status: "synthesizing" });
      const contributions = experts.map((e, i) => ({ agentId: e.agentId, answer: results[i].status === "fulfilled" ? results[i].value : "" }));
      await streamReply(
        { action: "synthesize", question: text, history, contributions },
        (full) => patchLast(TEAM_ID, { content: full }),
        signal
      );
      patchLast(TEAM_ID, { status: "done", pending: false });
    } catch (err) {
      handleError(TEAM_ID, err, err.partial);
    }
  }

  async function send(text) {
    const convId = selected;
    if (busy[convId]) return;
    const controller = new AbortController();
    controllers.current[convId] = controller;
    setBusy((b) => ({ ...b, [convId]: true }));
    try {
      if (convId === TEAM_ID) await askTeam(text, controller.signal);
      else await askExpert(convId, text, controller.signal);
    } finally {
      setBusy((b) => ({ ...b, [convId]: false }));
      delete controllers.current[convId];
    }
  }

  const stop = () => controllers.current[selected]?.abort();
  const clear = () => setConversations((all) => ({ ...all, [selected]: [] }));

  const current = useMemo(() => (selected === TEAM_ID ? null : agentsById[selected]), [selected]);

  return (
    <div className={`app ${sidebarOpen ? "sidebar-open" : ""}`}>
      <Sidebar
        agents={team.agents}
        selected={selected}
        busy={busy}
        onSelect={(id) => {
          setSelected(id);
          setSidebarOpen(false);
        }}
        orchestrator={agentsById[team.orchestratorId]}
      />
      <div className="scrim" onClick={() => setSidebarOpen(false)} />
      <ChatWindow
        agent={current}
        isTeam={selected === TEAM_ID}
        orchestrator={agentsById[team.orchestratorId]}
        agentsById={agentsById}
        messages={messages}
        busy={!!busy[selected]}
        onSend={send}
        onStop={stop}
        onClear={clear}
        onMenu={() => setSidebarOpen(true)}
      />
      {askPassword && <PasswordDialog onClose={() => setAskPassword(false)} />}
    </div>
  );
}
