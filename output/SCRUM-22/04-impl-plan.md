Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Sonnet 5.5 (claude-sonnet-5-5)

# Implementation plan: SCRUM-22

**In one line:** 8 tasks. T1, T2 can start now. T3 to T8 wait on an earlier task. One fact stays `Not Found`: the names of the test files and which of them use the old token.

Parent: SCRUM-17. Branch, commit and pull request: Not Found (none made yet).

## What was confirmed
| Item | Result |
|---|---|
| Test folder | `test/` exists in the repo. `package.json` runs `node --test` and names no folder. |
| Test file names | Found by the coordinator with Glob: `test/unit/` (gitResolvers, registry, sources, templateEngine, ...), `test/integration/` (run.test.js, run.scrum18.test.js), `test/cli/cli.test.js`, `test/hooks/`, `test/helpers/tempRepo.js`. |
| Old token in the default template | `templates/project-doc.template.md` line 18 holds `{{LastCommitAuthor}}`. |
| Tests that use the old token | Found by the coordinator with Grep: `run.test.js:31`, `registry.test.js:17`, `run.scrum18.test.js:21,33`. None reads the default template file. T1 re-confirms before any edit. |
| Registry | `src/resolvers/index.js` has `LastCommitAuthor` on line 20. Lookup uses `Object.hasOwn`, so names are case-sensitive. |
| Count check | `scripts/check-doc-counts.js` compares `npm test` with `<!-- test-count: N -->` in `output/<JIRA-ID>/07-verification-report.md`. |

## Tasks that can start
| # | Task | Depends on |
|---|---|---|
| T1 | In `test/`, search for `LastCommitAuthor` and for the default template name. List each test that would break when the token changes. Write the list in the step 5 notes. Search done by the coordinator (real grep): `test/integration/run.test.js` line 31 (own template text), `test/unit/registry.test.js` line 17 (lists the registered names), `test/integration/run.scrum18.test.js` lines 21 and 33 (own template). Re-run the search first to confirm. | none |
| T2 | In `src/resolvers/index.js`, add `last_commit_author` that calls `gitResolvers.lastCommitAuthor`. Keep `LastCommitAuthor` as an alias. | none |

## Tasks that wait (blocked)
| # | Task | Blocked until |
|---|---|---|
| T3 | In `templates/project-doc.template.md`, replace `{{LastCommitAuthor}}` with `{{last_commit_author}}`. | T2 (else the line prints `Not Found`) |
| T4 | In `README.md`: keep the `{{LastCommitAuthor}}` row and mark it as an alias. Add a `{{last_commit_author}}` row (`git log -1 --format=%an`). Add a note that names are case-sensitive. | T2 |
| T5 | Update each existing test T1 found, so it expects the new token or the same author output. Known from T1: `registry.test.js` must also list `last_commit_author` (the alias `LastCommitAuthor` stays registered). `run.test.js` and `run.scrum18.test.js` use their own templates, so they should keep passing through the alias; confirm by running them, and change them only if they fail. | T1 and T3 |
| T6 | Add new tests in `test/` (see next table). | T2, T3 and T1 (for the file name) |
| T7 | Run `npm test` and fix failures on the same branch. | T4, T5, T6 |
| T8 | Step 7 sets the documented test count to the real total, then runs `npm run verify`. | T7 and step 7 |

## Planned tests (T6)
| Case | How | Expected |
|---|---|---|
| Real repo | Temp folder, `git init`, set a user name, one commit | Output shows that author name |
| Not a repo | Temp folder outside any repo | `Not Found` |
| No commits | Temp folder, `git init`, no commit | `Not Found` |
| Git missing | Run the CLI in a child process with `PATH` emptied. Start Node by its full path (`process.execPath`) so it still launches. | `Not Found` |
| Wrong case | Template with `{{LAST_COMMIT_AUTHOR}}` | `Not Found` |

Not asked for, human may drop it: one test that the alias `{{LastCommitAuthor}}` still shows the author.

## Tasks waiting for a decision
| # | Topic | Finding |
|---|---|---|
| O1 | Test file names and the tests that use the old token are `Not Found`. T1 must run with a tool that can search. If T1 finds many broken tests, the plan for T5 is reviewed. | 3, 4 |

Finding 1 (folder inside a parent repo) is out of scope. No task. `src/sources/readGitLog.js` is not changed. Findings 2, 5 and 6 are covered by T6 and T4.

## Tools used
Read, Write

## Skills applied
No skill is listed in the step4-impl-plan header: not applicable because none is named there.
