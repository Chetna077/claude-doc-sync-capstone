'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { run } = require('../../src/run');
const { createTempDir, initGitRepoWithCommit, removeDir } = require('../helpers/tempRepo');

const PACKAGE_TOKENS = [
  'ProjectName',
  'Description',
  'MainEntryPoint',
  'Dependencies',
  'DevDependencies',
  'TestCommand',
  'Author',
  'License',
];
const TEMPLATE = [...PACKAGE_TOKENS, 'LastCommitDate', 'LastCommitAuthor']
  .map((name) => `{{${name}}}`)
  .join('\n') + '\n';

function gitLog(dir, format) {
  return execFileSync('git', ['log', '-1', `--format=${format}`], { cwd: dir, encoding: 'utf8' }).trim();
}

test('SCRUM-18 T2: git placeholders equal the real git log output exactly', () => {
  const dir = createTempDir();
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'p' }));
    fs.writeFileSync(path.join(dir, 't.md'), '{{LastCommitDate}}\n{{LastCommitAuthor}}\n');
    initGitRepoWithCommit(dir, { authorName: 'Grace Hopper' });
    const outPath = path.join(dir, 'out.md');

    run({ templatePath: path.join(dir, 't.md'), repoPath: dir, outPath });

    const expected = `${gitLog(dir, '%cI')}\n${gitLog(dir, '%an')}\n`;
    assert.equal(fs.readFileSync(outPath, 'utf8'), expected);
    assert.equal(gitLog(dir, '%an'), 'Grace Hopper');
  } finally {
    removeDir(dir);
  }
});

test('SCRUM-18 T3: missing package.json, real git repo: 8 package placeholders Not Found, git ones unaffected', () => {
  const dir = createTempDir();
  try {
    fs.writeFileSync(path.join(dir, 'template.md'), TEMPLATE);
    initGitRepoWithCommit(dir, { authorName: 'Still Here' });
    assert.equal(fs.existsSync(path.join(dir, 'package.json')), false);
    const outPath = path.join(dir, 'out.md');

    const result = run({ templatePath: path.join(dir, 'template.md'), repoPath: dir, outPath });

    assert.equal(result.total, 10);
    assert.equal(result.found, 2);
    const lines = fs.readFileSync(outPath, 'utf8').split('\n');
    assert.deepEqual(lines.slice(0, 8), Array(8).fill('Not Found'));
    assert.equal(lines[8], gitLog(dir, '%cI'));
    assert.equal(lines[9], 'Still Here');
  } finally {
    removeDir(dir);
  }
});

test('SCRUM-18 T3: unreadable package.json (a directory), real git repo: no crash, package placeholders Not Found', () => {
  const dir = createTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'package.json'));
    fs.writeFileSync(path.join(dir, 'template.md'), TEMPLATE);
    initGitRepoWithCommit(dir, { authorName: 'Still Here' });
    const outPath = path.join(dir, 'out.md');

    const result = run({ templatePath: path.join(dir, 'template.md'), repoPath: dir, outPath });

    assert.equal(result.found, 2);
    const lines = fs.readFileSync(outPath, 'utf8').split('\n');
    assert.deepEqual(lines.slice(0, 8), Array(8).fill('Not Found'));
    assert.equal(lines[9], 'Still Here');
  } finally {
    removeDir(dir);
  }
});
