'use strict';
// Tests the token rule engine and the rules shipped in .claude/config/token-policy.json.
process.env.TOKEN_SAVER_LOG = 'off'; // no state or log files are written by these tests
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const policy = require('../../.claude/tools/token-policy.js');
const guard = require('../../.claude/hooks/before-hook.js');
const after = require('../../.claude/hooks/after-hook.js');

function policyFile(rules) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tp-')), 'p.json');
  fs.writeFileSync(f, JSON.stringify({ chars_per_token: 4, rules }));
  return { TOKEN_POLICY_FILE: f };
}
const rule = (operator, value, extra = {}) => ({ name: 'r', when: 'before', tools: '.*', metric: 'payload_tokens', operator, value, action: 'decline', ...extra });
const fires = (operator, value, chars) => policy.evaluate('before', { tool: 'T', input: { x: 'a'.repeat(chars) } }, policyFile([rule(operator, value)])).length === 1;

test('operators compare the measured number with the value', () => {
  // payload = {"x":"aaaa...."} so tokens = round((chars + 8) / 4); with 92 chars that is 25 tokens
  assert.ok(fires('>', 24, 92) && !fires('>', 25, 92));
  assert.ok(fires('>=', 25, 92) && !fires('>=', 26, 92));
  assert.ok(fires('<', 26, 92) && !fires('<', 25, 92));
  assert.ok(fires('<=', 25, 92) && !fires('<=', 24, 92));
  assert.ok(fires('==', 25, 92) && !fires('==', 24, 92));
  assert.ok(fires('!=', 24, 92) && !fires('!=', 25, 92));
});

test('a rule switched off, or unless an input is present, does not fire', () => {
  assert.strictEqual(policy.evaluate('before', { tool: 'T', input: { x: 'a'.repeat(400) } }, policyFile([rule('>', 1, { action: 'off' })])).length, 0);
  const r = rule('>', 1, { unless_input_has: ['limit'] });
  assert.strictEqual(policy.evaluate('before', { tool: 'T', input: { x: 'a'.repeat(400), limit: 5 } }, policyFile([r])).length, 0);
  assert.strictEqual(policy.evaluate('before', { tool: 'T', input: { x: 'a'.repeat(400) } }, policyFile([r])).length, 1);
});

test('shipped rules: greater-than limits decline oversized Jira writes and comments', () => {
  const big = { tool_name: 'mcp__atlassian__editJiraIssue', tool_input: { d: 'a b '.repeat(3200) } };
  assert.match(guard.check(big), /atlassian_write_too_large|2000/);
  const comment = { tool_name: 'mcp__atlassian__addCommentToJiraIssue', tool_input: { b: 'w '.repeat(1300) } };
  assert.match(guard.check(comment), /limit 500/);
  assert.strictEqual(guard.check({ tool_name: 'mcp__atlassian__addCommentToJiraIssue', tool_input: { b: 'Done, see PR.' } }), null);
});

test('shipped rules: a read window smaller than the minimum is declined', () => {
  assert.match(guard.check({ tool_name: 'Read', tool_input: { file_path: __filename, limit: 5 } }), /too small/);
  assert.strictEqual(guard.check({ tool_name: 'Read', tool_input: { file_path: __filename, limit: 50 } }), null);
});

test('shipped rules: unbounded shell output is declined, a limited command is not', () => {
  assert.match(guard.check({ tool_name: 'Bash', tool_input: { command: 'git log --oneline' } }), /unbounded/);
  assert.match(guard.check({ tool_name: 'Bash', tool_input: { command: 'ls -R /' } }), /unbounded/);
  assert.strictEqual(guard.check({ tool_name: 'Bash', tool_input: { command: 'git log -n 5' } }), null);
});

test('shipped rules: attachments are declined and space listings only warn', () => {
  assert.match(guard.check({ tool_name: 'mcp__atlassian__getJiraAttachment', tool_input: {} }), /attachment/);
  const fired = guard.decide({ tool_name: 'mcp__atlassian__getPagesInConfluenceSpace', tool_input: { s: 1 }, session_id: 'x' });
  assert.ok(fired.some((f) => f.rule === 'confluence_space_listing' && f.action === 'warn'));
});

test('human approval: commits, pushes, Jira writes, pull requests and deletes ask first', () => {
  const asks = (tool, input) => guard.decide({ tool_name: tool, tool_input: input, session_id: 'x' }).filter((f) => f.action === 'ask').map((f) => f.rule);
  assert.deepStrictEqual(asks('Bash', { command: 'git commit -m x' }), ['approve_git_commit_push']);
  assert.deepStrictEqual(asks('Bash', { command: 'git push origin main' }), ['approve_git_commit_push']);
  assert.deepStrictEqual(asks('mcp__atlassian__editJiraIssue', { f: 'x' }), ['approve_atlassian_write']);
  assert.deepStrictEqual(asks('Bash', { command: 'gh pr create' }), ['approve_pull_request_cli']);
  assert.deepStrictEqual(asks('mcp__github__create_pull_request', { t: 1 }), ['approve_pull_request_tool']);
  assert.deepStrictEqual(asks('Bash', { command: 'rm -rf dist' }), ['approve_destructive_command']);
  assert.deepStrictEqual(asks('Bash', { command: 'git status' }), []);
  assert.deepStrictEqual(asks('mcp__atlassian__getJiraIssue', { k: 'S' }), []);
  // After the human approved and the operation ran, the after hook records it.
  const done = (tool, input) => policy.evaluate('after', { tool, input, response: 'operation completed successfully', state: { tokens: 0 } }).map((f) => f.rule);
  assert.deepStrictEqual(done('Bash', { command: 'git push origin main' }), ['done_git_commit_push']);
  assert.deepStrictEqual(done('mcp__atlassian__editJiraIssue', { f: 'x' }), ['done_atlassian_write']);
  assert.deepStrictEqual(done('Bash', { command: 'git status' }), []);
});

test('repeated calls and the session budget are measured from state', () => {
  const env = policyFile([{ name: 'dup', when: 'before', tools: '.*', metric: 'call_count', operator: '>', value: 2, action: 'decline' }, { name: 'budget', when: 'before', tools: '.*', exclude_tools: '^Write$', metric: 'session_tokens', operator: '>=', value: 100, action: 'decline' }]);
  assert.strictEqual(policy.evaluate('before', { tool: 'Grep', input: {}, callCount: 3, state: { tokens: 0 } }, env).length, 1);
  assert.strictEqual(policy.evaluate('before', { tool: 'Grep', input: {}, callCount: 2, state: { tokens: 0 } }, env).length, 0);
  assert.strictEqual(policy.evaluate('before', { tool: 'Read', input: {}, callCount: 1, state: { tokens: 100 } }, env).length, 1);
  assert.strictEqual(policy.evaluate('before', { tool: 'Write', input: {}, callCount: 1, state: { tokens: 100 } }, env).length, 0);
});

test('after rules: huge results are declined, empty results warn', () => {
  const huge = after.main(JSON.stringify({ session_id: 'x', tool_name: 'Bash', tool_response: 'x'.repeat(52000) }));
  assert.strictEqual(huge.decision, 'block');
  const empty = policy.evaluate('after', { tool: 'Bash', input: {}, response: '', state: { tokens: 0 } });
  assert.ok(empty.some((f) => f.rule === 'empty_result' && f.action === 'warn'));
  const big = after.main(JSON.stringify({ session_id: 'x', tool_name: 'mcp__atlassian__getJiraIssue', tool_response: { content: [{ type: 'text', text: JSON.stringify({ d: 'Some text, with punctuation. '.repeat(300) }) }] } }));
  assert.strictEqual(big.decision, 'block');
  assert.match(big.reason, /atlassian_result_too_large/);
});
