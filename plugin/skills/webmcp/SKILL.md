---
name: webmcp
description: Use when a web page may offer WebMCP tools (agent tools registered by the page), or when asked to do something on a website in the browser. Before clicking or typing, check for page tools on the modelContext object of document and of navigator, and call them instead.
---

# Calling WebMCP page tools

Some web pages register tools for AI agents (the WebMCP standard). Calling a tool is faster and more reliable
than clicking: the page runs its own code and returns a result.

The code below uses bracket notation (`document['modelContext']`) on purpose. It is the same as dot access.

## Check first, before clicking

Run in the page (any browser tool that executes JavaScript in the page):

```js
const found = [];
for (const mc of new Set([document['modelContext'], navigator['modelContext']]['filter'](Boolean))) {
  const tools = mc['getTools'] ? await mc['getTools']() : mc['listTools'] ? await mc['listTools']() : [];
  for (const { name, description, inputSchema } of tools) found['push']({ name, description, inputSchema });
}
found['length'] ? found : 'no WebMCP'
```

- In current Chrome the object is `modelContext` on `document`. Sites using an older MCP-B polyfill
  (`@mcp-b/global` v1 to v3) put their tools on `navigator` instead, even when `document` has an empty one.
  Check both: never conclude "no WebMCP" from one of them alone.
- `inputSchema` is sometimes a JSON string: parse it before reading it.
- If tools exist, pick the one whose description matches the request and call it. Click only if no tool fits.

## Calling a tool

```js
const input = { /* input matching the tool's inputSchema */ };
const wrongShape = /Failed to parse input arguments|Tool not found: \[object Object\]/; // old polyfills only
let result = 'tool not found';
for (const mc of new Set([document['modelContext'], navigator['modelContext']]['filter'](Boolean))) {
  const tools = mc['getTools'] ? await mc['getTools']() : mc['listTools'] ? await mc['listTools']() : [];
  const tool = tools['find'](({ name }) => name === 'TOOL_NAME');
  if (!tool) continue;
  const shapes = [
    () => mc['executeTool'](tool, input),                    // current spec and native Chrome
    () => mc['executeTool'](tool, JSON['stringify'](input)), // MCP-B v5 without native WebMCP
    () => mc['executeTool'](tool['name'], input),            // MCP-B v1 and v2
  ];
  for (const shape of shapes) {
    try {
      const raw = await shape();
      let out = raw;
      if (typeof raw === 'string') try { out = JSON['parse'](raw); } catch {} // plain text is a valid result
      result = out?.['content']?.[0]?.['text'] ?? out;
      break;
    } catch (e) {
      result = 'error: ' + e['message'];
      if (!wrongShape['test'](e['message'])) break; // the tool itself failed: report it, never retry
    }
  }
  break;
}
result
```

- `executeTool` takes the **tool object** from `getTools()`, not the name, and the input as an **object**, not a
  JSON string, following the tool's `inputSchema` (field names exactly). The two fallbacks are only for older
  polyfills, which reject the call with exactly those messages before running the tool. Any other error means
  the tool ran and failed: report it and do not call again.
- The result is usually a string: JSON or plain text. If it parses as JSON with a `content` list, read the `text` of the
  first item. If it doesn't parse, the text itself is the result, not an error.
- There is no `callTool()` in the spec.
- Form tools (declarative) fill and submit the visible form; that is expected.

From outside the page (Chrome DevTools Protocol), use the `WebMCP` domain: the `enable` command, tools arrive in
`toolsAdded` events, call with the `invokeTool` command (`{ frameId, toolName, input }`), and the result comes in
a `toolResponded` event.

## Rules

- Tools that send data, buy, delete or change settings: tell the user what you are about to call, with the input,
  and get a yes first.
- Never fake a tool result by editing the page. If a tool cannot be reached, say so.
- Report what the tool returned, in plain words.
