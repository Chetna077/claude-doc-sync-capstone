'use strict';
// Tests of the AFTER hook script (.claude/hooks/after-hook.js).
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const SCRIPT = path.join(__dirname, '..', '..', '.claude', 'hooks', 'after-hook.js');
const jira = { key: 'SCRUM-1', self: 'https://x/rest/api/3/issue/1', fields: { summary: 'Doc sync', reporter: { displayName: 'Chetna', avatarUrls: { '48x48': 'https://x/a.png' } } } };
const run = (input) => spawnSync('node', [SCRIPT], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, TOKEN_SAVER_LOG: 'off' } });

test('after hook never edits a tool result: Atlassian output is left exactly as it is', () => {
  const r = run({ session_id: 's-edit', tool_name: 'mcp__atlassian__getJiraIssue', tool_response: [{ type: 'text', text: JSON.stringify(jira) }] });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('schema validation: input that does not match is ignored and never fails', () => {
  assert.strictEqual(run({ tool_name: 'Bash' }).stdout, '');
  assert.strictEqual(run({ tool_response: 'x' }).stdout, '');
  assert.strictEqual(run({ tool_name: 7, tool_response: 'x' }).stdout, '');
  assert.strictEqual(spawnSync('node', [SCRIPT], { input: 'not json', encoding: 'utf8' }).status, 0);
});

test('an oversized Atlassian result is blocked, not rewritten', () => {
  const big = JSON.stringify({ d: 'Some text, with punctuation. '.repeat(400) });
  const r = run({ session_id: 's-big', tool_name: 'mcp__atlassian__getJiraIssue', tool_response: [{ type: 'text', text: big }] });
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout);
  assert.strictEqual(out.decision, 'block');
  assert.ok(!out.hookSpecificOutput);
});
