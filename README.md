# webmcp-agent-skill

An agent skill that teaches an AI agent to **use** the WebMCP tools a web page offers, instead of clicking
through the page.

Most WebMCP skills help you *add* tools to your own site. This one is the other side: it lets the agent that
visits a site find and call the tools that site registered.

## Why it is needed

[WebMCP](https://developer.chrome.com/docs/ai/webmcp) lets a page register tools (`registerTool`) that AI agents
can call. Agents without guidance tend to fail on it:

- they look for `navigator.modelContext`, which is undefined in current Chrome (the object is
  `document.modelContext`), and conclude the page has no tools;
- they guess methods that do not exist (`listTools`, `callTool`);
- they pass the tool name or a JSON string to `executeTool`, which wants the tool object and an input object.

With this skill, an agent checks for page tools before clicking, calls them correctly, parses the result, asks
before tools with side effects, and never fakes a result.

Tested (December 2026, Chrome 157 with WebMCP enabled): Claude Code and Claude in Chrome failed to call a test
page's tools without the skill and called them 5/5 with it, on a page with no agent hints.

## Install

Claude Code (user level, all projects):

```bash
mkdir -p ~/.claude/skills/webmcp
curl -fsSL https://raw.githubusercontent.com/hadarge/webmcp-agent-skill/main/skills/webmcp/SKILL.md \
  -o ~/.claude/skills/webmcp/SKILL.md
```

Or per project: put `skills/webmcp/SKILL.md` at `.claude/skills/webmcp/SKILL.md` in the repo. Other agents that
support the `SKILL.md` format: copy the folder into their skills directory.

Start a new session afterwards; skills load at startup.

## Requirements

- A browser tool that can run JavaScript in the page (for example Claude in Chrome or the Chrome DevTools MCP),
  or the Chrome DevTools Protocol `WebMCP` domain.
- A browser with WebMCP: Chrome with the site's origin-trial token, or `chrome://flags/#enable-webmcp-testing`.

## What the skill covers

- Discovery: `document.modelContext.getTools()` (falls back to `navigator.modelContext`).
- Calling: `executeTool(toolObject, inputObject)` and parsing the JSON result (`content[0].text`).
- Declarative (form) tools: the visible form fills and submits.
- From outside the page: CDP `WebMCP.enable`, `toolsAdded`, `invokeTool`, `toolResponded`.
- Safety: confirm before tools that send data, buy, delete or change settings; never fake a tool result.

WebMCP is an early, changing proposal (Chrome origin trial). Issues and pull requests welcome when the API moves.

## License

MIT
