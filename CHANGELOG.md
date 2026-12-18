# Changelog

## 0.2.3 (2026-12-18)

Docs only; the skill is unchanged.

- The headless commands that turn permission prompts off or widen them (Gemini `-p` in yolo mode, Cursor's force flag,
  Copilot's allow-all, the Codex approval setting, the OpenClaw install flags) moved from README.md and
  COMPATIBILITY.md to `evals/HEADLESS.md`, which says to use them only on test machines. Normal use needs none of them:
  the agent asks before it uses the browser tools.

## 0.2.2 (2026-12-17)

Load alongside Claude in Chrome's own browser skill.

- Skill description: use it whenever any browser tool opens a web page (Claude in Chrome, Chrome DevTools MCP,
  Playwright), also when another browser skill is loaded. New line in the skill: use it together with that skill.
- Why: on a real site (eleviq.solutions, 15 WebMCP tools), Claude in Chrome loads its built-in `claude-in-chrome`
  skill first, and with v0.2.1 ours then loaded in only 1 of 2 runs. The other run clicked to the booking page.
- Proof (Claude in Chrome, same task, "next free call slots, don't book"): v0.2.2 loaded in 4/4 runs, called the
  site's tools in 4/4, 0 clicks. Without the skill: 0/2 used the tools. Claude Code with Chrome DevTools MCP: 2/2
  through `execute_webmcp_tool`.
- Docs page (`docs/guide.html`), `llms.txt` and a sitemap on the GitHub Pages site. README title says "the agent
  side of WebMCP".

## 0.2.1 (2026-12-15)

Use Chrome DevTools MCP's own WebMCP tools.

- `webmcp-chrome` plugin, Gemini extension and the Cursor and OpenCode install lines start Chrome DevTools MCP with
  `--categoryExperimentalWebmcp`. It then lists the page's WebMCP tools after every navigation and adds
  `list_webmcp_tools` and `execute_webmcp_tool` (input as a JSON string). Needs Chrome 150+ with WebMCP on, which
  these configs already turn on.
- Skill: new first section. Use those tools when the browser offers them; if they show none, still run the in-page
  check once (it also finds older `navigator.modelContext` polyfills). After a rejected call, resend only that call,
  never ones that already worked, so nothing is added twice.
- Proof (local install of this version): Gemini CLI 3/3 through `execute_webmcp_tool`, 0 clicks, no duplicates;
  Cursor CLI 2/2 (the third run hit the account's usage limit). The in-page script path is unchanged.
- The validator requires the flag in both MCP configs.

## 0.2.0 (2026-12-15)

One line to install in each agent we tested, and a browser for agents that have none.

- New plugin `webmcp-chrome` in the same marketplace: the skill plus Chrome DevTools MCP, which opens its own Chrome
  with WebMCP turned on (`--enable-features=WebMCPTesting,WebMCP`). For CLI agents without a browser (Codex CLI,
  Copilot CLI). The `webmcp` plugin stays skill-only, so Claude Code and Claude in Chrome users get no extra MCP
  server.
- Gemini CLI extension: `gemini extensions install https://github.com/hadarge/webmcp-agent-skill` brings the skill
  and the same browser (root `gemini-extension.json`, and `skills/` links to `plugin/skills/`).
- README: one tested install line each for Claude Code, Claude in Chrome, Copilot CLI, Gemini CLI and Cursor CLI
  (each run as written, then 3/3 tool calls), with agent logos. New COMPATIBILITY.md: every agent tested (also
  OpenClaw, Codex CLI, OpenCode), install steps, results, open issues, and a change log of their changes and ours.
- Skill: if the user's own request already asked for exactly that action, that request is the yes. In Codex CLI,
  2 of 5 runs found the tool and then stopped to ask; with this sentence, 5/5.
- Skill: ready for Chrome's newer WebMCP API (pages register with `window.toolManager`). Discovery also reads
  `window.getTools()` when it exists, and calls use `tool.execute(input)` there; otherwise `document.modelContext`
  and `navigator.modelContext` as before. Results may be objects, JSON strings or plain text (the 0.1.6 fix stays).
- Skill: both code blocks are now `async () => { ... }` functions, which chrome-devtools-mcp and OpenClaw need. The
  check step says to run it before any snapshot, fill or click, and to fix and rerun a rejected call rather than skip
  it. The frontmatter description is unchanged from 0.1.6. Claude Code (Sonnet 5.5) in Canary, toolManager-only Notes
  page, 10 runs: 9/10 used the tool (0.1.6: 10/10). Tested in Chrome Canary 161.0.8218.0 with
  `--enable-blink-features=WebMCPv2` (tools registered with `window.toolManager` are listed and run through
  `document.modelContext` there; `window.getTools` does not exist yet) and on the v1 demo in Chrome 159.
- The validator checks the new manifests, that `plugin-chrome/` holds an exact copy of the skill (plugin loaders
  drop symlinks), that `webmcp` has no MCP server, and one version everywhere.

## 0.1.6 (2026-12-14)

- Fix: a tool that returns plain text (for example `Added 1 item to the cart.`) was reported as
  `error: Unexpected token ...` after it had run. The text is now returned as the result. Tested on Chrome 158 with
  native WebMCP. Thanks @apurvkhare ([#1](https://github.com/hadarge/webmcp-agent-skill/pull/1)), the first outside
  contribution.
- README: Contributors section and `CONTRIBUTORS.md`.

## 0.1.5 (2026-12-13)

- One-command OpenClaw install: `openclaw plugins install git:hadarge/webmcp-agent-skill`. The repository root is
  now also an OpenClaw plugin (`openclaw.plugin.json`, `package.json`, `openclaw/index.js`, no dependencies). It
  loads the same skill from `plugin/skills/` and adds the `AGENTS.md` line from 0.1.4 to the agent's context in
  memory, so no file needs editing. Verified on fresh OpenClaw 2026.12.10 installs: plugin enabled, skill ready,
  and the prompt's `AGENTS.md` section byte-for-byte identical to the manual setup that scored 5/5.
- The Claude Code plugin (`plugin/`) and the skill are unchanged. The validator also checks the OpenClaw files and
  that all versions match.

## 0.1.4 (2026-12-13)

- OpenClaw install instructions in the README (install the skill folder, plus one line in the workspace
  `AGENTS.md`). Tested in OpenClaw 2026.12.10 with Claude Sonnet 5.5 on a page with no agent hints: 5/5 tool calls
  with the line, 0/5 without it (OpenClaw only loads skills the model searches for). The skill itself is unchanged.

## 0.1.3 (2026-12-13)

- Works on sites that use the MCP-B polyfill (`@mcp-b/global`), every major from v1 to v7: the skill checks the
  tools on both `document` and `navigator`, uses `listTools()` where `getTools()` is missing, and falls back to the
  older call shapes only when an old polyfill rejects the call (exact messages), so a tool never runs twice.
  Tested on Chrome 159 with and without native WebMCP (16/16, plus a failing tool that runs exactly once), and on the
  demo page with native WebMCP.

## 0.1.2 (2026-12-12)

- Skill code uses bracket notation (`document['modelContext']`), same behavior. The Claude plugin directory's
  automatic check reads dotted names such as `t.name` as web addresses. Both snippets re-run on the demo page.

## 0.1.1 (2026-12-12)

- Root `plugin/plugin.json` (Agent Plugins 1.0.0 schema), so the plugin installs in GitHub Copilot CLI and other
  Agent Plugins clients, not only Claude Code.

## 0.1.0 (2026-12-12)

- First release. Verified on Chrome 157 (WebMCP origin trial and `#enable-webmcp-testing`) with Claude Code
  (Chrome DevTools MCP) and Claude in Chrome.
- Discovery via `document.modelContext.getTools()`, fallback `navigator.modelContext`.
- Calling via `executeTool(toolObject, inputObject)`, JSON result parsing.
- Declarative (form) tools, Chrome DevTools Protocol `WebMCP` domain.
- Safety: confirm side effects, never fake results.
- Claude Code plugin marketplace install; demo page on GitHub Pages; CI validation.
