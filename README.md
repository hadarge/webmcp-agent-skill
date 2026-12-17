# webmcp-agent-skill: the agent side of WebMCP

[![validate](https://github.com/hadarge/webmcp-agent-skill/actions/workflows/validate.yml/badge.svg)](https://github.com/hadarge/webmcp-agent-skill/actions/workflows/validate.yml)
![Verified on Chrome 157](https://img.shields.io/badge/verified-Chrome%20157%20·%20Dec%202026-3fb950)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
[![GitHub stars](https://img.shields.io/github/stars/hadarge/webmcp-agent-skill?style=social)](https://github.com/hadarge/webmcp-agent-skill/stargazers)

**Your AI agent can't see WebMCP tools. This one file fixes it.**

An agent skill that teaches an AI agent to **use** the WebMCP tools a web page offers, instead of clicking
through the page. Most WebMCP skills (such as [webmcpify](https://github.com/TueJon/webmcpify)) help you *add* tools
to your own site; this one is the other side, for the agent that uses them. [Docs](https://hadarge.github.io/webmcp-agent-skill/guide.html) · [llms.txt](https://hadarge.github.io/webmcp-agent-skill/llms.txt)

![An agent without the skill gives up; with the skill it finds the page's tools and calls them](assets/demo.gif)

**Try it:** install the skill, then ask your agent
*"add 3 notes at https://hadarge.github.io/webmcp-agent-skill/"* ([live demo page](https://hadarge.github.io/webmcp-agent-skill/)).

If it worked for your agent, a ⭐ helps other people find it.

## Install

One line per agent. Every line below was run as written and then tested: the agent called the page's tools on
3 of 3 tasks (Dec 2026). Start a new session afterwards; skills load at startup.

### <img src="assets/agents/claude.svg" width="18" height="18" alt="" align="absmiddle"> Claude Code

Skill only, for when you already have a browser tool (Claude in Chrome, Chrome DevTools MCP):

```
claude plugin marketplace add hadarge/webmcp-agent-skill && claude plugin install webmcp@webmcp-agent-skill
```

No browser tool yet? The same skill plus a browser (see [Browser](#browser)):

```
claude plugin marketplace add hadarge/webmcp-agent-skill && claude plugin install webmcp-chrome@webmcp-agent-skill
```

In a session: `/plugin install webmcp --marketplace hadarge/webmcp-agent-skill`. Headless (`claude -p`): allow
the tools with `--allowedTools "mcp__plugin_webmcp-chrome_chrome-devtools,Skill"`.

### <img src="assets/agents/googlechrome.svg" width="18" height="18" alt="" align="absmiddle"> Claude in Chrome

The first Claude Code line above (skill only), then start with `claude --chrome`. WebMCP must be on in that
Chrome (see [Browser](#browser)).

### <img src="assets/agents/githubcopilot.svg" width="18" height="18" alt="" align="absmiddle"> GitHub Copilot CLI

Skill plus browser:

```
copilot plugin marketplace add hadarge/webmcp-agent-skill; copilot plugin install webmcp-chrome@webmcp-agent-skill
```

### <img src="assets/agents/googlegemini.svg" width="18" height="18" alt="" align="absmiddle"> Gemini CLI

Skill plus browser, as an extension:

```
gemini extensions install https://github.com/hadarge/webmcp-agent-skill --consent
```

Gemini loads MCP servers only in a trusted folder. In headless mode (`gemini -p`), add `--yolo`, or the model gets
neither the browser nor the skill.

### <img src="assets/agents/cursor.svg" width="18" height="18" alt="" align="absmiddle"> Cursor CLI

Skill (in `~/.agents/skills`) plus browser (in `~/.cursor/mcp.json`; an existing `chrome-devtools` entry is kept):

```
npx -y skills add hadarge/webmcp-agent-skill -g -a cursor -s webmcp -y && node -e 'const fs=require("fs"),f=require("os").homedir()+"/.cursor/mcp.json";let c={};try{c=JSON.parse(fs.readFileSync(f,"utf8"))}catch{}c.mcpServers??={};c.mcpServers["chrome-devtools"]??={command:"npx",args:["-y","chrome-devtools-mcp@latest","--categoryExperimentalWebmcp","--chromeArg=--enable-features=WebMCPTesting,WebMCP"]};fs.mkdirSync(require("path").dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(c,null,2)+"\n")'
```

Headless (`cursor-agent -p`): add `--force --approve-mcps`, or the browser calls are denied.

### More agents

OpenClaw, Codex CLI and OpenCode work with the skill too, but their install is not yet a tested single
line. The steps, results and open issues for every agent are in [COMPATIBILITY.md](COMPATIBILITY.md).

Any other agent that reads `SKILL.md` skills: copy `plugin/skills/webmcp/` into its skills folder (for example
`~/.agents/skills/webmcp/` or `.claude/skills/webmcp/`). Agents without skills support: paste `SKILL.md` into the
agent's instructions (`AGENTS.md`, rules file).

### Browser

The agent needs a browser tool that runs JavaScript in the page, and Chrome 149 or later with WebMCP on.

- The lines above that bring a browser (`webmcp-chrome`, Copilot, Gemini, Cursor) use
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

| | Agent | Install | Result |
|:-:|---|---|---|
| <img src="assets/agents/claude.svg" width="18" height="18" alt="" align="absmiddle"> | Claude&nbsp;Code | one line | ✓ 3/3 tool calls, 5 steps per task (`webmcp-chrome`, 2.1.346, Dec 2026) |
| <img src="assets/agents/googlechrome.svg" width="18" height="18" alt="" align="absmiddle"> | Claude&nbsp;in&nbsp;Chrome | one line | ✓ 4/4 tool calls on a real booking site, 0 clicks (v0.2.2); without the skill 0/2, it read the page instead. Earlier: 5/5 on a page with no agent hints |
| <img src="assets/agents/githubcopilot.svg" width="18" height="18" alt="" align="absmiddle"> | GitHub&nbsp;Copilot&nbsp;CLI | one line | ✓ 3/3 tool calls, 5 to 9 steps (1.0.126, Dec 2026). Earlier: 5/5 with the skill, 0/5 without |
| <img src="assets/agents/googlegemini.svg" width="18" height="18" alt="" align="absmiddle"> | Gemini&nbsp;CLI | one line | ✓ 3/3 tool calls through Chrome DevTools MCP's WebMCP tools, about 21 s (0.73.0, gemini-3.5-flash-lite, v0.2.1). Earlier: 5/5 with the skill, 0/5 without |
| 🦞 | OpenClaw | [see&nbsp;details](COMPATIBILITY.md#openclaw) | ✓ 5/5 (2026.12.10); the install needs a new flag since 2026.12.11 |
| | Codex&nbsp;CLI | [see&nbsp;details](COMPATIBILITY.md#codex-cli) | ✓ 3/3 with an `AGENTS.md` line and a tool-approval setting |
| <img src="assets/agents/cursor.svg" width="18" height="18" alt="" align="absmiddle"> | Cursor&nbsp;CLI | one line | ✓ 3/3 tool calls, 6 steps (2026.12.14, Dec 2026). Earlier: 5/5 with the skill, 0/5 without |
| <img src="assets/agents/opencode.svg" width="18" height="18" alt="" align="absmiddle"> | OpenCode | [see&nbsp;details](COMPATIBILITY.md#opencode) | ✓ 10/10 (skill folder copied by hand) |
| | Others | | untested: [tell us how it went](https://github.com/hadarge/webmcp-agent-skill/issues/new?template=agent-report.md) |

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
