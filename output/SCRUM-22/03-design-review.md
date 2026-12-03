Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Opus 5.5 (claude-opus-5-5)

# Design review: SCRUM-22

**In one line:** 6 findings, 1 High, 6 decided. The design is sound (one registry line, one template line, one README row), and the human accepted every suggestion.

| # | Finding | Severity | Decision |
|---|---|---|---|
| 1 | Answer 4 says "a path that is not a repo gives `Not Found`". But git searches parent folders. A plain folder inside a larger repo reports the larger repo's author, not `Not Found`. The architecture listed this only as a known limitation (risk 4). | High | Accepted (option a): record it as out of scope. No change to `src/sources/readGitLog.js`. |
| 2 | The test for "git missing" has no way to make git missing. `readGitLog.js` calls `git` by name with `execFileSync`, and there is no hook to swap it. | Medium | Accepted: run the CLI in a child process with `PATH` emptied. No code change. |
| 3 | Test folder is `Not Found`. Neither `package.json` (`node --test`, default discovery) nor the app profile names it. Adding tests also changes the documented test count that `npm run verify` checks. | Medium | Accepted: step 4 confirms the folder; step 7 updates the count. |
| 4 | Existing tests may expect `{{LastCommitAuthor}}` in the default template. Replacing the token could break them. Which tests do this is `Not Found` until the test folder is known. | Medium | Accepted: step 4 searches the tests for the old token. |
| 5 | Names are case-sensitive (`Object.hasOwn` in `src/resolvers/index.js`). `{{Last_Commit_Author}}` or `{{LAST_COMMIT_AUTHOR}}` gives `Not Found`. This is correct behaviour but was not written down. | Low | Accepted: add one README note and one test. |
| 6 | The README row must list both names, the new one and the alias, both from `git log -1 --format=%an`. The architecture only said "add the new name". | Low | Accepted: keep the old row, add the new row, mark the old one as an alias. |

Checked and found no problem: the token pattern allows underscores; `null` becomes `Not Found`; no commits, not a repo, git missing and timeout all return `null`; name only (`%an`); the value is put in once and not re-scanned.

**Decisions agreed:** all 6, as recommended (human approval). **Architecture changes:** `output/SCRUM-22/02-architecture.md` now has updated Docs and Tests rows (findings 5, 6), a new "Testing approach" table (findings 2, 3, 4), and risk 4 recorded as out of scope (finding 1).

## Tools used
Read, Write

## Skills applied
placeholder-verifier: checked the one data source, the last commit author for `{{last_commit_author}}` and the alias `{{LastCommitAuthor}}`. Both trace to a real `git log -1 --format=%an` call in `src/sources/readGitLog.js` through `src/resolvers/gitResolvers.js`. Any failure or empty output gives `null`, and `null` becomes `Not Found`. No `package.json` field is used. Result: pass. The one exception, a folder inside a parent repo, is recorded as out of scope (finding 1).
