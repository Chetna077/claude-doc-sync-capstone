Jira: SCRUM-18 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-18)

Model: claude-sonnet-5-5

# Implementation: SCRUM-18

**In one line:** T1 to T8 are done; the only change is 3 new tests. No file in `src/` or `bin/` changed.

| Task | Result |
|---|---|
| T1 | Baseline `npm test`: 151 tests, 150 pass, 1 skipped |
| T2 | Existing tests cover the direct fields. Gap: git values were not compared with real `git log`. Added 1 test |
| T3 | Gap: no test with a missing `package.json` and a real git repo. Added 2 tests (missing file, unreadable file) |
| T4 | Already covered by existing tests. No change |
| T5 | Only `package.json` and `git log -1` are read, by search of `src/` and `bin/` |
| T6 | No `--json` handling exists. None added |
| T7 | No `dependencies`; only `fs`, `path` and `child_process` are imported |
| T8 | Final `npm test`: 154 tests, 153 pass, 1 skipped (+3 new tests) |

The 1 skipped test is `samePath: a symlink to the same file` (symlinks are not allowed here, EPERM).

**File added:** `test/integration/run.scrum18.test.js`. **Left open:** O1 to O13 (waiting for a human decision).

## Tools used
Read, Bash (`npm test`, search), Write.

## Skills applied
placeholder-verifier: the new tests check that values trace to `package.json` or real `git log`, and anything else is `Not Found`. git-metadata-reader: the git test compares the resolver with a separate `git log` call.
