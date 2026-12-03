Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Opus 5.5 (claude-opus-5-5)

# Code review: SCRUM-22

**In one line:** The SCRUM-22 change is correct and safe. There are no High or Medium findings, 5 Low findings, and nothing had to be fixed. `npm test` gives 90 tests: 89 pass, 0 fail, 1 skipped.

Parent: SCRUM-17. Branch: `feature/SCRUM-22-implementation` (from `git branch --show-current`). Commit and pull request: Not Found (none made yet).

## What was reviewed
These are the uncommitted SCRUM-22 changes, read with `git diff` and `git status`: `src/resolvers/index.js` (+2 lines), `templates/project-doc.template.md` (1 line), `test/unit/registry.test.js` (3 lines), the new `test/integration/last-commit-author.test.js`, and the SCRUM-22 rows and note in `README.md`.

## Findings
| # | Area | Finding | Severity | Fix or accepted risk |
|---|---|---|---|---|
| 1 | Correctness | Matches FR-1, FR-2 and answers 1 to 4. `last_commit_author` uses the existing `git log -1 --format=%an` resolver, so it gives the name only. `LastCommitAuthor` is kept as an alias. On this repo, the default template prints `Chetna077`, the same value `git log -1 --format=%an` gives. `features/placeholder-sync.feature` still names only `{{LastCommitAuthor}}`. | Low | Accepted risk. The alias is still true. Optional: add the new name to the feature file. |
| 2 | Security | Git is called through `execFileSync` with an argument list and no shell. The repo path is only used as `cwd`. No email and no secrets reach the output. | None | Pass. |
| 3 | Error handling | `readGitLog.js` is unchanged. It returns `null` for no repo, no commits, git missing and timeout, and `null` becomes `Not Found`. A folder inside a parent repo reports the parent's author. | Low | Accepted risk (out of scope, design review finding 1). Goes to Known Limitations. |
| 4 | Test coverage | 5 new tests: real repo, not a repo, no commits, git missing and wrong case. The git-missing and wrong-case tests use a repo that has a commit, so they only pass for the right reason. No automated test reads `templates/project-doc.template.md` itself. The deploy smoke test only checks that no token is left unreplaced. No alias test was written, as the human decided. | Low | Accepted risk. The default template was checked by hand in this review. Optional: one test that renders the default template. |
| 5 | Code clarity | The names are clear. The alias has a comment. The registry test title explains the count of eleven. The mixed naming (snake_case next to PascalCase) was approved in step 2. | None | Pass. |
| 6 | DRY | The alias repeats the same one-line arrow function. It could point to `last_commit_author` instead. | Low | Accepted risk. It is a single line and easy to read. |
| 7 | Dependency safety | The app profile has no `commands.audit` key, so the audit command is Not Found and no audit was run. `package.json` has no `dependencies` or `devDependencies`. | Low | Accepted risk. There is nothing to audit. Optional: add `commands.audit` to the app profile. |

## Flagged, not judged (not part of SCRUM-22)
| Item | Detail |
|---|---|
| `README.md` | Also holds earlier uncommitted edits: the Design links, the "Agentic SDLC pipeline" section, the devDependencies sentence and the test-cases link. A SCRUM-22 commit should stage only lines 38, 39, 46 and 47. |
| Working tree | Seven test files are deleted but not yet committed (`git diff --stat`: 927 lines removed). Examples: `test/integration/run.edge.test.js`, `test/cli/cli.edge.test.js`. Other files are changed or untracked too. The count of 90 tests reflects these deletions. |
| `05-implementation.md` | Says the work is on `feature/SCRUM-18-implementation`. The current branch is `feature/SCRUM-22-implementation`. |

## For the next steps
- Step 7: set `<!-- test-count: N -->` to 90, then run `npm run verify`.
- Step 8 Known Limitations: findings 3 and 7.

## Tools used
Read, Write, Bash (git diff, git status, git log, git branch, grep, npm test, node --test, node bin/claude-doc-sync.js)

## Skills applied
code-review-checklist: checked all seven areas. Result: 0 High, 0 Medium, 5 Low (findings 1, 3, 4, 6 and 7, all accepted risks); findings 2 and 5 pass. Nothing needed a fix. No code was changed in this step, as asked.
placeholder-verifier: checked `{{last_commit_author}}` and the alias `{{LastCommitAuthor}}`. Both trace to a real `git log -1 --format=%an` call in `src/sources/readGitLog.js`. Any failure gives `Not Found`. The value on this repo matches real `git log` output. No `package.json` field is used. Result: pass.
