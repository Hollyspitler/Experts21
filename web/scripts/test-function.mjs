// Offline test of the Netlify Function. Starts a fake Claude API on localhost,
// points the Anthropic SDK at it, and calls the function the way Netlify does.
// No API key or network needed. Run `npm run build:data` first (npm test:function does not).
//
//   npm run build:data && npm run test:function

process.env.NO_PROXY = [process.env.NO_PROXY, "127.0.0.1", "localhost"].filter(Boolean).join(",");
process.env.no_proxy = process.env.NO_PROXY;
import http from "node:http";
import assert from "node:assert/strict";

const requests = [];
let planReply = "{}";

function sse(res, text, stopReason = "end_turn") {
  res.writeHead(200, { "content-type": "text/event-stream" });
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify({ type: event, ...data })}\n\n`);
  send("message_start", {
    message: { id: "msg_test", type: "message", role: "assistant", model: "mock", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 } },
  });
  send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  for (const piece of text.match(/.{1,7}/gs) ?? []) send("content_block_delta", { index: 0, delta: { type: "text_delta", text: piece } });
  send("content_block_stop", { index: 0 });
  send("message_delta", { delta: { stop_reason: stopReason, stop_sequence: null }, usage: { output_tokens: 5 } });
  send("message_stop", {});
  res.end();
}

const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const body = JSON.parse(raw);
    requests.push({ url: req.url, headers: req.headers, body });
    if (body.output_config?.format) return sse(res, planReply);
    const ask = body.messages.at(-1).content;
    if (ask.includes("please refuse")) return sse(res, "", "refusal");
    sse(res, `Mock answer from ${body.model}.`);
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
process.env.ANTHROPIC_API_KEY = "test-key";

const { default: handler, config } = await import("../netlify/functions/chat.mjs");
assert.equal(config.path, "/api/chat");

const call = (body, headers = {}) =>
  handler(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) }));

async function readStream(res) {
  const lines = (await res.text()).trim().split("\n").map((l) => JSON.parse(l));
  return { text: lines.filter((l) => l.t === "text").map((l) => l.v).join(""), lines };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`ok  ${name}`);
}

await test("chat with an Opus expert streams the answer and keeps the key server-side", async () => {
  const res = await call({ action: "chat", agentId: "financial-analyst", messages: [{ role: "user", content: "What is break-even?" }] });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /ndjson/);
  const { text, lines } = await readStream(res);
  assert.equal(text, "Mock answer from claude-opus-5-5.");
  assert.equal(lines.at(-1).t, "done");
  const sent = requests.at(-1);
  // The key goes from the server environment to the Claude API, never from the browser.
  assert.ok(sent.headers["x-api-key"] === "test-key" || sent.headers.authorization === "Bearer test-key");
  assert.equal(sent.body.model, "claude-opus-5-5");
  assert.equal(sent.body.fallbacks, "default");
  assert.match(sent.headers["anthropic-beta"], /server-side-fallback-2026-07-01/);
  assert.equal(sent.body.system[0].cache_control.type, "ephemeral");
  assert.match(sent.body.system[0].text, /Priya/);
  assert.match(sent.body.system[0].text, /knowledge\/financial-analyst\/README\.md/);
  assert.match(sent.body.system[0].text, /<skill name="financial-modeling">/);
  assert.match(sent.body.system[0].text, /docs\/04-costs\.md/);
});

await test("Haiku expert uses claude-haiku-5-5 without the fallback beta", async () => {
  const res = await call({ action: "chat", agentId: "tech-specialist", messages: [{ role: "user", content: "Which POS?" }] });
  assert.equal((await readStream(res)).text, "Mock answer from claude-haiku-5-5.");
  const sent = requests.at(-1);
  assert.equal(sent.body.fallbacks, undefined);
  assert.equal(sent.body.output_config.effort, "low");
});

await test("Sonnet expert uses claude-sonnet-5-5 and merges repeated roles", async () => {
  const res = await call({
    action: "chat",
    agentId: "coffee-director",
    messages: [
      { role: "assistant", content: "stray" },
      { role: "user", content: "one" },
      { role: "user", content: "two" },
    ],
  });
  await readStream(res);
  const sent = requests.at(-1);
  assert.equal(sent.body.model, "claude-sonnet-5-5");
  assert.deepEqual(sent.body.messages, [{ role: "user", content: "one\n\ntwo" }]);
});

await test("plan: Elena picks experts, unknown and duplicate IDs are dropped", async () => {
  planReply = JSON.stringify({
    approach: "Finance leads.",
    experts: [
      { agentId: "financial-analyst", brief: "Check the budget." },
      { agentId: "not-an-agent", brief: "x" },
      { agentId: "engagement-lead", brief: "x" },
      { agentId: "financial-analyst", brief: "dup" },
      { agentId: "funding-advisor", brief: "Size the reserve." },
    ],
  });
  const res = await call({ action: "plan", question: "Check our budget", history: [] });
  assert.equal(res.status, 200);
  const plan = await res.json();
  assert.equal(plan.approach, "Finance leads.");
  assert.deepEqual(plan.experts.map((e) => e.agentId), ["financial-analyst", "funding-advisor"]);
  assert.equal(plan.experts[0].name, "Priya");
  const sent = requests.at(-1);
  assert.equal(sent.body.model, "claude-opus-5-5");
  assert.equal(sent.body.output_config.format.type, "json_schema");
  assert.match(sent.body.system[0].text, /Elena/);
});

await test("consult streams one expert's answer to its brief", async () => {
  const res = await call({ action: "consult", agentId: "funding-advisor", question: "Check our budget", brief: "Size the reserve.", history: [] });
  assert.equal((await readStream(res)).text, "Mock answer from claude-opus-5-5.");
  assert.match(requests.at(-1).body.messages[0].content, /Size the reserve\./);
});

await test("synthesize streams Elena's combined answer", async () => {
  const res = await call({
    action: "synthesize",
    question: "Check our budget",
    history: [{ role: "user", content: "earlier q" }, { role: "assistant", content: "earlier a" }],
    contributions: [{ agentId: "financial-analyst", answer: "Budget is fine." }, { agentId: "funding-advisor", answer: "" }],
  });
  assert.equal((await readStream(res)).text, "Mock answer from claude-opus-5-5.");
  const prompt = requests.at(-1).body.messages[0].content;
  assert.match(prompt, /Budget is fine\./);
  assert.match(prompt, /failed or was skipped/);
  assert.match(prompt, /Owner: earlier q/);
});

await test("refusals become a readable error", async () => {
  const res = await call({ action: "chat", agentId: "market-analyst", messages: [{ role: "user", content: "please refuse" }] });
  const { lines } = await readStream(res);
  assert.ok(lines.some((l) => l.t === "error" && /declined/.test(l.v)));
});

await test("bad input gets a 400", async () => {
  assert.equal((await call({ action: "chat", agentId: "nobody", messages: [{ role: "user", content: "hi" }] })).status, 400);
  assert.equal((await call({ action: "chat", agentId: "financial-analyst", messages: [] })).status, 400);
  assert.equal((await call({ action: "explode" })).status, 400);
  assert.equal((await handler(new Request("http://localhost/api/chat"))).status, 405);
});

await test("APP_PASSWORD protects the function when set", async () => {
  process.env.APP_PASSWORD = "s3cret";
  const body = { action: "chat", agentId: "financial-analyst", messages: [{ role: "user", content: "hi" }] };
  const denied = await call(body);
  assert.equal(denied.status, 401);
  assert.equal((await denied.json()).needsPassword, true);
  const allowed = await call(body, { "x-app-password": "s3cret" });
  assert.equal(allowed.status, 200);
  await allowed.text();
  delete process.env.APP_PASSWORD;
});

await test("a missing ANTHROPIC_API_KEY is reported clearly", async () => {
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  // The client is created once and cached, so test through a fresh module instance.
  const fresh = await import(`../netlify/lib/claude.mjs?fresh=${Date.now()}`);
  assert.throws(() => fresh.getClient(), /ANTHROPIC_API_KEY is not set/);
  process.env.ANTHROPIC_API_KEY = saved;
});

server.close();
console.log(`\n${passed} tests passed.`);
