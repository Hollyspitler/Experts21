// Browser side of the API. Every call goes to the Netlify Function at /api/chat;
// the Claude API key lives only on the server.

const ENDPOINT = "/api/chat";
const PASSWORD_KEY = "experts.appPassword";

export class NeedsPassword extends Error {}

export const getPassword = () => localStorage.getItem(PASSWORD_KEY) || "";
export const setPassword = (value) => localStorage.setItem(PASSWORD_KEY, value);

async function post(body, signal) {
  const headers = { "content-type": "application/json" };
  const password = getPassword();
  if (password) headers["x-app-password"] = password;
  const res = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify(body), signal });
  if (res.status === 401) throw new NeedsPassword("Password required.");
  if (!res.ok) {
    let message = `Request failed (${res.status}).`;
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch {
      if (res.status === 404) message = "The /api/chat function was not found. Locally, run `netlify dev` instead of `npm run dev`.";
    }
    throw new Error(message);
  }
  return res;
}

export async function postJson(body, signal) {
  return (await post(body, signal)).json();
}

/** Stream a reply. Calls onText(fullTextSoFar) as text arrives; resolves with the full text. */
export async function streamReply(body, onText, signal) {
  const res = await post(body, signal);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  let error = null;

  const handle = (line) => {
    if (!line.trim()) return;
    const msg = JSON.parse(line);
    if (msg.t === "text") {
      full += msg.v;
      onText(full);
    } else if (msg.t === "error") {
      error = msg.v;
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    lines.forEach(handle);
  }
  handle(buffer);
  if (error) throw Object.assign(new Error(error), { partial: full });
  return full;
}
