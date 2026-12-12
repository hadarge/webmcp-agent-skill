---
name: webmcp
description: Use when a web page may offer WebMCP tools (agent tools registered by the page), or when asked to do something on a website in the browser. Before clicking or typing, check for page tools on the modelContext object of document (not navigator) and call them instead.
---

# Calling WebMCP page tools

Some web pages register tools for AI agents (the WebMCP standard). Calling a tool is faster and more reliable
than clicking: the page runs its own code and returns a result.

The code below uses bracket notation (`document['modelContext']`) on purpose. It is the same as dot access.

## Check first, before clicking

Run in the page (any browser tool that executes JavaScript in the page):

```js
const mc = document['modelContext'] || navigator['modelContext'];
const tools = mc ? await mc['getTools']() : null;
tools ? tools['map'](({ name, description, inputSchema }) => ({ name, description, inputSchema })) : 'no WebMCP'
```

- In current Chrome the object is `modelContext` on `document`. The same name on `navigator` is older and is
  usually undefined: do not conclude "no WebMCP" from it alone.
- If tools exist, pick the one whose description matches the request and call it. Click only if no tool fits.

## Calling a tool

```js
const mc = document['modelContext'] || navigator['modelContext'];
const tool = (await mc['getTools']())['find'](({ name }) => name === 'TOOL_NAME');
const raw = await mc['executeTool'](tool, { /* input matching the tool's inputSchema */ });
const out = typeof raw === 'string' ? JSON['parse'](raw) : raw;   // usually { content: [{ type: 'text', text }] }
out?.['content']?.[0]?.['text'] ?? out
```

- `executeTool` takes the **tool object** from `getTools()`, not the name.
- The input must be an **object**, not a JSON string, and follow the tool's `inputSchema` (field names exactly).
- The result is usually a JSON string: parse it and read the `text` of the first `content` item.
- There is no `listTools()` or `callTool()`.
- Form tools (declarative) fill and submit the visible form; that is expected.

From outside the page (Chrome DevTools Protocol), use the `WebMCP` domain: the `enable` command, tools arrive in
`toolsAdded` events, call with the `invokeTool` command (`{ frameId, toolName, input }`), and the result comes in
a `toolResponded` event.

## Rules

- Tools that send data, buy, delete or change settings: tell the user what you are about to call, with the input,
  and get a yes first.
- Never fake a tool result by editing the page. If a tool cannot be reached, say so.
- Report what the tool returned, in plain words.
