// Shared Claude API helpers for the Netlify Function. Runs on the server only.
import Anthropic from "@anthropic-ai/sdk";

// Server-side refusal fallback. Available for the Opus and Sonnet models;
// Haiku has no server-side fallback, so its requests go without it.
const FALLBACK_BETA = "server-side-fallback-2026-07-01";
const supportsFallback = (model) => !model.startsWith("claude-haiku");

let client;
export function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    const err = new Error("ANTHROPIC_API_KEY is not set. Add it in Netlify under Site configuration > Environment variables, then redeploy.");
    err.status = 500;
    err.expose = true;
    throw err;
  }
  // The SDK reads ANTHROPIC_API_KEY from the environment.
  client ??= new Anthropic({ maxRetries: 2, timeout: 55_000 });
  return client;
}

// Netlify streaming functions run for at most 60 seconds, so effort stays
// moderate and replies are length-capped.
function effortFor(model) {
  return model.startsWith("claude-haiku") ? "low" : "medium";
}

/**
 * Build request params. The large, stable system prompt is cached so follow-up
 * messages to the same expert cost a fraction of the first one.
 */
export function buildParams({ model, system, messages, maxTokens = 4000, effort, outputFormat }) {
  const params = {
    model,
    max_tokens: maxTokens,
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages,
    thinking: { type: "adaptive" },
    output_config: { effort: effort ?? effortFor(model), ...(outputFormat ? { format: outputFormat } : {}) },
  };
  if (supportsFallback(model)) {
    params.betas = [FALLBACK_BETA];
    params.fallbacks = "default";
  }
  return params;
}

export function startStream(params) {
  return getClient().beta.messages.stream(params);
}

/** Turn an SDK error into a short message that is safe to show in the browser. */
export function describeError(err) {
  if (err instanceof Anthropic.AuthenticationError) return "The Claude API rejected the API key. Check ANTHROPIC_API_KEY in Netlify.";
  if (err instanceof Anthropic.PermissionDeniedError) return "This API key does not have access to that model.";
  if (err instanceof Anthropic.NotFoundError) return "The Claude API did not find that model. Check the model IDs in web/scripts/build-data.mjs.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limit reached on the Claude API. Wait a minute and try again.";
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "The Claude API took too long to answer. Try a shorter question.";
  if (err instanceof Anthropic.APIConnectionError) return "Could not reach the Claude API.";
  if (err instanceof Anthropic.APIError) return `Claude API error${err.status ? ` (${err.status})` : ""}: ${err.message}`;
  return err?.message || "Unexpected error.";
}

/**
 * Stream a Claude reply to the browser as newline-delimited JSON:
 *   {"t":"text","v":"..."}               a piece of the answer
 *   {"t":"done","stop":"end_turn","model":"..."}
 *   {"t":"error","v":"..."}
 */
export function ndjsonStream(params) {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      const send = (obj) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      try {
        const stream = startStream(params);
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ t: "text", v: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ t: "error", v: "Claude declined to answer this one. Try rephrasing the question." });
        } else if (final.stop_reason === "max_tokens") {
          send({ t: "text", v: "\n\n_(Answer cut off at the length limit. Ask me to continue.)_" });
        }
        send({ t: "done", stop: final.stop_reason, model: final.model });
      } catch (err) {
        console.error(err);
        send({ t: "error", v: describeError(err) });
      } finally {
        controller.close();
      }
    },
  });
}

/** Run a request to completion and return the text of the reply. */
export async function complete(params) {
  const final = await startStream(params).finalMessage();
  if (final.stop_reason === "refusal") {
    const err = new Error("Claude declined to plan this question. Try rephrasing it.");
    err.status = 422;
    err.expose = true;
    throw err;
  }
  return final.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
}
