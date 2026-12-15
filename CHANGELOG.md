# Changelog

## Unreleased (branch webmcp-v2)

- Ready for Chrome's newer WebMCP API (pages register with `window.toolManager`). Discovery also reads
  `window.getTools()` when it exists, and calls use `tool.execute(input)` there; otherwise `document.modelContext`
  and `navigator.modelContext` as before. Results may be objects, JSON strings or plain text.
- Both code blocks are now `async () => { ... }` functions, which chrome-devtools-mcp and OpenClaw need.
- The check step now says to run it before any snapshot, fill or click, and to fix and rerun a rejected call
  rather than skip it. The frontmatter description is unchanged from 0.1.6.
- Claude Code (Sonnet 5.5) in Canary, toolManager-only Notes page, 10 runs: 9/10 used the tool (0.1.6: 10/10).
- Tested in Chrome Canary 161.0.8218.0 with `--enable-blink-features=WebMCPv2` (tools registered with
  `window.toolManager` are listed and run through `document.modelContext` there; `window.getTools` does not exist
  yet) and on the v1 demo in Chrome 159.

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
