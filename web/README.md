# Experts web app

A web app for talking to the Miami coffee shop expert team.

- **Sidebar:** every agent in `.claude/agents/`, grouped like the roster, with its first name, role, personality (voice and working style) and model (opus, sonnet or haiku). Search by name, role, group or model.
- **Chat:** talk to one expert. Each expert answers with its own system prompt, its knowledge folder `knowledge/<agent-id>/`, its preloaded skills and the research in `docs/`.
- **Ask the whole team:** the orchestrator, Elena (`engagement-lead`), picks the experts the question needs, briefs them, runs them in parallel and merges their answers into one. You can open each expert's answer too. You can steer her the same way as in Claude Code, for example `@team finance: …` or by naming experts.

Conversations are saved in your browser only (local storage). **Clear** empties the current one.

## How it works

| Part | What it does |
|---|---|
| `scripts/build-data.mjs` | Runs at build time. Reads the agents, skills, knowledge folders and research from this repository and writes `src/generated/team.json` (names, roles, personalities and models for the browser) and `netlify/lib/prompts.generated.mjs` (the full system prompts, for the server only). Both are rebuilt on every build and are not committed. |
| `src/` | The React app (Vite). It only ever calls `/api/chat`. |
| `netlify/functions/chat.mjs` | The Netlify Function that calls the Claude API. Your API key is read from the `ANTHROPIC_API_KEY` environment variable on Netlify and is never sent to the browser. |
| `../netlify.toml` | Tells Netlify to build from `web/`, publish `dist/` and deploy the function. No settings are needed in the Netlify UI. |

Models: `opus` runs on `claude-opus-5-5`, `sonnet` on `claude-sonnet-5-5`, `haiku` on `claude-haiku-5-5`. The mapping is `MODEL_IDS` in `scripts/build-data.mjs`.

**Ask the whole team** makes several calls in a row: Elena plans (one call), the chosen experts answer in parallel (one call each, usually 2 to 7), then Elena merges the answers (one call). Each call is its own function run, which keeps every run inside Netlify's 60-second limit for streaming functions.

## Deploy to Netlify, step by step

You need a Netlify account (free is fine), access to this GitHub repository, and a Claude API key.

1. **Get a Claude API key.** Sign in at [platform.claude.com](https://platform.claude.com), open **API Keys**, and create a key. Copy it; it starts with `sk-ant-`. Add a little credit under **Billing** if your account has none.
2. **Create the site.** In Netlify, click **Add new project → Import an existing project → GitHub**, authorize Netlify if asked, and pick the `Experts21` repository.
3. **Leave the build settings as they are.** Netlify reads `netlify.toml` and fills in base directory `web`, build command `npm run build`, publish directory `web/dist` and functions directory `web/netlify/functions`. Branch to deploy: `main`.
4. **Add your API key before the first deploy.** On the same screen, click **Add environment variables** (or later: **Project configuration → Environment variables → Add a variable**):
   - Key: `ANTHROPIC_API_KEY`
   - Value: your `sk-ant-…` key
   - Scope: at least **Functions**. Mark it as a secret if Netlify offers that.
5. **Optional but recommended: add a password.** Anyone who finds your site's address could otherwise use your API credit. Add a second variable `APP_PASSWORD` with a password of your choice. The app then asks for it once per browser.
6. **Deploy.** Click **Deploy**. The first build takes a minute or two. If you added or changed a variable after deploying, go to **Deploys → Trigger deploy → Deploy site** so the function picks it up.
7. **Open the site** at the `https://<name>.netlify.app` address Netlify shows, pick an expert or **Ask the whole team**, and send a message.

After that, every push to `main` redeploys the site automatically, including changes to agents, skills, knowledge folders or research. To give an expert a new document, add it to `knowledge/<agent-id>/` and push; the next deploy includes it.

### If something goes wrong

| What you see | What to do |
|---|---|
| "ANTHROPIC_API_KEY is not set" | Add the variable (step 4), then trigger a new deploy (step 6). |
| "The Claude API rejected the API key" | The key is wrong or was revoked. Create a new one and update the variable. |
| "Rate limit reached" | Wait a minute, or raise your limits in the Claude Console. Asking the whole team sends several requests at once. |
| An answer stops with "cut off at the length limit" | Ask the expert to continue, or ask a narrower question. |
| The build fails at `build-data` | An agent file has broken frontmatter or names a skill that doesn't exist. The build log names the file. Running `python3 scripts/validate_team.py` from the repo root finds the same problems. |
| Function logs | Netlify: **Logs → Functions → chat**. |

## Run it on your computer

Requires Node.js 20 or later.

```bash
npm install -g netlify-cli      # once
cd web
npm install
export ANTHROPIC_API_KEY=sk-ant-...   # or put it in web/.env
netlify dev                      # runs the app and the function together, usually on http://localhost:8888
```

`npm run dev` alone serves the React app without the function, so chats fail with "function not found". Use `netlify dev`.

Other commands, all from `web/`:

```bash
npm run build                               # build data + production bundle into dist/
npm run build:data && npm run test:function # offline test of the function against a fake Claude API (no key needed)
```

## Costs

Each expert's system prompt is about 20,000 tokens (its definition, knowledge folder, skills and the research). It is cached, so follow-up messages to the same expert within a few minutes cost much less than the first. A team question costs roughly as much as talking to each chosen expert once, plus two calls to Elena. Opus experts cost the most and Haiku experts the least; see `docs/agent-brains.md` for who uses which.

## Limits compared with Claude Code

In this app the experts have no file, web search or code tools. They answer from the material built into their prompts, do math by hand, and tell you which live facts to verify. Elena consults experts through the app instead of spawning subagents, and she has no memory between conversations. Ada (`team-builder`) can describe changes to the team but can't make them; use Claude Code in the repository for that.
