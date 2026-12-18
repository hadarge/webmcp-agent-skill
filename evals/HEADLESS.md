# Headless test setups

These are the settings we used to run the compatibility tests on a test machine, with no person to answer the agent's
permission prompts. They turn approvals off or widen them. Use them only in a throwaway environment (a container, a
scratch user or a CI job), never as your everyday setup. Normal use needs none of them: the agent asks you before it
uses the browser tools.

Results for every agent are in [COMPATIBILITY.md](../COMPATIBILITY.md).

| Agent | Headless command on the test machine | Without it |
|---|---|---|
| Claude Code | `claude -p "<task>" --allowedTools "mcp__plugin_webmcp-chrome_chrome-devtools,Skill"` | browser calls wait for approval |
| GitHub Copilot CLI | `copilot -p "<task>" --allow-all-tools` | browser calls wait for approval |
| Gemini CLI | `gemini -p "<task>" --yolo`, in a trusted folder | the model gets neither the browser nor the skill |
| Cursor CLI | `cursor-agent -p "<task>" --force --approve-mcps` | every browser call is denied |
| OpenClaw (install) | `openclaw plugins install git:hadarge/webmcp-agent-skill --force --accept-capabilities` | since 2026.12.11 the install fails |

Codex CLI (`codex exec`) cancels MCP tool calls it cannot ask about ("interactive approval is unavailable in exec
mode"). `approval_policy="never"` does not help. On the test machine we added this to `~/.codex/config.toml`:

```
[plugins."webmcp-chrome@webmcp-agent-skill".mcp_servers.chrome-devtools]
default_tools_approval_mode = "approve"
```

It approves the browser tools in the interactive TUI too, so remove it after testing.
