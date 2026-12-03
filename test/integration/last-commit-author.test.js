'use strict';

// SCRUM-22: {{last_commit_author}} (with {{LastCommitAuthor}} kept as an alias).

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { run } = require('../../src/run');
const { createTempDir, initGitRepoWithCommit, removeDir } = require('../helpers/tempRepo');

const BIN_PATH = path.join(__dirname, '..', '..', 'bin', 'claude-doc-sync.js');

function fill(dir, templateText) {
  const templatePath = path.join(dir, 't.md');
  const outPath = path.join(dir, 'out.md');
  fs.writeFileSync(templatePath, templateText);
  run({ templatePath, repoPath: dir, outPath });
  return fs.readFileSync(outPath, 'utf8');
}

test('SCRUM-22: real repo, one commit: shows the commit author', () => {
  const dir = createTempDir();
  try {
    initGitRepoWithCommit(dir, { authorName: 'Ada Lovelace' });
    assert.equal(fill(dir, '{{last_commit_author}}\n'), 'Ada Lovelace\n');
  } finally {
    removeDir(dir);
  }
});

test('SCRUM-22: folder that is not a git repo: Not Found', () => {
  const dir = createTempDir();
  try {
    assert.equal(fill(dir, '{{last_commit_author}}\n'), 'Not Found\n');
  } finally {
    removeDir(dir);
  }
});

test('SCRUM-22: git repo with no commits: Not Found', () => {
  const dir = createTempDir();
  try {
    execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
    assert.equal(fill(dir, '{{last_commit_author}}\n'), 'Not Found\n');
  } finally {
    removeDir(dir);
  }
});

test('SCRUM-22: git not on PATH: Not Found', () => {
  const dir = createTempDir();
  try {
    initGitRepoWithCommit(dir, { authorName: 'Ada Lovelace' });
    const templatePath = path.join(dir, 't.md');
    const outPath = path.join(dir, 'out.md');
    fs.writeFileSync(templatePath, '{{last_commit_author}}\n');

    const env = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (key.toLowerCase() !== 'path') env[key] = value;
    }
    env.PATH = '';

    const result = spawnSync(
      process.execPath,
      [BIN_PATH, '--template', templatePath, '--repo', dir, '--out', outPath],
      { encoding: 'utf8', env, cwd: os.tmpdir() }
    );

    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(outPath, 'utf8'), 'Not Found\n');
  } finally {
    removeDir(dir);
  }
});

test('SCRUM-22: wrong case {{LAST_COMMIT_AUTHOR}}: Not Found', () => {
  const dir = createTempDir();
  try {
    initGitRepoWithCommit(dir, { authorName: 'Ada Lovelace' });
    assert.equal(fill(dir, '{{LAST_COMMIT_AUTHOR}}\n'), 'Not Found\n');
  } finally {
    removeDir(dir);
  }
});
