// Reads the expert team from the repository at build time and writes two files:
//
//   src/generated/team.json            Public data for the browser: names, roles,
//                                      personalities, models. No prompts.
//   netlify/lib/prompts.generated.mjs  Server-only data for the Netlify Function:
//                                      each agent's full system prompt (agent file,
//                                      its knowledge folder, its skills, the research).
//
// Sources (relative to the repository root, one level above web/):
//   .claude/agents/<group>/<agent-id>.md   agent definitions (frontmatter + prompt)
//   .claude/skills/<skill>/*.md            skills each agent preloads
//   knowledge/<agent-id>/**                each agent's knowledge folder
//   docs/README.md, docs/0*.md             the research
//
// Both outputs are git-ignored and rebuilt by `npm run build` (and `npm run dev`).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const here = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(here, "..");
const repoRoot = path.resolve(webDir, "..");

const AGENTS_DIR = path.join(repoRoot, ".claude", "agents");
const SKILLS_DIR = path.join(repoRoot, ".claude", "skills");
const KNOWLEDGE_DIR = path.join(repoRoot, "knowledge");
const DOCS_DIR = path.join(repoRoot, "docs");

const PUBLIC_OUT = path.join(webDir, "src", "generated", "team.json");
const SERVER_OUT = path.join(webDir, "netlify", "lib", "prompts.generated.mjs");

// Short model names in the agent files -> current Claude model IDs.
export const MODEL_IDS = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
};

const ORCHESTRATOR_ID = "engagement-lead";

// Text files we can put straight into a prompt. Anything else in a knowledge
// folder (PDFs, images, spreadsheets) is listed by name only.
const TEXT_EXTENSIONS = new Set([".md", ".markdown", ".txt", ".csv", ".tsv", ".json", ".yaml", ".yml"]);
const MAX_KNOWLEDGE_FILE_BYTES = 200_000;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out.sort();
}

const rel = (p) => path.relative(repoRoot, p).split(path.sep).join("/");

function parseFrontmatter(text, file) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing YAML frontmatter`);
  return { meta: YAML.parse(match[1]) ?? {}, body: match[2].trim() };
}

// "- **Voice:** Precise, unflappable ..." -> "Precise, unflappable ..."
function bullet(body, label) {
  const m = body.match(new RegExp(`^- \\*\\*${label}:\\*\\*\\s*(.+)$`, "m"));
  return m ? m[1].trim() : "";
}

function titleFrom(body, description) {
  const m = body.match(/^You are the \*\*(.+?)\*\*/m);
  if (m) return m[1];
  return (description || "").split(/ for the | that /)[0];
}

function readSkill(name) {
  const dir = path.join(SKILLS_DIR, name);
  const files = walk(dir).filter((f) => f.endsWith(".md"));
  if (!files.length) return null;
  // SKILL.md first, then supporting files (for example team-orchestration/roster.md).
  files.sort((a, b) => (path.basename(a) === "SKILL.md" ? -1 : path.basename(b) === "SKILL.md" ? 1 : a.localeCompare(b)));
  return files.map((f) => `<file path="${rel(f)}">\n${fs.readFileSync(f, "utf8").trim()}\n</file>`).join("\n\n");
}

function readKnowledge(agentId) {
  const dir = path.join(KNOWLEDGE_DIR, agentId);
  const files = walk(dir);
  const included = [];
  const listedOnly = [];
  for (const f of files) {
    const ext = path.extname(f).toLowerCase();
    const size = fs.statSync(f).size;
    if (TEXT_EXTENSIONS.has(ext) && size <= MAX_KNOWLEDGE_FILE_BYTES) {
      included.push({ path: rel(f), text: fs.readFileSync(f, "utf8").trim() });
    } else {
      listedOnly.push(rel(f));
    }
  }
  return { included, listedOnly };
}

function readResearch() {
  const files = walk(DOCS_DIR).filter((f) => {
    const name = path.basename(f);
    return name === "README.md" || /^0\d-.*\.md$/.test(name);
  });
  return files.map((f) => `<file path="${rel(f)}">\n${fs.readFileSync(f, "utf8").trim()}\n</file>`).join("\n\n");
}

function webPreface(agent, isOrchestrator) {
  const lines = [
    "# Where you are running",
    "",
    `You are ${agent.name}, answering the owner in a web chat app (not in Claude Code).`,
    "In this app you have no file, search, web or subagent tools, and you cannot save files. Everything you would normally read is already included in this prompt:",
    `- your knowledge folder \`knowledge/${agent.id}/\`, already read (newer and more specific than \`docs/\`; follow it when they conflict and cite it by path),`,
    "- your preloaded skills,",
    "- the research in `docs/` (dated December 2026).",
    "",
    "So: skip the steps that tell you to list, read or glob files, and answer straight from the material below. Where your instructions say to use Python, Bash, web search or to save a file, do the math by hand and show it, say which live facts the owner should verify, and offer the content in your reply instead of saving it.",
    "Write in Markdown. Keep answers as short as the question allows.",
  ];
  if (isOrchestrator) {
    lines.push(
      "",
      "In this app the experts are consulted by the app itself, not by you through the Agent tool. You will be asked either to plan which experts to brief (return the plan in the requested format) or to merge the experts' answers into one combined answer. When the owner talks to you directly, answer as Elena."
    );
  }
  if (agent.id === "team-builder") {
    lines.push("", "You cannot edit the team from this app. Describe the exact changes you would make; the owner applies them in Claude Code.");
  }
  return lines.join("\n");
}

function build() {
  const agentFiles = walk(AGENTS_DIR).filter((f) => f.endsWith(".md"));
  if (!agentFiles.length) throw new Error(`No agents found in ${AGENTS_DIR}`);

  const research = readResearch();
  const publicAgents = [];
  const prompts = {};
  const problems = [];

  for (const file of agentFiles) {
    const { meta, body } = parseFrontmatter(fs.readFileSync(file, "utf8"), rel(file));
    const id = meta.name || path.basename(file, ".md");
    const group = path.basename(path.dirname(file));
    const modelShort = String(meta.model || "sonnet").toLowerCase();
    const model = MODEL_IDS[modelShort];
    if (!model) problems.push(`${rel(file)}: unknown model "${meta.model}"`);

    const name = (bullet(body, "Name").match(/^([^.]+)\./) || [])[1] || id;
    const agent = {
      id,
      name,
      title: titleFrom(body, meta.description),
      group,
      model: modelShort,
      modelId: model,
      voice: bullet(body, "Voice"),
      workingStyle: bullet(body, "Working style"),
      description: meta.description || "",
      skills: Array.isArray(meta.skills) ? meta.skills : [],
      isOrchestrator: id === ORCHESTRATOR_ID,
    };

    const knowledge = readKnowledge(id);
    agent.knowledgeFiles = knowledge.included.map((k) => k.path).concat(knowledge.listedOnly);

    const skillBlocks = [];
    for (const s of agent.skills) {
      const text = readSkill(s);
      if (text) skillBlocks.push(`<skill name="${s}">\n${text}\n</skill>`);
      else problems.push(`${id}: skill "${s}" not found in .claude/skills`);
    }

    const knowledgeBlock = [
      ...knowledge.included.map((k) => `<file path="${k.path}">\n${k.text}\n</file>`),
      ...knowledge.listedOnly.map((p) => `<file path="${p}">(binary or very large file, not included; ask the owner to add a short .md summary)</file>`),
    ].join("\n\n");

    const system = [
      webPreface(agent, agent.isOrchestrator),
      "# Your agent definition",
      body,
      `# Your knowledge folder: knowledge/${id}/`,
      knowledgeBlock || "(empty)",
      "# Your preloaded skills",
      skillBlocks.join("\n\n") || "(none)",
      "# The research (docs/)",
      research,
    ].join("\n\n");

    prompts[id] = { model, system };
    publicAgents.push(agent);
  }

  if (!prompts[ORCHESTRATOR_ID]) problems.push(`Orchestrator "${ORCHESTRATOR_ID}" not found`);
  if (problems.length) {
    console.error("build-data found problems:\n- " + problems.join("\n- "));
    process.exit(1);
  }

  // Group order follows the roster: strategy first, meta last.
  const groupOrder = [
    "strategy-and-business",
    "coffee-and-product",
    "finance",
    "legal-and-compliance",
    "design-build-and-technology",
    "operations-and-people",
    "marketing-and-community",
    "risk",
    "meta",
  ];
  const rank = (g) => (groupOrder.indexOf(g) === -1 ? 99 : groupOrder.indexOf(g));
  publicAgents.sort((a, b) => rank(a.group) - rank(b.group) || Number(b.isOrchestrator) - Number(a.isOrchestrator) || a.name.localeCompare(b.name));

  fs.mkdirSync(path.dirname(PUBLIC_OUT), { recursive: true });
  fs.writeFileSync(PUBLIC_OUT, JSON.stringify({ generatedAt: new Date().toISOString(), orchestratorId: ORCHESTRATOR_ID, agents: publicAgents }, null, 2));

  // Plain JS module so it bundles into the function without JSON import attributes.
  // Roster for the orchestrator's planning step: who exists and what they do.
  const roster = publicAgents
    .filter((a) => !a.isOrchestrator && a.id !== "team-builder")
    .map((a) => ({ id: a.id, name: a.name, title: a.title, group: a.group, description: a.description }));
  fs.writeFileSync(
    SERVER_OUT,
    "// Generated by scripts/build-data.mjs. Do not edit; do not commit.\n" +
      `export const ORCHESTRATOR_ID = ${JSON.stringify(ORCHESTRATOR_ID)};\n` +
      `export const ROSTER = ${JSON.stringify(roster)};\n` +
      `export const NAMES = ${JSON.stringify(Object.fromEntries(publicAgents.map((a) => [a.id, a.name])))};\n` +
      `export const PROMPTS = ${JSON.stringify(prompts)};\n`
  );

  const sizes = Object.values(prompts).map((p) => p.system.length);
  console.log(
    `build-data: ${publicAgents.length} agents, ${new Set(publicAgents.map((a) => a.group)).size} groups. ` +
      `System prompts ${Math.min(...sizes).toLocaleString()} to ${Math.max(...sizes).toLocaleString()} characters.`
  );
}

build();
