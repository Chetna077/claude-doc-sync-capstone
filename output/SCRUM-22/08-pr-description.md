Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Haiku 5.5 (claude-haiku-5-5)

# SCRUM-22: Show last commit author in the output

**In one line:** The default template now shows the last commit author from real `git log`, or `Not Found` when there is no git history. Tests pass (146 of 147, 1 skipped). The pull request is open.

**Status:** open. Commits: `462a327`, `87b0b71`. Pull request: https://github.com/Chetna077/claude-doc-sync-capstone/pull/4. Branch: `feature/SCRUM-22-implementation`. Parent: SCRUM-17.

## Summary
The generated project doc can now show who made the last commit. The value comes from `git log -1 --format=%an`, so it is a real name. If there is no git history, or git is missing, the output shows `Not Found`. The old name `{{LastCommitAuthor}}` still works as an alias, so existing templates do not break.

## Changes made
| File | Change and reason |
|---|---|
| `src/resolvers/index.js` | Adds the `last_commit_author` name. It calls the existing author resolver. `LastCommitAuthor` stays as an alias. |
| `templates/project-doc.template.md` | The "Last commit author" line now uses `{{last_commit_author}}`. This is the default template. |
| `README.md` | Adds the `{{last_commit_author}}` row, marks `{{LastCommitAuthor}}` as an alias, and notes that names are case-sensitive. Only these SCRUM-22 rows are in scope. Other edits in this file are not part of this PR. |
| `test/unit/registry.test.js` | Lists the new name. The registered count is now eleven. |
| `test/integration/last-commit-author.test.js` (new) | Five tests: real repo, folder that is not a repo, repo with no commits, git not on PATH, and wrong case (`{{LAST_COMMIT_AUTHOR}}`). |

## Test evidence
Command from `.claude/config/app-profile.yml` (`commands.test`): `npm test`. Output, run on the committed branch:

```
ℹ tests 147
ℹ suites 0
ℹ pass 146
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
ℹ todo 0
```

The one skip is an existing symlink test that cannot run here (EPERM). The documented count check passes: `node scripts/check-doc-counts.js latest` prints `OK (147 tests, ...)`. This branch has no `npm run verify` script, so the check is run directly, as CI does. An earlier run showed 90 tests; it was made with seven test files deleted by the unmerged cleanup.
Full report: [07-verification-report.md](07-verification-report.md).

## Known limitations
| # | Limitation | Source |
|---|---|---|
| 1 | `features/placeholder-sync.feature` names only `{{LastCommitAuthor}}`. The new name is not in the feature file. | `06-code-review.md`, finding 1 |
| 2 | A folder inside a larger git repo reports the parent repo's author, not `Not Found`. Out of scope; `src/sources/readGitLog.js` is unchanged. | `06-code-review.md`, finding 3; `03-design-review.md`, finding 1 |
| 3 | No automated test renders `templates/project-doc.template.md`. The default template was checked by hand only. | `06-code-review.md`, finding 4 |
| 4 | The alias in `src/resolvers/index.js` repeats the same one-line arrow function. It could point to the new name instead. | `06-code-review.md`, finding 6 |
| 5 | The app profile has no `commands.audit`, so no dependency audit was run. Nothing to audit: `package.json` has no dependencies. | `06-code-review.md`, finding 7 |
| 6 | Seven test files (`cli.edge`, `atlassian-write-guard`, `read-guard`, `trim-mcp-output`, `run.edge`, `packageJsonResolvers.edge`, `templateEngine.edge`) are removed by the cleanup on `chore/framework-cleanup` (`bfd6906`), which is not part of this PR. They are still on this branch and in the 147 count. When that cleanup is merged, the count becomes 90 and the marker in the verification report must be updated. | `07-verification-report.md`, section 1 |
| 7 | The folder for the deleted edge tests (`_removed/`) is Not Found in the repo. The files are in git history (last touched by commit `5e18b52`). | `git ls-files` and `git log` |
| 8 | Other unrelated edits (`test/hooks/`, `.claude/`, other `README.md` lines) are not in this PR. | `git status` |

## Changelog entry
SCRUM-22: templates can show the last commit author (`{{last_commit_author}}`), or `Not Found` when there is no git history.

## Reviewer checklist
- [ ] `npm test` passes: 146 pass, 0 fail, 1 skipped (147 tests)
- [ ] `node scripts/check-doc-counts.js latest` passes (CI step "Verify documented test count is current")
- [ ] Code changes are the five files in the table above, plus the CI fix, `output/SCRUM-22/` and the run-evidence logs
- [ ] The seven removed test files are not touched by this PR
- [ ] No secrets in the diff
- [ ] `output/SCRUM-22/` matches the code

## Tools used
Read, Write, Bash (`git branch`, `git diff`, `git status`, `git ls-files`, `git log`, `find`, `grep`, `npm test`).

## Skills applied
pr-description-writer: checked the five sections are present in order, with test output pasted from the app-profile command and the verification report linked. Result: pass. Changelog entry added. Not posted; waiting for human approval.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
