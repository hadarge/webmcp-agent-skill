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

**Claude Code** (one line, as a plugin):

```
/plugin install webmcp --marketplace hadarge/webmcp-agent-skill
```

On older Claude Code versions, two steps: `/plugin marketplace add hadarge/webmcp-agent-skill`, then
`/plugin install webmcp@webmcp-agent-skill`.

**Claude Code** (plain skill file, user level):

```bash
mkdir -p ~/.claude/skills/webmcp
curl -fsSL https://raw.githubusercontent.com/hadarge/webmcp-agent-skill/main/plugin/skills/webmcp/SKILL.md \
  -o ~/.claude/skills/webmcp/SKILL.md
```

**OpenClaw** (one command, as a plugin):

```
openclaw plugins install git:hadarge/webmcp-agent-skill
```

Answer `y` when OpenClaw asks to install a source from outside ClawHub (or add `--force`). The plugin brings the
skill and adds one line to the agent's `AGENTS.md` context (in memory; the file is not changed): load the `webmcp`
skill before working on a web page. OpenClaw loads a skill only when the model searches for one, and a model does
not search before a task that looks easy, like adding notes on a page. In our test the skill alone was used 0 of 5
times; with the line, 5 of 5. The one-command plugin install was then tested the same way: 5 of 5.

Without the plugin, install the skill folder and add the line yourself:

```bash
git clone --depth 1 https://github.com/hadarge/webmcp-agent-skill.git /tmp/webmcp-agent-skill
openclaw skills install /tmp/webmcp-agent-skill/plugin/skills/webmcp
printf '\n## Websites\nBefore doing anything on a web page in the browser, load the `webmcp` skill (skills_read) and follow it.\n' >> ~/.openclaw/workspace/AGENTS.md
openclaw gateway restart
```

**Other agents** that read `SKILL.md` skills: copy `plugin/skills/webmcp/` into the agent's skills folder
(per project, for example `.claude/skills/webmcp/` or `.agents/skills/webmcp/`). Agents without skills support:
paste the contents of `SKILL.md` into the agent's instructions (`AGENTS.md`, rules file).

Start a new session afterwards; skills load at startup.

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
| Claude in Chrome | built in | ✓ works (tested Dec 2026): without the skill it stopped at `navigator.modelContext`; with it, 5/5 calls on a page with no agent hints |
| OpenClaw | built in (managed Chromium) | ✓ works with the one-command plugin install (5/5) or the `AGENTS.md` line (tested Dec 2026, OpenClaw 2026.12.10, Claude Sonnet 5.5): 5/5 tool calls and 6 to 9 steps per task, against 0/5 and 11 to 38 steps without it |
| Others (Cursor, Codex, Gemini CLI, ...) | any tool that runs JavaScript in the page | untested: [tell us how it went](https://github.com/hadarge/webmcp-agent-skill/issues/new?template=agent-report.md) |

## Requirements

- A browser tool that can run JavaScript in the page, or the Chrome DevTools Protocol `WebMCP` domain.
- A browser with WebMCP: Chrome 149 or later, on a site with a WebMCP origin-trial token (like the demo page), or
  with `chrome://flags/#enable-webmcp-testing` turned on.

## What the skill covers

- Discovery: `getTools()` on `document.modelContext` and `navigator.modelContext` (both are checked).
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
