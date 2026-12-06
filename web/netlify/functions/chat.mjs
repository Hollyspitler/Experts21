// Netlify Function: the only place the Claude API is called.
// The API key comes from the ANTHROPIC_API_KEY environment variable in Netlify
// and never reaches the browser.
//
// POST /api/chat with a JSON body. Actions:
//   { action: "chat", agentId, messages }                talk to one expert (streams NDJSON)
//   { action: "plan", question, history }                Elena picks experts + briefs (JSON)
//   { action: "consult", agentId, question, brief, history }  one expert answers Elena's brief (streams)
//   { action: "synthesize", question, history, contributions } Elena merges the answers (streams)

import { PROMPTS, ROSTER, NAMES, ORCHESTRATOR_ID } from "../lib/prompts.generated.mjs";
import { buildParams, ndjsonStream, complete, describeError } from "../lib/claude.mjs";

export const config = { path: "/api/chat" };

const MAX_MESSAGES = 40;
const MAX_CHARS = 20_000;
const MAX_EXPERTS = 7;

class BadRequest extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
    this.expose = true;
  }
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const streamResponse = (params) =>
  new Response(ndjsonStream(params), {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });

function text(value, field, max = MAX_CHARS) {
  if (typeof value !== "string" || !value.trim()) throw new BadRequest(`"${field}" must be a non-empty string.`);
  return value.slice(0, max);
}

function agent(id) {
  if (typeof id !== "string" || !Object.hasOwn(PROMPTS, id)) throw new BadRequest(`Unknown agent "${id}".`);
  return PROMPTS[id];
}

/** Keep the last turns, make roles valid, and make sure the list starts with the owner and alternates. */
function cleanMessages(list, field = "messages") {
  if (!Array.isArray(list)) throw new BadRequest(`"${field}" must be an array.`);
  const out = [];
  for (const m of list.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) continue;
    const content = m.content.slice(0, MAX_CHARS);
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += "\n\n" + content;
    else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

function historyText(history) {
  const turns = cleanMessages(history ?? [], "history");
  if (!turns.length) return "";
  return (
    "Earlier in this team conversation:\n\n" +
    turns.map((m) => `${m.role === "user" ? "Owner" : "Elena (team answer)"}: ${m.content}`).join("\n\n") +
    "\n\n---\n\n"
  );
}

const PLAN_SCHEMA = {
  type: "json_schema",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["approach", "experts"],
    properties: {
      approach: { type: "string", description: "One or two sentences to the owner on how you will tackle the question and why these experts." },
      experts: {
        type: "array",
        description: "2 to 7 experts to brief: one lead first, then supporters.",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["agentId", "brief"],
          properties: {
            agentId: { type: "string", enum: ROSTER.map((r) => r.id) },
            brief: { type: "string", description: "The exact sub-question for this expert, with the facts and numbers they should assume." },
          },
        },
      },
    },
  },
};

async function plan(body) {
  const question = text(body.question, "question");
  const lead = agent(ORCHESTRATOR_ID);
  const roster = ROSTER.map((r) => `- \`${r.id}\` (${r.name}, ${r.group}): ${r.description}`).join("\n");
  const prompt =
    historyText(body.history) +
    `The owner asked the whole team:\n\n<question>\n${question}\n</question>\n\n` +
    "Plan an Orchestrated answer, following your team-orchestration skill: pick one lead expert and the supporters this question really needs (2 to 7 experts in total, fewer for narrow questions). " +
    "If the owner names experts, groups or @team, respect that (for @team or a whole group, still pick at most 7 of the most relevant). " +
    "For each, write a self-contained brief: their exact sub-question, the owner's facts, and the shared base case (1,200 sf, $8.50 ticket, 250 transactions/day, ~$64k/month sales, break-even ~200/day) unless the owner gave other numbers. " +
    "Do not answer the question yet.\n\nThe experts you can brief:\n" +
    roster;

  const raw = await complete(
    buildParams({ model: lead.model, system: lead.system, messages: [{ role: "user", content: prompt }], maxTokens: 4000, effort: "low", outputFormat: PLAN_SCHEMA })
  );
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw Object.assign(new Error("Elena's plan came back in an unexpected format. Try again."), { status: 502, expose: true });
  }
  const seen = new Set();
  const experts = (parsed.experts ?? [])
    .filter((e) => e && Object.hasOwn(PROMPTS, e.agentId) && e.agentId !== ORCHESTRATOR_ID && !seen.has(e.agentId) && seen.add(e.agentId))
    .slice(0, MAX_EXPERTS)
    .map((e) => ({ agentId: e.agentId, name: NAMES[e.agentId], brief: String(e.brief ?? "").slice(0, 4000) }));
  if (!experts.length) throw Object.assign(new Error("Elena did not pick any experts. Try rephrasing the question."), { status: 502, expose: true });
  return json({ approach: String(parsed.approach ?? ""), experts });
}

function consult(body) {
  const id = body.agentId;
  const expert = agent(id);
  if (id === ORCHESTRATOR_ID) throw new BadRequest("The orchestrator is not consulted as an expert.");
  const prompt =
    historyText(body.history) +
    `Elena (engagement-lead) is briefing you as part of a team answer.\n\n` +
    `The owner's question:\n<question>\n${text(body.question, "question")}\n</question>\n\n` +
    `Your brief:\n<brief>\n${text(body.brief, "brief", 4000)}\n</brief>\n\n` +
    `Answer exactly your brief in about 300 words at most, in Markdown. Lead with your answer, cite research files for figures, state any number you depend on from another expert, and sign as "${NAMES[id]} (${id})".`;
  return streamResponse(buildParams({ model: expert.model, system: expert.system, messages: [{ role: "user", content: prompt }], maxTokens: 3000 }));
}

function synthesize(body) {
  const lead = agent(ORCHESTRATOR_ID);
  if (!Array.isArray(body.contributions) || !body.contributions.length) throw new BadRequest('"contributions" must be a non-empty array.');
  const parts = body.contributions.slice(0, MAX_EXPERTS).map((c) => {
    const id = Object.hasOwn(NAMES, c?.agentId) ? c.agentId : "unknown";
    const answer = typeof c?.answer === "string" && c.answer.trim() ? c.answer.slice(0, 8000) : "(no answer: this expert failed or was skipped)";
    return `<contribution expert="${id}" name="${NAMES[id] ?? "unknown"}">\n${answer}\n</contribution>`;
  });
  const prompt =
    historyText(body.history) +
    `The owner asked the whole team:\n<question>\n${text(body.question, "question")}\n</question>\n\n` +
    `Your experts answered:\n\n${parts.join("\n\n")}\n\n` +
    "Write the one combined answer to the owner as Elena, following rule 5 of your instructions: lead with the recommendation or yes/no/only-if, then the table or plan, the reasons with cited numbers, where experts disagreed and how you settled it, the biggest risk, what to verify, and which experts you consulted. " +
    "Use only what the experts said and the research; if an expert failed, say so. Keep it under about 600 words.";
  return streamResponse(buildParams({ model: lead.model, system: lead.system, messages: [{ role: "user", content: prompt }], maxTokens: 5000 }));
}

function chat(body) {
  const expert = agent(body.agentId);
  const messages = cleanMessages(body.messages);
  if (!messages.length || messages[messages.length - 1].role !== "user") throw new BadRequest("The last message must be from the owner.");
  return streamResponse(buildParams({ model: expert.model, system: expert.system, messages, maxTokens: 6000 }));
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  // Optional shared password, so a public URL can't spend your API credit.
  const password = process.env.APP_PASSWORD;
  if (password && req.headers.get("x-app-password") !== password) {
    return json({ error: "Password required.", needsPassword: true }, 401);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Body must be JSON." }, 400);
  }

  try {
    switch (body?.action ?? "chat") {
      case "chat":
        return chat(body);
      case "plan":
        return await plan(body);
      case "consult":
        return consult(body);
      case "synthesize":
        return synthesize(body);
      default:
        throw new BadRequest(`Unknown action "${body.action}".`);
    }
  } catch (err) {
    // Our own errors carry a message meant for the owner; SDK errors get a safe summary.
    const status = err.status >= 400 && err.status < 600 ? err.status : 500;
    if (status >= 500) console.error(err);
    return json({ error: err.expose ? err.message : describeError(err) }, status);
  }
};
