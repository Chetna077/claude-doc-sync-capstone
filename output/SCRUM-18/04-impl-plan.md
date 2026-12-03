Jira: SCRUM-18 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-18)

Model: claude-sonnet-5-5

# Implementation plan: SCRUM-18

**In one line:** 8 checks can start now (T1 to T8); 13 tasks (O1 to O13) wait for a human decision on the design-review findings.

## Tasks that can start
| # | Task | Depends on |
|---|---|---|
| T1 | Run `npm test` before any change and record the real counts | none |
| T2 | FR-1: check direct fields and git values are shown as found | T1 |
| T3 | FR-2: check a missing or unreadable `package.json` gives `Not Found`, no crash (do not assert the exit code) | T1 |
| T4 | FR-3: check the template is unchanged after a run | T1 |
| T5 | NFR-1: check by search that only `package.json` and `git log` are read | none |
| T6 | FR-4: check there is no `--json` and add none | none |
| T7 | NFR-2: check there are no runtime dependencies | none |
| T8 | Run `npm test` again and compare with T1 | T2, T3, T4 |

## Tasks waiting for a decision
| # | Topic | Finding |
|---|---|---|
| O1 | Exit code for a missing `package.json`; does "0 of N found" count as success | 1, 9 |
| O2 | Other malformed cases (empty fields, wrong types, no git) | 2 |
| O3 | Do trimming, fallbacks and joining count as "exactly as found" | 3, 16 |
| O4 | Confirm `Author` and `Dependencies` show `Not Found` here | 4 |
| O5 | Last commit for a `--repo` subfolder | 5 |
| O6 | Windows `git` lookup (High) | 7 |
| O7 | `GIT_DIR`, `GIT_WORK_TREE`, `log.showSignature` | 8 |
| O8 | Unknown flags and missing flag values | 10 |
| O9 | Two git calls, possibly two commits | 11 |
| O10 | `%cI` or `%aI` | 12 |
| O11 | Markdown and HTML escaping | 13 |
| O12 | `--out` overwrite guard, atomic write | 14 |
| O13 | Correct `security-stance.md` (wording only) | 15 |

Finding 6 (test counts) needs no task: T1 and T8 measure them.

## Tools used
Read, Glob, Grep, Write.

## Skills applied
None listed for this step.
