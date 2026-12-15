// Validates the skill and plugin files. Run: node scripts/validate.mjs (also runs in CI).
import fs from 'node:fs';
const fail = (m) => { console.error('FAIL: ' + m); process.exitCode = 1; };
const json = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { fail(`${f} is not valid JSON: ${e.message}`); return {}; } };
const skill = fs.readFileSync('plugin/skills/webmcp/SKILL.md', 'utf8');
const fm = skill.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) fail('SKILL.md has no frontmatter');
else {
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
  if (name !== 'webmcp') fail(`frontmatter name is "${name}", expected "webmcp"`);
  if (!desc || desc.length < 40) fail('frontmatter description missing or too short');
  if (desc && desc.length > 1024) fail('frontmatter description over 1024 characters');
}
for (const must of ["document['modelContext']", 'getTools', 'executeTool']) if (!skill.includes(must)) fail(`SKILL.md does not mention ${must}`);

// Marketplace: plugin "webmcp" (skill only, ./plugin) and "webmcp-chrome" (skill + browser, ./plugin-chrome).
const mk = json('.claude-plugin/marketplace.json');
const pj = json('plugin/.claude-plugin/plugin.json');
const agentPj = json('plugin/plugin.json');
const chromePj = json('plugin-chrome/.claude-plugin/plugin.json');
const entry = (name) => (mk.plugins || []).find((p) => p.name === name);
if (entry('webmcp')?.source !== './plugin' || pj.name !== 'webmcp') fail('marketplace entry "webmcp" must point to ./plugin, whose plugin.json is named webmcp');
if (entry('webmcp-chrome')?.source !== './plugin-chrome' || chromePj.name !== 'webmcp-chrome') fail('marketplace entry "webmcp-chrome" must point to ./plugin-chrome, whose plugin.json is named webmcp-chrome');
// The skill-only plugin must not bring an MCP server.
if (fs.existsSync('plugin/.mcp.json') || fs.existsSync('plugin/mcp.json') || pj.mcpServers) fail('plugin/ (webmcp) must stay skill-only: no MCP server');
// Copilot reads MCP servers only from mcp.json when a plugin has an Agent Plugins plugin.json, so plugin-chrome has none.
if (fs.existsSync('plugin-chrome/plugin.json')) fail('plugin-chrome/plugin.json would make Copilot CLI ignore plugin-chrome/.mcp.json');

// Plugin loaders copy only the plugin folder and drop symlinks, so plugin-chrome holds a copy of the skill.
const chromeSkill = 'plugin-chrome/skills/webmcp/SKILL.md';
if (!fs.existsSync(chromeSkill) || fs.lstatSync(chromeSkill).isSymbolicLink()) fail(`${chromeSkill} must be a real file`);
else if (fs.readFileSync(chromeSkill, 'utf8') !== skill) fail(`${chromeSkill} differs from plugin/skills/webmcp/SKILL.md (copy it again)`);
const extra = fs.existsSync('plugin-chrome/skills/webmcp') ? fs.readdirSync('plugin-chrome/skills/webmcp').filter((f) => f !== 'SKILL.md') : [];
if (extra.length) fail(`plugin-chrome/skills/webmcp has extra files: ${extra.join(', ')}`);

// The browser bridge: the same server in plugin-chrome (Claude Code, Codex, Copilot) and the Gemini extension.
const chromeMcp = json('plugin-chrome/.mcp.json').mcpServers?.['chrome-devtools'];
const gem = json('gemini-extension.json');
const gemMcp = gem.mcpServers?.['chrome-devtools'];
for (const [f, s] of [['plugin-chrome/.mcp.json', chromeMcp], ['gemini-extension.json', gemMcp]]) {
  if (s?.command !== 'npx' || !s.args?.includes('chrome-devtools-mcp@latest')) fail(`${f}: chrome-devtools server must run npx chrome-devtools-mcp@latest`);
  if (!s?.args?.some((a) => /^--chromeArg=--enable-features=.*\bWebMCP\b/.test(a))) fail(`${f}: chrome-devtools server must start Chrome with WebMCP enabled`);
  if (!s?.args?.includes('--categoryExperimentalWebmcp')) fail(`${f}: chrome-devtools server must turn on its WebMCP tools (--categoryExperimentalWebmcp)`);
}
if (JSON.stringify(chromeMcp?.args) !== JSON.stringify(gemMcp?.args)) fail('chrome-devtools args differ between plugin-chrome/.mcp.json and gemini-extension.json');

// Gemini CLI extension (repo root): Gemini loads extension skills only from <root>/skills, a symlink to plugin/skills.
if (gem.name !== 'webmcp') fail('gemini-extension.json name must be webmcp');
if (!fs.existsSync('skills/webmcp/SKILL.md') || fs.readFileSync('skills/webmcp/SKILL.md', 'utf8') !== skill) fail('skills/ must lead to plugin/skills (symlink)');

// OpenClaw plugin (repo root): manifest, entry and skill path.
const ocm = json('openclaw.plugin.json');
const pkg = json('package.json');
if (ocm.id !== pj.name) fail('openclaw.plugin.json id and plugin.json name differ');
for (const dir of ocm.skills || []) if (!fs.existsSync(`${dir}/webmcp/SKILL.md`)) fail(`openclaw.plugin.json skills path ${dir} has no webmcp/SKILL.md`);
for (const e of pkg.openclaw?.extensions || []) if (!fs.existsSync(e)) fail(`package.json openclaw entry ${e} is missing`);

// One version everywhere.
const versions = {
  'plugin/.claude-plugin/plugin.json': pj.version,
  'plugin/plugin.json': agentPj.version,
  'plugin-chrome/.claude-plugin/plugin.json': chromePj.version,
  'gemini-extension.json': gem.version,
  'package.json': pkg.version,
};
if (new Set(Object.values(versions)).size !== 1) fail('versions differ: ' + JSON.stringify(versions));
if (!process.exitCode) console.log('OK: skill and plugin files are valid');
