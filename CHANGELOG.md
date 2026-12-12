# Changelog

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
