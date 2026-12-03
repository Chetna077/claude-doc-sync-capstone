'use strict';
// Tests of the BEFORE hook script (.claude/hooks/before-hook.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { check } = require('../../.claude/hooks/before-hook.js');

const read = (file_path, extra = {}) => ({ tool_name: 'Read', tool_input: { file_path, ...extra } });

test('blocks vendored folders, lockfiles and binaries', () => {
  assert.match(check(read('C:\\proj\\node_modules\\x\\index.js')), /vendored/);
  assert.match(check(read('/a/package-lock.json')), /lockfile/);
  assert.match(check(read('/a/spec.docx')), /binary/);
  assert.match(check(read('/a/screenshot.png')), /image/);
});

test('blocks large reads without a limit, allows them with one', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rg-')), 'big.txt');
  fs.writeFileSync(f, 'x'.repeat(200000));
  assert.match(check(read(f)), /Re-run Read with offset and limit/);
  assert.strictEqual(check(read(f, { limit: 50 })), null);
  assert.strictEqual(check(read(f), { TOKEN_SAVER: 'off' }), null);
});

test('ignores other tools and small files', () => {
  assert.strictEqual(check({ tool_name: 'Bash', tool_input: { command: 'ls' } }), null);
  assert.strictEqual(check(read(__filename)), null);
});

test('blocks oversized Atlassian writes, allows small ones', () => {
  const big = { tool_name: 'mcp__atlassian__editJiraIssue', tool_input: { fields: { description: 'x'.repeat(9000) } } };
  assert.match(check(big), /Send only the changed field/);
  assert.strictEqual(check({ ...big, tool_input: { fields: { description: 'short' } } }), null);
  assert.strictEqual(check(big, { TOKEN_SAVER: 'off' }), null);
});

test('does not touch reads or other servers', () => {
  const big = { tool_input: { text: 'x'.repeat(9000) } };
  assert.strictEqual(check({ ...big, tool_name: 'mcp__atlassian__getJiraIssue' }), null);
  assert.strictEqual(check({ ...big, tool_name: 'mcp__github__create_issue' }), null);
  assert.strictEqual(check(null), null);
});
