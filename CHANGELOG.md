# Changelog

## 0.1.0 (2026-12-12)

- First release. Verified on Chrome 157 (WebMCP origin trial and `#enable-webmcp-testing`) with Claude Code
  (Chrome DevTools MCP) and Claude in Chrome.
- Discovery via `document.modelContext.getTools()`, fallback `navigator.modelContext`.
- Calling via `executeTool(toolObject, inputObject)`, JSON result parsing.
- Declarative (form) tools, Chrome DevTools Protocol `WebMCP` domain.
- Safety: confirm side effects, never fake results.
- Claude Code plugin marketplace install; demo page on GitHub Pages; CI validation.
