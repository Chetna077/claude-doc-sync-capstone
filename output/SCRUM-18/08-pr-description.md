Jira: SCRUM-18 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-18)

Model: claude-haiku-4-5-20251001

# SCRUM-18: tests for placeholders filled from verified facts only

**Status:** draft. Nothing is committed, pushed or opened as a pull request.

## Summary
SCRUM-18 asks that placeholders are filled only from `package.json` and real `git log`, and otherwise show `Not Found`. The code already did this, so the change is 3 new tests that prove it.

## Changes made
| File | Change |
|---|---|
| `test/integration/run.scrum18.test.js` | New: git values equal real `git log`; a missing `package.json` and an unreadable one give `Not Found` without a crash |

## Test evidence
`npm test`: 154 tests, 153 pass, 0 fail, 1 skipped (was 151 before the change).

## Known limitations
- 16 design-review findings are undecided (1 High: Windows `git` lookup). See `03-design-review.md`.
- 13 plan tasks wait for a decision (O1 to O13). See `04-impl-plan.md`.
- 8 Low code-review findings are not applied. See `06-code-review.md`.
- `--json` is out of scope, and the exit code for a missing `package.json` is Not Found.

## Changelog entry
Added: 3 tests for SCRUM-18 (git values equal real `git log`; missing and unreadable `package.json` give `Not Found`).

## Reviewer checklist
- [ ] `npm test` passes
- [ ] No secrets in the diff
- [ ] `output/SCRUM-18/` matches the code
- [ ] The undecided findings are acceptable as known limitations

## Tools used
Read, Bash (`git status`, `git diff`), Grep, Write.

## Skills applied
placeholder-verifier and git-metadata-reader: values trace to `package.json` or real `git log`.
