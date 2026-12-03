'use strict';
// HELPER (not a hook)
// WHEN: Loaded by before-hook.js and after-hook.js.
// DOES: Loads token-policy.json, evaluates one rule at a time, keeps the session state and writes the event log.
// ----
// A rule in .claude/config/token-policy.json compares a measured number with a value:
//   { name, when: before|after, tools: regex, exclude_tools: regex,
//     metric: payload_tokens | file_tokens | result_tokens | call_count | session_tokens | field,
//     field: name of a numeric tool input (for metric "field"),
//     operator: > >= < <= == !=, value: number,
//     target: path | command | tool | result, match: regex or [regex] (a text test, used with or without a metric),
//     unless_input_has: [input names that switch the rule off], action: decline | warn | off, message, hint }
// A rule fires when every condition it has is true. Nothing about limits or patterns is hard-coded here.
const fs = require('fs');
const path = require('path');
const stateDir = path.join(require('os').tmpdir(), 'claude-doc-sync-hooks'); // per-session counters, kept outside the project

const OPS = { '>': (a, b) => a > b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '<=': (a, b) => a <= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b };

function load(env = process.env) {
  const file = env.TOKEN_POLICY_FILE || path.join(__dirname, '..', 'config', 'token-policy.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return { chars_per_token: 4, rules: [] }; }
}
// Where the two logs are written: "logs_dir" in token-policy.json (relative to the project root).
const logsDir = (env = process.env) => path.resolve(__dirname, '..', '..', load(env).logs_dir || '.claude/logs');
const perToken = (env) => Number(load(env).chars_per_token) || 4;
const tokens = (chars, env = process.env) => Math.round(chars / perToken(env));
const rules = (when, env) => (load(env).rules || []).filter((r) => r.when === when && r.enabled !== false && r.action !== 'off');
const rx = (s, f = 'i') => new RegExp(s, f);

function targetText(r, ctx) {
  const i = ctx.input || {};
  if (r.target === 'path') return String(i.file_path || i.path || i.filePath || '').replace(/\\/g, '/');
  if (r.target === 'command') return String(i.command || i.cmd || '');
  if (r.target === 'tool') return ctx.tool;
  if (r.target === 'result') return ctx.response || '';
  return '';
}
function measure(r, ctx, env) {
  const i = ctx.input || {};
  switch (r.metric) {
    case 'payload_tokens': return tokens(JSON.stringify(i).length, env);
    case 'file_tokens': { const p = targetText({ target: 'path' }, ctx); try { return tokens(fs.statSync(p).size, env); } catch { return null; } }
    case 'result_tokens': return tokens((ctx.response || '').length, env);
    case 'call_count': return ctx.callCount;
    case 'session_tokens': return ctx.state ? ctx.state.tokens : 0;
    case 'field': { const v = Number(i[r.field]); return Number.isFinite(v) && i[r.field] !== undefined ? v : null; }
    default: return null;
  }
}
// Returns the rules that fire, each with a ready-to-show reason.
function evaluate(when, ctx, env = process.env) {
  const fired = [];
  for (const r of rules(when, env)) {
    if (r.tools && !rx(r.tools).test(ctx.tool)) continue;
    if (r.exclude_tools && rx(r.exclude_tools).test(ctx.tool)) continue;
    if ((r.unless_input_has || []).some((k) => (ctx.input || {})[k] !== undefined)) continue;
    let actual = null;
    if (r.metric) {
      actual = measure(r, ctx, env);
      if (actual === null || !(OPS[r.operator] || OPS['>'])(actual, Number(r.value))) continue;
    } else if (!r.match) continue;
    const target = targetText(r, ctx);
    if (r.match) {
      const list = Array.isArray(r.match) ? r.match : [r.match];
      if (!list.some((m) => rx(m, 'i').test(target))) continue;
    }
    const msg = String(r.message || r.name).replace('{target}', target).replace('{actual}', actual).replace('{limit}', r.value).replace('{value}', r.value).replace('{tool}', ctx.tool);
    fired.push({ rule: r.name, action: r.action, reason: `${msg} ${r.hint || ''}`.trim() });
  }
  return fired;
}

const stateFile = (sid) => path.join(stateDir, `${String(sid || 'default').replace(/[^\w-]/g, '')}.json`);
function readState(sid) { try { return JSON.parse(fs.readFileSync(stateFile(sid), 'utf8')); } catch { return { tokens: 0, calls: {} }; } }
function writeState(sid, state) {
  if (process.env.TOKEN_SAVER_LOG === 'off') return;
  try { fs.mkdirSync(stateDir, { recursive: true }); fs.writeFileSync(stateFile(sid), JSON.stringify(state)); } catch { /* never break the agent */ }
}
function logEvent(sid, name, action, tool, detail) {
  if (process.env.TOKEN_SAVER_LOG === 'off') return;
  try { fs.mkdirSync(logsDir(), { recursive: true }); fs.appendFileSync(path.join(logsDir(), 'token-events.log'), `${new Date().toISOString()} ${name} ${action} ${tool} ${String(detail).slice(0, 120).replace(/\s+/g, ' ')}\n`); } catch { /* never break the agent */ }
}
module.exports = { logsDir, load, tokens, evaluate, readState, writeState, logEvent, perToken };
