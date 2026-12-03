#!/usr/bin/env node
// HOOK: BEFORE (PreToolUse), the only before hook.
// WHEN: Runs before every tool call, so a bad call can be stopped before it costs tokens or leaks a secret.
// DOES: 1) blocks a `git commit` when the staged changes contain a secret (tools/secret-scan.sh);
//       2) checks the token rules in token-policy.json and declines, asks the human, or warns.
// ----
'use strict';
// Limits and patterns live in .claude/config/token-policy.json, never here.
// Switches: TOKEN_SAVER=off disables it; TOKEN_POLICY_FILE points at another policy file.
const crypto = require('crypto');
const path = require('path');
const { spawnSync } = require('child_process');
const policy = require('../tools/token-policy.js');

// Secret check: only for a Bash `git commit`. Returns the reason to block, or null.
function commitSecretBlock(input) {
  if (!input || input.tool_name !== 'Bash') return null;
  if (!/\bgit\s+commit\b/.test(String((input.tool_input || {}).command || ''))) return null;
  const r = spawnSync('bash', [path.join(__dirname, '..', 'tools', 'secret-scan.sh')], { encoding: 'utf8' });
  if (r.error || r.status === 0) return null;
  return (r.stdout + r.stderr).trim() || 'possible secret found in staged changes';
}

// Stateless evaluation: returns the first decline reason, or null. Easy to test.
function check(input, env = process.env) {
  if (env.TOKEN_SAVER === 'off' || !input) return null;
  const ctx = { tool: String(input.tool_name || ''), input: input.tool_input || {}, callCount: 0, state: { tokens: 0 } };
  const fired = policy.evaluate('before', ctx, env).filter((f) => f.action === 'decline');
  return fired.length ? fired[0].reason : null;
}

// Full evaluation, including the rules that need memory across calls (repeats, session total).
function decide(input, env = process.env) {
  if (env.TOKEN_SAVER === 'off' || !input) return [];
  const tool = String(input.tool_name || '');
  const state = policy.readState(input.session_id);
  const key = crypto.createHash('sha1').update(tool + JSON.stringify(input.tool_input || {})).digest('hex');
  state.calls[key] = (state.calls[key] || 0) + 1;
  policy.writeState(input.session_id, state);
  return policy.evaluate('before', { tool, input: input.tool_input || {}, callCount: state.calls[key], state }, env);
}

if (require.main === module) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c));
  process.stdin.on('end', () => {
    let input; try { input = JSON.parse(raw); } catch { process.exit(0); }
    const secret = commitSecretBlock(input);
    if (secret) { process.stderr.write(`Declined (secret check): ${secret}\n`); process.exit(2); }
    let block = null; let ask = null;
    for (const f of decide(input)) {
      policy.logEvent(input.session_id, f.rule, f.action, input.tool_name, f.reason);
      if (f.action === 'decline' && !block) block = f;
      else if (f.action === 'ask' && !ask) ask = f;
      else if (f.action === 'warn') process.stderr.write(`token-policy ${f.rule} (warn): ${f.reason}\n`);
    }
    if (block) { process.stderr.write(`Declined (token-policy ${block.rule}): ${block.reason}\n`); process.exit(2); }
    if (ask) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: `Human approval needed (${ask.rule}): ${ask.reason}` } }));
    process.exit(0);
  });
} else {
  module.exports = { check, decide, commitSecretBlock };
}
