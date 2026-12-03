Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Haiku 5.5 (claude-haiku-5-5)

<!-- test-count: 147 -->

# Verification report: SCRUM-22

**In one line:** PASS. `npm test` runs 147 tests on the committed code: 146 pass, 0 fail, 1 skipped (a symlink test that cannot run here, EPERM). The CLI shows the real author on this repo and `Not Found` outside a repo.

Parent: SCRUM-17. Branch: feature/SCRUM-22-implementation. Commit: 462a327. Pull request: https://github.com/Chetna077/claude-doc-sync-capstone/pull/4.

**Re-verified on the committed code.** The first run (90 tests) was made in a working tree where seven test files were deleted by the unmerged cleanup. This branch still holds them, so CI runs 147. The numbers below are from the re-run on the committed code.

## 1. Test run (`npm test`)

| Item | Result |
|---|---|
| Tests | 147 |
| Pass | 146 |
| Fail | 0 |
| Cancelled | 0 |
| Skipped | 1 (`samePath: a symlink to the same file is true`, "cannot create symlink here (EPERM)") |
| Exit code | 0 |

The five SCRUM-22 tests all pass: real repo shows the author, folder that is not a repo, repo with no commits, git not on PATH, and wrong case `{{LAST_COMMIT_AUTHOR}}`. The real output ends with:

```
ℹ tests 147
ℹ pass 146
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
```

Seven test files (`cli.edge`, `atlassian-write-guard`, `read-guard`, `trim-mcp-output`, `run.edge`, `packageJsonResolvers.edge` and `templateEngine.edge`) were removed by the cleanup on branch `chore/framework-cleanup` (commit `bfd6906`), which is not merged into this branch. They are still here and in the 147 count. They are not part of SCRUM-22. When that cleanup is merged, the count drops to 90 and this marker must be updated then.

## 2. Manual check (the CLI)

Command: `node bin/claude-doc-sync.js --template templates/project-doc.template.md --repo <repo> --out <file>`

| Run | Last commit author | Last commit date | Exit code | Result |
|---|---|---|---|---|
| This repo | `Chetna077` | 2026-11-02T22:15:59+05:30 | 0 | Pass. Author equals `git log -1 --format=%an` (`Chetna077`). |
| Temp folder, not a repo | `Not Found` | `Not Found` | 0 | Pass. Git reports "not a git repository". |

## 3. Placeholder check

| Placeholder | Value on this repo | Source | Result |
|---|---|---|---|
| ProjectName | claude-doc-sync | `package.json` `name` | Pass |
| Description | matches the field | `package.json` `description` | Pass |
| MainEntryPoint | src/run.js | `package.json` `main` | Pass |
| Author | Not Found | no `author` field in `package.json` | Pass |
| License | MIT | `package.json` `license` | Pass |
| TestCommand | node --test | `package.json` `scripts.test` | Pass |
| Dependencies | Not Found | no `dependencies` field | Pass |
| DevDependencies | Not Found | no `devDependencies` field | Pass |
| LastCommitDate | 2026-11-02 22:15:59 +0530 | `git log -1 --format=%ad --date=iso` | Pass |
| last_commit_author | Chetna077 | `git log -1 --format=%an` | Pass |

No value was guessed or carried over from another repo.

## 4. Known limitations

The five Low findings from step 6 go to Known Limitations in step 8, as the human decided. They are not re-tested here. The main one is that a folder inside a larger git repo reports the parent repo's author (design review finding 1).

## 5. Documented test count check

This branch has no `verify` script in `package.json` and no skills check, so `npm run verify` cannot run here. The count check is run directly, the same way CI runs it: `node scripts/check-doc-counts.js latest`.

Result: PASS, exit 0.

```
check-doc-counts: OK (147 tests, matches output/SCRUM-22/07-verification-report.md)
```

A Node `DEP0190` deprecation warning also prints. It comes from the `shell: true` option in `scripts/check-doc-counts.js`, not from the SCRUM-22 change, and it does not change the result.

## Verdict

PASS. 147 tests on the committed code: 146 pass, one symlink test skipped (EPERM). The manual check and the placeholder check match real data. Waiting for human approval.

## Tools used

Read, Write, Bash (npm test, npm run verify, node CLI, git log, git status, git rev-parse, node script to update the verify result).

## Skills applied

placeholder-verifier: traced all 10 placeholder values to a `package.json` field or to real `git log` output (table in section 3). Result: pass, no value guessed.
