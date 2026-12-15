# webmcp-agent-skill

[![validate](https://github.com/hadarge/webmcp-agent-skill/actions/workflows/validate.yml/badge.svg)](https://github.com/hadarge/webmcp-agent-skill/actions/workflows/validate.yml)
![Verified on Chrome 157](https://img.shields.io/badge/verified-Chrome%20157%20·%20Dec%202026-3fb950)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
[![GitHub stars](https://img.shields.io/github/stars/hadarge/webmcp-agent-skill?style=social)](https://github.com/hadarge/webmcp-agent-skill/stargazers)

**Your AI agent can't see WebMCP tools. This one file fixes it.**

An agent skill that teaches an AI agent to **use** the WebMCP tools a web page offers, instead of clicking
through the page. Most WebMCP skills help you *add* tools to your own site; this one is the other side.

![An agent without the skill gives up; with the skill it finds the page's tools and calls them](assets/demo.gif)

**Try it:** install the skill, then ask your agent
*"add 3 notes at https://hadarge.github.io/webmcp-agent-skill/"* ([live demo page](https://hadarge.github.io/webmcp-agent-skill/)).

If it worked for your agent, a ⭐ helps other people find it.

## Install

One line per agent. Start a new session afterwards; skills load at startup.

**Claude Code** (skill only; use your browser tool, for example Claude in Chrome or Chrome DevTools MCP):

```
claude plugin marketplace add hadarge/webmcp-agent-skill && claude plugin install webmcp@webmcp-agent-skill
```

In a session: `/plugin install webmcp --marketplace hadarge/webmcp-agent-skill`. No browser tool yet? Install
`webmcp-chrome@webmcp-agent-skill` instead: the same skill plus a browser (see [Browser](#browser)).

**Claude in Chrome** (Claude Code driving your own Chrome): the Claude Code line above, then start with
`claude --chrome`. WebMCP must be on in that Chrome (see [Browser](#browser)).

**OpenClaw** (skill plus one `AGENTS.md` line, added in memory; it uses its own browser):

```
openclaw plugins install git:hadarge/webmcp-agent-skill --force
```

**GitHub Copilot CLI** (skill plus browser):

```
copilot plugin marketplace add hadarge/webmcp-agent-skill; copilot plugin install webmcp-chrome@webmcp-agent-skill
```

**Gemini CLI** (skill plus browser, as an extension):

```
gemini extensions install https://github.com/hadarge/webmcp-agent-skill --consent
```

Gemini loads MCP servers only in a trusted folder. In headless mode (`gemini -p`), add `--yolo`, or the model gets
neither the browser nor the skill.

**Codex CLI** (skill plus browser, plus one line in `~/.codex/AGENTS.md`):

```
codex plugin marketplace add hadarge/webmcp-agent-skill && codex plugin add webmcp-chrome@webmcp-agent-skill && A="${CODEX_HOME:-$HOME/.codex}/AGENTS.md" && { grep -qs 'use the `webmcp` skill' "$A" || printf '\n## Websites\nBefore doing anything on a web page in the browser, use the `webmcp` skill (read its SKILL.md) and follow it.\n' >> "$A"; }
```

Codex shows the model only skill names, not descriptions, so the skill alone was never used (0 of 10). With the
`AGENTS.md` line: 5 of 5. The line is added once.

**Cursor CLI** (skill in `~/.agents/skills`, browser in `~/.cursor/mcp.json`; an existing `chrome-devtools` entry
is kept):

```
npx -y skills add hadarge/webmcp-agent-skill -g -a cursor -s webmcp -y && node -e 'const fs=require("fs"),f=require("os").homedir()+"/.cursor/mcp.json";let c={};try{c=JSON.parse(fs.readFileSync(f,"utf8"))}catch{}c.mcpServers??={};c.mcpServers["chrome-devtools"]??={command:"npx",args:["-y","chrome-devtools-mcp@latest","--chromeArg=--enable-features=WebMCPTesting,WebMCP"]};fs.mkdirSync(require("path").dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(c,null,2)+"\n")'
```

**OpenCode** (skill in `~/.agents/skills`, browser in the global config):

```
npx -y skills add hadarge/webmcp-agent-skill -g -a opencode -s webmcp -y && opencode mcp add --global chrome-devtools -- npx -y chrome-devtools-mcp@latest --chromeArg=--enable-features=WebMCPTesting,WebMCP
```

**Other agents** that read `SKILL.md` skills: copy `plugin/skills/webmcp/` into the agent's skills folder (for
example `~/.agents/skills/webmcp/` or `.claude/skills/webmcp/`). Agents without skills support: paste `SKILL.md`
into the agent's instructions (`AGENTS.md`, rules file).

### Browser

The agent needs a browser tool that runs JavaScript in the page, and Chrome 149 or later with WebMCP on.

- The lines above that bring a browser (Copilot, Gemini, Codex, Cursor, OpenCode, and `webmcp-chrome`) use
  [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp). It opens its own Chrome window
  (your installed Chrome, with a separate profile) with `--enable-features=WebMCPTesting,WebMCP`, so WebMCP works
  on any page. It needs Node.js (`npx`).
- Your own Chrome (Claude in Chrome, or a DevTools MCP with `--browserUrl`): turn on
  `chrome://flags/#enable-webmcp-testing` and restart Chrome. Sites with a WebMCP origin-trial token (like the demo
  page) work without it.

## Why it is needed

[WebMCP](https://developer.chrome.com/docs/ai/webmcp) lets a page register tools (`registerTool`) that AI agents
can call. Agents without guidance fail on it in three ways:

1. They look for `navigator.modelContext`, which is undefined in current Chrome (the object is
   `document.modelContext`), and conclude the page has no tools.
2. They guess methods that do not exist (`listTools`, `callTool`).
3. They pass the tool name or a JSON string to `executeTool`, which wants the tool object and an input object.

With the skill, the agent checks for page tools before clicking, calls them correctly, parses the result, asks
before tools with side effects, and never fakes a result.

## Compatibility

| Agent | Browser tool | Result |
|---|---|---|
| Claude Code | Chrome DevTools MCP | ✓ works (tested Dec 2026) |
| Claude in Chrome | your Chrome | ✓ works (tested Dec 2026): without the skill it stopped at `navigator.modelContext`; with it, 5/5 calls on a page with no agent hints |
| OpenClaw | built in (managed Chromium) | ✓ works with the one-command plugin install (tested Dec 2026, OpenClaw 2026.12.10, Claude Sonnet 5.5): 5/5 tool calls and 6 to 9 steps per task, against 0/5 and 11 to 38 steps without it |
| GitHub Copilot CLI | Chrome DevTools MCP | ✓ skill loads by itself: 5/5 tool calls, 6 to 8 steps, against 0/5 and 9 to 12 without it (CLI 1.0.126, Dec 2026). One-line install: proof pending |
| Gemini CLI | Chrome DevTools MCP | ✓ skill loads by itself: 5/5 tool calls, 6 to 7 steps, against 0/5 and 14 to 16 without it (0.73.0, gemini-3.5-flash-lite, Dec 2026). One-line install: proof pending |
| Codex CLI | Chrome DevTools MCP | ✓ with the `AGENTS.md` line: 5/5 tool calls, 5 to 7 steps; the skill alone 0/10 (0.177.4, Dec 2026). One-line install: proof pending |
| Cursor CLI | Chrome DevTools MCP | ✓ skill loads by itself: 5/5 tool calls, 6 to 8 steps, against 0/5 and 10 to 16 without it (2026.12.14, Dec 2026). One-line install: proof pending |
| OpenCode | Chrome DevTools MCP | ✓ skill loads by itself: 10/10 tool calls, against 2/9 without it (v2.5.1, free models, Dec 2026). One-line install: proof pending |
| Others | any tool that runs JavaScript in the page | untested: [tell us how it went](https://github.com/hadarge/webmcp-agent-skill/issues/new?template=agent-report.md) |

## What the skill covers

- Discovery: `getTools()` on `document.modelContext` and `navigator.modelContext` (both are checked), and
  `window.getTools()` from the newer API (`window.toolManager`).
- MCP-B polyfill (`@mcp-b/global`) sites: tested on every major, v1 to v7, with and without native WebMCP.
- Calling: `executeTool(toolObject, inputObject)` and reading the result (JSON `content[0].text`, or plain text).
- Declarative (form) tools: the visible form fills and submits.
- From outside the page: CDP `WebMCP.enable`, `toolsAdded`, `invokeTool`, `toolResponded`.
- Safety: confirm before tools that send data, buy, delete or change settings; never fake a tool result.

## Status

WebMCP is an early proposal (Chrome origin trial until March 2027) and the API still changes. The skill states the
browser version it was verified on; see [CHANGELOG.md](CHANGELOG.md). API moved? Open an
[issue](https://github.com/hadarge/webmcp-agent-skill/issues/new?template=api-changed.md) or a pull request
([CONTRIBUTING.md](CONTRIBUTING.md)).

## Contributors

<a href="https://github.com/hadarge"><img src="https://github.com/hadarge.png?size=100" width="50" height="50" alt="hadarge" title="Hadar Geva"></a>
<a href="https://github.com/apurvkhare"><img src="https://github.com/apurvkhare.png?size=100" width="50" height="50" alt="apurvkhare" title="Apurv Khare"></a>

Thank you! Using the skill? A ⭐ is the easiest way to help. See [CONTRIBUTORS.md](CONTRIBUTORS.md) for who did what, and [CONTRIBUTING.md](CONTRIBUTING.md) to join.

## License

MIT
