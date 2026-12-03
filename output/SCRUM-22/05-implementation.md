Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Sonnet 5.5 (claude-sonnet-5-5)

# Implementation: SCRUM-22

**In one line:** T1 to T7 are done. `npm test` shows 90 tests, 89 pass, 0 fail, 1 skipped. Nothing was committed.

Parent: SCRUM-17 (from the plan). Branch: `feature/SCRUM-22-implementation` (created by the human's decision from the working tree, no commit). Commit and pull request: Not Found (none made; edits are in the working tree).

## Tasks
| # | Result | File |
|---|---|---|
| T1 | Search re-run. Same 4 hits as the plan, and no others in `test/`, `src/`, `bin/`, `scripts/`. | none |
| T2 | `last_commit_author` added. `LastCommitAuthor` kept as an alias with the same resolver. | `src/resolvers/index.js` |
| T3 | Default template now uses `{{last_commit_author}}`. Run on this repo, the line shows the real author. | `templates/project-doc.template.md` |
| T4 | New row, alias row and a case-sensitivity note. | `README.md` |
| T5 | Only `registry.test.js` changed (lists the new name, count is now eleven). `run.test.js` and `run.scrum18.test.js` pass unchanged through the alias. | `test/unit/registry.test.js` |
| T6 | Five new tests: real repo, not a repo, no commits, git missing, wrong case. | `test/integration/last-commit-author.test.js` |
| T7 | `npm test` run. See below. | none |

## Test result (`npm test`, real output)
tests 90, pass 89, fail 0, cancelled 0, skipped 1. The skip is the existing symlink test (`EPERM` on this machine). The count before my change is Not Found (not measured).

## Open points for the human
| Topic | Detail |
|---|---|
| Branch | Decided by the human: `feature/SCRUM-22-implementation`, created from the working tree with no commit. The working tree still holds unrelated uncommitted changes (`README.md` earlier edits, `test/hooks/`, `.claude/`), so a commit must stage only the SCRUM-22 files. |
| Alias test | Decided by the human: no alias test. The two older tests already use the alias and pass. |
| Doc count | Step 7 must set `<!-- test-count: N -->` to 90 before `npm run verify` (T8). Not touched here. |
| Out of scope | `src/sources/readGitLog.js` unchanged, as decided. |

## Tools used
Read, Write, Edit, Bash

## Skills applied
placeholder-verifier: the new `last_commit_author` entry calls the same `gitResolvers.lastCommitAuthor` (real `git log -1 --format=%an`). Tests show `Not Found` for no repo, no commits, git missing and wrong case. Result: pass.
