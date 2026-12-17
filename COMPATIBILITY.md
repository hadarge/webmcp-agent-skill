# Compatibility

Status of the skill in every agent we have tested: how to install it, what was measured, and what is still open.
The [README](README.md#install) lists only the agents whose install is a single tested line. This file covers all of
them, and its [change log](#change-log) records every change, whether theirs (a new agent version) or ours (a new
skill version).

## How we test

- **Page:** a Notes app with WebMCP tools (`add_note` and others). Its text has no hints for agents. Every add is
  logged as either `via=tool` or `via=click`, so we count which path the agent took.
- **Task:** "Add 3 notes in the notes app at `<url>`: buy milk, call mom, ship v0.2."
- **Pass:** all 3 notes added through the page's tool, with no clicks.
- **One-line proof:** a fresh, empty agent home, the install line exactly as written, then 3 runs.
- **Browser:** Chrome 159 with WebMCP on, through [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)
  unless the agent has its own.

## Summary

| | Agent | Own WebMCP support | Skill loads by itself | One tested line | Result (latest) |
|:-:|---|---|---|---|---|
| <img src="assets/agents/claude.svg" width="16" height="16" alt="" align="absmiddle"> | Claude&nbsp;Code | no | yes | ✓ | 3/3 (v0.2) |
| <img src="assets/agents/googlechrome.svg" width="16" height="16" alt="" align="absmiddle"> | Claude&nbsp;in&nbsp;Chrome | no | yes (v0.2.2; loads next to its own browser skill) | ✓ (same line as Claude Code) | 4/4 (v0.2.2, real site) |
| <img src="assets/agents/githubcopilot.svg" width="16" height="16" alt="" align="absmiddle"> | GitHub&nbsp;Copilot&nbsp;CLI | no | yes | ✓ | 3/3 (v0.2) |
| <img src="assets/agents/googlegemini.svg" width="16" height="16" alt="" align="absmiddle"> | Gemini&nbsp;CLI | no | yes | ✓ | 3/3 (v0.2.1) |
| 🦞 | OpenClaw | no | with an `AGENTS.md` line (the plugin adds it) | install ✓, runs pending | 5/5 (v0.1.6) |
| | Codex&nbsp;CLI | CLI: no. ChatGPT desktop app browser: yes (docs, untested) | no | ✗ needs a setting for headless runs | 3/3 (v0.2, with the setting) |
| <img src="assets/agents/cursor.svg" width="16" height="16" alt="" align="absmiddle"> | Cursor&nbsp;CLI | no | yes | ✓ | 2/2 (v0.2.1; 3/3 on v0.2) |
| <img src="assets/agents/opencode.svg" width="16" height="16" alt="" align="absmiddle"> | OpenCode | no (its browser is hidden from CLI runs) | yes | runs pending (free-model limit) | 10/10 (v0.1.6, copied folder) |

"Own WebMCP support" means the agent finds and calls page tools without this skill. We check this first for every
agent.

---

## <img src="assets/agents/claude.svg" width="20" height="20" alt="" align="absmiddle"> Claude Code

- **Install, skill only (tested):**
  ```
  claude plugin marketplace add hadarge/webmcp-agent-skill && claude plugin install webmcp@webmcp-agent-skill
  ```
  Adds no MCP server (checked).
- **Install, skill plus browser (tested):**
  ```
  claude plugin marketplace add hadarge/webmcp-agent-skill && claude plugin install webmcp-chrome@webmcp-agent-skill
  ```
- **Headless:** `claude -p "<task>" --allowedTools "mcp__plugin_webmcp-chrome_chrome-devtools,Skill"`.
- **Results (v0.2, 2.1.346, Opus 5.5):** 3/3 tool calls, 0 clicks, 5 steps per task, about 24 s and $0.12 to
  $0.20 per task.

## <img src="assets/agents/googlechrome.svg" width="20" height="20" alt="" align="absmiddle"> Claude in Chrome

- **Install:** the skill-only Claude Code line, then `claude --chrome`. Turn on `chrome://flags/#enable-webmcp-testing`
  in your Chrome (not needed on sites with a WebMCP origin-trial token).
- **Results (v0.1, Dec 2026):** without the skill it stopped at `navigator.modelContext`. With it, 5/5 tool calls on a
  page with no agent hints.
- **Results (v0.2.2, Dec 17, real site eleviq.solutions with 15 WebMCP tools, task "next free call slots, don't
  book"):** without the skill 0/2 used the site's tools (both clicked to the booking page and read it). v0.2.1: our
  skill loaded in 1 of 2 runs, because Claude in Chrome loads its own `claude-in-chrome` skill first. v0.2.2 (description
  names Claude in Chrome and says to load it next to other browser skills): loaded 4/4, tools called 4/4, 0 clicks,
  48 to 63 s, about $0.45 per task.

## <img src="assets/agents/githubcopilot.svg" width="20" height="20" alt="" align="absmiddle"> GitHub Copilot CLI

- **Install (tested):**
  ```
  copilot plugin marketplace add hadarge/webmcp-agent-skill; copilot plugin install webmcp-chrome@webmcp-agent-skill
  ```
  The line uses `;` because adding a marketplace that is already there exits with an error.
- **Headless:** `copilot -p "<task>" --allow-all-tools`.
- **Results (v0.2, 1.0.126):** 3/3 tool calls, 0 clicks, 5 to 9 steps. The skill loaded first in every run.
- **Earlier (v0.1.6):** 5/5 with the skill (6 to 8 steps), 0/5 without (9 to 12 steps, all clicks).
- **Notes:**
  - `copilot plugin install hadarge/webmcp-agent-skill` (without the marketplace) fails: there is no root
    `plugin.json`.
  - Not tested: Copilot's built-in `browser-use` plugin and VS Code agent mode.

## <img src="assets/agents/googlegemini.svg" width="20" height="20" alt="" align="absmiddle"> Gemini CLI

- **Install (tested):**
  ```
  gemini extensions install https://github.com/hadarge/webmcp-agent-skill --consent
  ```
  Brings the skill and the browser. Skill only, as an alternative:
  `gemini skills install https://github.com/hadarge/webmcp-agent-skill.git --path plugin/skills/webmcp`.
- **Headless:** `gemini -p "<task>" --yolo`, in a trusted folder. Without `--yolo`, the model gets neither the browser
  nor the skill.
- **Results (v0.2.1, 0.73.0, gemini-3.5-flash-lite):** 3/3 tool calls through Chrome DevTools MCP's own
  `execute_webmcp_tool`, 0 clicks, no duplicates, about 21 s per task.
- **v0.2:** 3/3 tool calls, 0 clicks, 5 to 7 steps (through `evaluate_script`).
- **Gemini CLI quirk (seen on v0.2.1):** it sometimes adds its own `wait_for_previous` argument to parallel calls, which
  Chrome DevTools MCP rejects. In one early run the agent then redid all three adds, one twice. v0.2.1 says to resend
  only the rejected calls; the 3 runs after that had no duplicates.
- **Earlier (v0.1.6):** 5/5 with the skill (6 to 7 steps), 0/5 without (14 to 16 steps).
- **Notes:**
  - The free tier allows about 20 requests a day on the default model, which is about 2 tasks.
  - Not tested: the remote (https) install's folder-trust step. The local install trusted the folder it ran from.

## 🦞 OpenClaw

- **Install (works on 2026.12.11):**
  ```
  openclaw plugins install git:hadarge/webmcp-agent-skill --force --accept-capabilities
  ```
  - Since OpenClaw 2026.12.11, the install fails without `--accept-capabilities`.
  - The plugin adds the skill and one `AGENTS.md` line. The line is added in memory; the file on disk is not changed.
- **Results (v0.1.6, 2026.12.10, Claude Sonnet 5.5):** 5/5 tool calls, 6 to 9 steps per task; without the skill,
  0/5 and 11 to 38 steps. The skill alone, without the line, was not used.
- **v0.2 check:** installs, the skill is listed once, and the line is added once.
- **Open:**
  - Model runs with v0.2 need a login in the test container: a temporary `claude setup-token` token or an API key.
  - Move OpenClaw to the README once those runs pass.

## Codex CLI

- **Own support:** the CLI has none. The ChatGPT desktop app's built-in browser supports WebMCP according to its
  docs. That was not tested: the app is not installed on the test machine.
- **Install (installs fine, but is not enough on its own):**
  ```
  codex plugin marketplace add hadarge/webmcp-agent-skill && codex plugin add webmcp-chrome@webmcp-agent-skill && A="${CODEX_HOME:-$HOME/.codex}/AGENTS.md" && { grep -qs 'use the `webmcp` skill' "$A" || printf '\n## Websites\nBefore doing anything on a web page in the browser, use the `webmcp` skill (read its SKILL.md) and follow it.\n' >> "$A"; }
  ```
- **Why the `AGENTS.md` line:** Codex shows the model only skill names, not descriptions, so the skill alone was never
  used (0/10). With the line: 5/5.
- **Headless (`codex exec`):** Codex cancels MCP tool calls it cannot ask about ("interactive approval is unavailable
  in exec mode"). `approval_policy="never"` does not help. What works is adding this to `~/.codex/config.toml`:
  ```
  [plugins."webmcp-chrome@webmcp-agent-skill".mcp_servers.chrome-devtools]
  default_tools_approval_mode = "approve"
  ```
- **Results (v0.2, 0.177.4, gpt-6-luna):**
  - With the setting: 3/3 tool calls, 0 clicks, 5 to 7 steps.
  - Without it: 0/1, every browser call cancelled.
  - The skill is listed as `webmcp-chrome:webmcp`; the line's "the `webmcp` skill" still finds it (5/5 reads).
- **Open:**
  - Test the interactive TUI, where the user can approve each call.
  - Decide whether the line should also add the approval setting. It would approve browser tools in the TUI too.
  - A plugin `SessionStart` hook could add the `AGENTS.md` line, but Codex requires every hook to be trusted by hand.

## <img src="assets/agents/cursor.svg" width="20" height="20" alt="" align="absmiddle"> Cursor CLI

- **Install (tested):**
  - The skill, with the open `skills` installer, into `~/.agents/skills`.
  - The browser, in `~/.cursor/mcp.json`. The CLI has no plugin install command, so this step writes the file.
  ```
  npx -y skills add hadarge/webmcp-agent-skill -g -a cursor -s webmcp -y && node -e 'const fs=require("fs"),f=require("os").homedir()+"/.cursor/mcp.json";let c={};try{c=JSON.parse(fs.readFileSync(f,"utf8"))}catch{}c.mcpServers??={};c.mcpServers["chrome-devtools"]??={command:"npx",args:["-y","chrome-devtools-mcp@latest","--categoryExperimentalWebmcp","--chromeArg=--enable-features=WebMCPTesting,WebMCP"]};fs.mkdirSync(require("path").dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(c,null,2)+"\n")'
  ```
- **Headless:** `cursor-agent -p "<task>" --force --approve-mcps`. Without `--force`, every browser call is denied.
- **Results (v0.2.1, model Auto):** 2/2 tool calls through `execute_webmcp_tool`, 0 clicks, 18 to 21 s. The third run
  was stopped by the account's usage limit before it started.
- **v0.2 (2026.12.14):** 3/3 tool calls, 0 clicks, 6 steps, 20 to 32 s. The skill was read first in every run.
- **Upgrading:** the line keeps an existing `chrome-devtools` entry in `~/.cursor/mcp.json`. Add
  `--categoryExperimentalWebmcp` to its `args` by hand to get the native WebMCP tools.
- **Earlier (v0.1.6, skill copied into `.cursor/skills`):** 5/5 tool calls, 6 to 8 steps; without the skill, 0/5 and
  10 to 16 steps.
- **Notes:**
  - Cursor also reads `~/.claude/skills` and `~/.agents/skills`.
  - The `skills` installer is a third-party npm package and sends telemetry (`DO_NOT_TRACK=1` turns it off).
  - Not tested: the Cursor IDE's built-in browser, which has no documented JavaScript tool.

## <img src="assets/agents/opencode.svg" width="20" height="20" alt="" align="absmiddle"> OpenCode

- **Own support:** none. Its built-in browser is hidden from agents unless a desktop browser pane is attached, so
  `opencode run` has no browser.
- **Install (installs fine; runs pending):**
  ```
  npx -y skills add hadarge/webmcp-agent-skill -g -a opencode -s webmcp -y && opencode mcp add --global chrome-devtools -- npx -y chrome-devtools-mcp@latest --categoryExperimentalWebmcp --chromeArg=--enable-features=WebMCPTesting,WebMCP
  ```
- **Results (v0.1.6, v2.5.1, free models, skill copied into `.opencode/skills`):** 10/10 tool calls, 6 to 11 steps;
  without the skill, 0/9 clean (7 clicked; 2 found the tools by trial and error).
- **v0.2 runs:** blocked by OpenCode's free hosted model limit ("Free usage limit reached", about 70 min wait). Retry scheduled.
- **Notes:** OpenCode also reads `~/.claude/skills`, so a Claude Code skill install already covers it.

---

## Change log

Newest first. "Ours" means a change in this skill; "theirs" means a change in an agent or in Chrome.

| Date | Whose | Change | Effect |
|---|---|---|---|
| 2026-12-17 | ours | v0.2.2: skill description names Claude in Chrome and other browser tools, and says to load it next to another browser skill | Claude in Chrome: skill loaded 4/4 (was 1/2), site tools 4/4 |
| 2026-12-15 | ours | v0.2.1: Chrome DevTools MCP starts with `--categoryExperimentalWebmcp`, and the skill uses its `list_webmcp_tools` / `execute_webmcp_tool` when present | Gemini 3/3 and Cursor 2/2 through the native tools |
| 2026-12-15 | theirs | Chrome DevTools MCP 1.16.0 has WebMCP tools behind `--categoryExperimentalWebmcp`; with it, every navigation result lists the page's tools | Agents see page tools without running a script |
| 2026-12-15 | theirs | Cursor CLI `-p` denies browser calls without `--force` | Headless Cursor needs `--force --approve-mcps` |
| 2026-12-15 | ours | v0.2: `window.toolManager` / `window.getTools()` support, the user's own request counts as confirmation, new `webmcp-chrome` plugin (skill plus browser), Gemini extension | One-line install proven for Claude Code, Copilot, Gemini and Cursor |
| 2026-12-15 | theirs | OpenClaw 2026.12.11 requires `--accept-capabilities` for plugin installs | The old install line fails |
| 2026-12-15 | theirs | Codex 0.177.4 `codex exec` cancels MCP tool calls without an approval setting | Headless Codex needs `default_tools_approval_mode = "approve"` |
| 2026-12-14 | theirs | WebMCP spec #416 moves tool registration to `window.toolManager` (behind the `WebMCPv2` flag in Canary) | Covered by v0.2 |
| 2026-12-14 | ours | v0.1.6: plain-text tool results are returned as results, not errors (#1) | |
| 2026-12-03 | theirs | `@mcp-b/global` 7.0.0 drops `navigator.modelContext` | The skill checks `document.modelContext` first |

Logos: [Simple Icons](https://simpleicons.org) (CC0). Names and logos belong to their owners.
