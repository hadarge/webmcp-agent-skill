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
if (!process.exitCode) console.log('OK: skill and plugin files are valid');
