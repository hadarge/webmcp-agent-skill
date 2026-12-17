---
name: webmcp
description: Use whenever you open or act on a web page in a browser (Claude in Chrome, Chrome DevTools MCP, Playwright or any other browser tool), also when another browser skill is loaded too. Right after the page loads, before reading, clicking or typing, check whether the page offers WebMCP tools (agent tools the page registers on the modelContext object of document or navigator) and call them instead.
---

# Calling WebMCP page tools

Some web pages register tools for AI agents (the WebMCP standard). Calling a tool is faster and more reliable
than clicking: the page runs its own code and returns a result.

Use this skill together with any other browser skill you have loaded (for example the one that comes with Claude in
Chrome): that skill tells you how to drive the browser, this one tells you to check the page's own tools first.

Both blocks below are async functions. Pass them as-is to a browser tool that runs a function in the page. If your
tool runs an expression instead, call it: `(async () => { ... })()`. The bracket notation
(`document['modelContext']`) is on purpose; it is the same as dot access.

## If your browser tools list WebMCP tools

Chrome DevTools MCP started with `--categoryExperimentalWebmcp` (the `webmcp-chrome` plugin and the Gemini extension
do this) has its own WebMCP tools. After a navigation its result ends with a `WebMCP tools` section; `list_webmcp_tools`
(`pageId`) lists them, and `execute_webmcp_tool` calls one: `pageId`, `toolName`, and `input` as a JSON **string**
matching the tool's `inputSchema`, for example `"{\"note\":\"buy milk\"}"`. Use these when you have them. If they
show no tools, run the check below once anyway: it also finds tools from older polyfills on `navigator.modelContext`.
If a call is rejected (for example an extra argument the tool does not accept), fix that call and send it again;
do not repeat calls that already succeeded, or the action happens twice.

## Check first, before clicking

Run this in the page as soon as it has loaded, before any snapshot, fill or click, even when the page looks like a
simple form (tools are invisible on the page). If your browser tool rejects the call itself (for example a missing
page id argument), fix the call and run the check again; do not skip it.

```js
async () => {
  const lists = [];
  if (typeof window['getTools'] === 'function') lists['push'](await window['getTools']()); // newer WebMCP API
  for (const mc of new Set([document['modelContext'], navigator['modelContext']]['filter'](Boolean)))
    lists['push'](mc['getTools'] ? await mc['getTools']() : mc['listTools'] ? await mc['listTools']() : []);
  const found = new Map();
  for (const { name, description, inputSchema } of lists['flat']())
    if (!found['has'](name)) found['set'](name, { name, description, inputSchema });
  return found['size'] ? [...found['values']()] : 'no WebMCP';
}
```

- Tools can be on `window.getTools()` (newer API, pages register with `window.toolManager`), on
  `document.modelContext` (current Chrome) or on `navigator.modelContext` (older MCP-B polyfills, even when
  `document` has an empty one). The block checks all of them: never conclude "no WebMCP" from one alone.
- `inputSchema` is sometimes a JSON string: parse it before reading it.
- If tools exist, pick the one whose description matches the request and call it. Click only if no tool fits.

## Calling a tool

```js
async () => {
  const name = 'TOOL_NAME';
  const input = { /* input matching the tool's inputSchema */ };
  const read = (raw) => {
    let out = raw;
    if (typeof raw === 'string') try { out = JSON['parse'](raw); } catch {} // plain text is a valid result
    return out?.['content']?.[0]?.['text'] ?? out;
  };
  if (typeof window['getTools'] === 'function') {
    const tool = (await window['getTools']())['find']((t) => t['name'] === name);
    if (tool?.['execute']) {
      try { return read(await tool['execute'](input)); } catch (e) { return 'error: ' + e['message']; }
    }
  }
  const wrongShape = /Failed to parse input arguments|Tool not found: \[object Object\]/; // old polyfills only
  for (const mc of new Set([document['modelContext'], navigator['modelContext']]['filter'](Boolean))) {
    const tools = mc['getTools'] ? await mc['getTools']() : mc['listTools'] ? await mc['listTools']() : [];
    const tool = tools['find']((t) => t['name'] === name);
    if (!tool) continue;
    const shapes = [
      () => mc['executeTool'](tool, input),                    // current Chrome and spec
      () => mc['executeTool'](tool, JSON['stringify'](input)), // MCP-B v5 without native WebMCP
      () => mc['executeTool'](tool['name'], input),            // MCP-B v1 and v2
    ];
    let result;
    for (const shape of shapes) {
      try { return read(await shape()); } catch (e) {
        result = 'error: ' + e['message'];
        if (!wrongShape['test'](e['message'])) break; // the tool itself failed: report it, never retry
      }
    }
    return result;
  }
  return 'tool not found';
}
```

- Pass the input as an **object** following the tool's `inputSchema` (field names exactly), never a JSON string.
  `executeTool` takes the **tool object**, not its name. The two fallbacks are only for older polyfills, which reject
  the call with exactly those messages before running the tool. Any other error means the tool ran and failed:
  report it and do not call again.
- The result can be an object, a JSON string or plain text. If it has a `content` list, the `text` of the first item
  is the answer. Plain text that is not JSON is the result, not an error.
- Chrome may report a failed tool only as `Tool execution failed.`, without the reason. Check your input against
  the `inputSchema` (required fields, types) and tell the user; do not loop.
- There is no `callTool()`. Form tools (declarative) fill and submit the visible form; that is expected.

From outside the page (Chrome DevTools Protocol), use the `WebMCP` domain: the `enable` command, tools arrive in
`toolsAdded` events, call with the `invokeTool` command (`{ frameId, toolName, input }`), and the result comes in
a `toolResponded` event.

## Rules

- Tools that send data, buy, delete or change settings: tell the user what you are about to call, with the input,
  and get a yes first. If the user's own request already asked for exactly that action, that request is the yes.
- Never fake a tool result by editing the page. If a tool cannot be reached, say so.
- Report what the tool returned, in plain words.
