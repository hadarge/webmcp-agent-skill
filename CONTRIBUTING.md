# Contributing

The WebMCP API is an early proposal and still changes. The most useful contributions:

1. **API changes.** If a Chrome version renames or changes something, open an "WebMCP API changed" issue, or send a
   pull request that updates `plugin/skills/webmcp/SKILL.md`, the "Verified on" line in the README and `CHANGELOG.md`.
2. **Agent results.** Tried the skill with another agent? Open an "Agent result" issue so the compatibility table
   stays honest.
3. **Install paths** for more agents (README).

Before a pull request: `node scripts/validate.mjs` (CI runs it too) and, if you have Claude Code,
`claude plugin validate .`. Test against the demo page: https://hadarge.github.io/webmcp-agent-skill/

Keep the skill short: agents load it into context. Facts must be verified in a real browser, with the version.
