// OpenClaw plugin entry: `openclaw plugins install git:hadarge/webmcp-agent-skill`.
// It ships the webmcp skill (plugin/skills/webmcp, declared in openclaw.plugin.json) and adds one line to the
// agent's AGENTS.md context. OpenClaw loads a skill only when the model searches for one, and a model does not
// search before a task that looks easy, like adding notes on a page. The line is added in memory at agent
// startup; the AGENTS.md file on disk is not changed.
import { readFileSync } from 'node:fs';

const LINE = 'Before doing anything on a web page in the browser, load the `webmcp` skill (skills_read) and follow it.';

function addLine(event) {
  const files = event?.context?.bootstrapFiles;
  if (!Array.isArray(files)) return;
  const agents = files.find((f) => f?.name === 'AGENTS.md' && !f.missing);
  if (!agents) return;
  let text = agents.content;
  if (typeof text !== 'string') {
    try { text = readFileSync(agents.path, 'utf8'); } catch { return; }
  }
  if (!text.includes(LINE)) agents.content = `${text.trimEnd()}\n\n## Websites\n${LINE}\n`;
}

export default {
  id: 'webmcp',
  name: 'WebMCP',
  description: 'Use the WebMCP tools a web page offers instead of clicking.',
  register(api) {
    api.registerHook('agent:bootstrap', addLine, {
      name: 'webmcp-websites',
      description: 'Point the agent at the webmcp skill before browser work.',
    });
  },
};
