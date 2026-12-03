#!/usr/bin/env node
// HELPER (not a hook)
// WHEN: Run by the step9-output-report agent at the end of a run.
// DOES: Builds the token table (token-utilisation.md) from token-usage.log. Set FROM_DATE=YYYY-MM-DD to keep one run only.
// ----
'use strict';
// Summarises .claude/logs/token-usage.log into a markdown token-utilisation report.
// Usage: node .claude/tools/token-table.js [log] [out]
// Tokens are estimates (characters / 4), the same estimate the hooks use.
const fs = require('node:fs');
const logsDir = require('./token-policy.js').logsDir();
const log = process.argv[2] || require('node:path').join(logsDir, 'token-usage.log');
const out = process.argv[3] || require('node:path').join(logsDir, 'token-utilisation.md');
const re = /^(\S+)\s+(\S+)\s+chars\s+(\d+)\s+->\s+(\d+)\s+\(saved ~(\d+) tokens/;
const rows = fs.readFileSync(log, 'utf8').split(/\r?\n/).map((l) => re.exec(l)).filter(Boolean)
  .map((m) => ({ ts: m[1], tool: m[2].replace(/^mcp__atlassian__/, ''), before: +m[3], after: +m[4], saved: +m[5] }))
  .filter((r) => !process.env.FROM_DATE || r.ts >= process.env.FROM_DATE); // optional: FROM_DATE=2026-11-16 keeps one run
const by = {};
for (const r of rows) {
  const t = (by[r.tool] ||= { calls: 0, before: 0, after: 0, saved: 0 });
  t.calls++; t.before += r.before; t.after += r.after; t.saved += r.saved;
}
const tok = (c) => Math.round(c / 4);
const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
let md = '# Token utilisation (all tool calls)\n\n';
md += `Source: \`${log}\`, ${rows.length} calls, ${rows[0] ? rows[0].ts.slice(0, 10) : 'n/a'} to ${rows.length ? rows[rows.length - 1].ts.slice(0, 10) : 'n/a'}.\n`;
md += 'Tokens are estimates (characters / 4). The log covers tool results, not the whole model conversation.\n\n';
md += '| Tool | Calls | Tokens |\n|---|---|---|\n';
for (const [k, v] of Object.entries(by)) md += `| ${k} | ${v.calls} | ${tok(v.after)} |\n`;
md += `| **Total** | **${rows.length}** | **${tok(sum('after'))}** |\n\n`;
const evLog = process.argv[4] || require('node:path').join(logsDir, 'token-events.log');
let events = [];
try { events = fs.readFileSync(evLog, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split(' ')); } catch { /* no events yet */ }
md += '\n## Token-policy events\n\n';
if (!events.length) md += 'None recorded in `' + evLog + '`.\n';
else {
  const c = {};
  for (const e of events) { const k = `${e[1]} (${e[2]})`; c[k] = (c[k] || 0) + 1; }
  md += '| Scenario (action) | Count |\n|---|---|\n' + Object.entries(c).map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n';
}
if (out !== '-') fs.writeFileSync(out, md); // '-' prints only
console.log(md);
