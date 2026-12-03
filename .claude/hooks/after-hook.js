#!/usr/bin/env node
// HOOK: AFTER (PostToolUse), the only after hook.
// WHEN: Runs after every tool call, once the result is known.
// DOES: 1) validates the hook input, counts the session total, evaluates the "after" rules and logs each call;
//       2) after an Edit or Write, warns if the code is newer than the documents in output/.
//       It never edits or replaces a tool result: it only allows (exit 0), warns, or blocks.
// ----
'use strict';
// Limits live in .claude/config/token-policy.json ("when": "after"). Never fails: on any problem it prints nothing and exits 0.

const fs = require('fs');
const path = require('path');
const policy = require('../tools/token-policy.js');

// Input must have a tool name and a tool response; anything else is ignored, never edited.
function validate(input) {
  if (!input || typeof input !== 'object') return false;
  if (typeof input.tool_name !== 'string' || !input.tool_name) return false;
  if (input.tool_response === undefined || input.tool_response === null) return false;
  if (input.session_id !== undefined && typeof input.session_id !== 'string') return false;
  if (input.tool_input !== undefined && (typeof input.tool_input !== 'object' || input.tool_input === null)) return false;
  return true;
}

// Doc drift: after Edit or Write, warn if a source file is newer than every document in output/.
function newest(dir, ext) {
  let best = 0;
  try {
    for (const f of fs.readdirSync(dir, { recursive: true })) {
      if (!String(f).endsWith(ext)) continue;
      try { best = Math.max(best, fs.statSync(path.join(dir, String(f))).mtimeMs); } catch { /* skip */ }
    }
  } catch { /* folder missing */ }
  return best;
}
// The folders come from app-profile.yml (source_dirs, output_dir), not from this file.
function profileValue(key) {
  try {
    const text = fs.readFileSync(path.join(__dirname, '..', 'config', 'app-profile.yml'), 'utf8').replace(/\r/g, '');
    const m = text.match(new RegExp('^' + key + ':\\s*(.*)$', 'm'));
    return m ? m[1].replace(/\s+#.*$/, '').trim() : '';
  } catch { return ''; }
}
function driftWarning(tool) {
  if (!/^(Edit|Write)$/.test(tool)) return null;
  const out = profileValue('output_dir');
  const dirs = profileValue('source_dirs').replace(/[\[\]]/g, '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!out || !dirs.length) return null;
  const src = Math.max(0, ...dirs.map((d) => newest(d, '.js')));
  return src > newest(out, '.md') ? `doc-drift: source files are newer than ${out}/. Update the documents before opening the PR.` : null;
}

// One line per call: tool, result characters, estimated tokens.
function logUsage(tool, chars) {
  if (process.env.TOKEN_SAVER_LOG === 'off') return;
  try {
    const line = `${new Date().toISOString()} ${tool} chars ${chars} -> ${chars} (saved ~0 tokens, estimate)\n`;
    fs.mkdirSync(policy.logsDir(), { recursive: true });
    fs.appendFileSync(path.join(policy.logsDir(), 'token-usage.log'), line);
  } catch { /* logging must never break the agent */ }
}

function main(raw) {
  let input;
  try { input = JSON.parse(raw); } catch { return null; }
  if (!validate(input)) return null;
  const tool = input.tool_name;
  const text = typeof input.tool_response === 'string' ? input.tool_response : JSON.stringify(input.tool_response);
  logUsage(tool, text.length);
  const drift = driftWarning(tool);
  if (drift) process.stderr.write(`${drift}\n`);
  if (process.env.TOKEN_SAVER === 'off') return null;

  const state = policy.readState(input.session_id);
  state.tokens += policy.tokens(text.length);
  policy.writeState(input.session_id, state);
  const fired = policy.evaluate('after', { tool, input: input.tool_input || {}, response: text, state });
  let decline = null;
  for (const f of fired) {
    policy.logEvent(input.session_id, f.rule, f.action, tool, f.reason);
    if (f.action === 'decline' && !decline) decline = f;
    else if (f.action === 'warn') process.stderr.write(`token-policy ${f.rule} (warn): ${f.reason}\n`);
  }
  if (decline) return { decision: 'block', reason: `token-policy ${decline.rule}: ${decline.reason}` };
  return null;
}

if (require.main === module) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c));
  process.stdin.on('end', () => {
    const result = main(raw);
    if (result) process.stdout.write(JSON.stringify(result));
    process.exit(0);
  });
} else {
  module.exports = { main, validate, driftWarning };
}
