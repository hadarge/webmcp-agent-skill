// Validates the skill and plugin files. Run: node scripts/validate.mjs (also runs in CI).
import fs from 'node:fs';
const fail = (m) => { console.error('FAIL: ' + m); process.exitCode = 1; };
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
for (const f of ['.claude-plugin/marketplace.json', 'plugin/.claude-plugin/plugin.json']) {
  try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { fail(`${f} is not valid JSON: ${e.message}`); }
}
const mk = JSON.parse(fs.readFileSync('.claude-plugin/marketplace.json', 'utf8'));
const pj = JSON.parse(fs.readFileSync('plugin/.claude-plugin/plugin.json', 'utf8'));
if (mk.plugins?.[0]?.name !== pj.name) fail('marketplace entry name and plugin.json name differ');
// OpenClaw plugin (repo root): manifest, entry and skill path, and one version everywhere.
const ocm = JSON.parse(fs.readFileSync('openclaw.plugin.json', 'utf8'));
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
if (ocm.id !== pj.name) fail('openclaw.plugin.json id and plugin.json name differ');
for (const dir of ocm.skills || []) if (!fs.existsSync(`${dir}/webmcp/SKILL.md`)) fail(`openclaw.plugin.json skills path ${dir} has no webmcp/SKILL.md`);
for (const entry of pkg.openclaw?.extensions || []) if (!fs.existsSync(entry)) fail(`package.json openclaw entry ${entry} is missing`);
const agentPj = JSON.parse(fs.readFileSync('plugin/plugin.json', 'utf8'));
const versions = { 'plugin/.claude-plugin/plugin.json': pj.version, 'plugin/plugin.json': agentPj.version, 'package.json': pkg.version };
if (new Set(Object.values(versions)).size !== 1) fail('versions differ: ' + JSON.stringify(versions));
if (!process.exitCode) console.log('OK: skill and plugin files are valid');
