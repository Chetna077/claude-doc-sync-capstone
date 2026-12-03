Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Opus 5.5 (claude-opus-5-5)

# Architecture: SCRUM-22

**In one line:** Register the new name `last_commit_author` against the existing git author resolver, and put `{{last_commit_author}}` in the default template. No new data source is needed.

## How it works
Template token `{{last_commit_author}}` → resolver registry → `lastCommitAuthor` → `git log -1 --format=%an` → author name, or `null` → `Not Found` in the output.

## What already exists
The code already reads the last commit author under the name `{{LastCommitAuthor}}`. It uses name only (`%an`, no email). Any failure gives `Not Found`. Failures include git missing, a path that is not a repo, and no commits. That covers answers 2 and 4. The only gap is the placeholder name chosen in answer 1.

## Components
| Component | File | Does |
|---|---|---|
| Resolver registry (change) | `src/resolvers/index.js` | Add the entry `last_commit_author` that calls the existing `lastCommitAuthor`. Names are case-sensitive. |
| Git resolver (no change) | `src/resolvers/gitResolvers.js` | Asks git for the author name with format `%an`. |
| Git source (no change) | `src/sources/readGitLog.js` | Runs `git log -1`. Returns `null` on any failure or empty output. |
| Template engine (no change) | `src/templateEngine.js` | Its token pattern already allows underscores. It turns `null` into `Not Found`. |
| Default template (change) | `templates/project-doc.template.md` | Show `{{last_commit_author}}` on the "Last commit author" line. |
| Docs (change) | `README.md` | In the Supported Placeholders table, keep the `{{LastCommitAuthor}}` row and mark it as an alias. Add a `{{last_commit_author}}` row (`git log -1 --format=%an`). Add a note that names are case-sensitive. |
| Tests (add) | Not Found (step 4 confirms the test folder) | Cover a real repo (author name), a folder with no repo, a repo with no commits, git missing, and a wrong-case name (for example `{{LAST_COMMIT_AUTHOR}}`) giving `Not Found`. |

## Testing approach (from design review)
| Item | Decision |
|---|---|
| Git missing | Run the CLI in a child process with `PATH` emptied. No change to `readGitLog.js`. |
| Test folder | `Not Found` here. Step 4 confirms it before planning tests. |
| Old token in tests | Step 4 searches the existing tests for `{{LastCommitAuthor}}` in the default template and updates any that break. |
| Test count | Step 7 updates the documented test count that `npm run verify` checks. |

## Technology
Node.js (`engines.node >=20` in `package.json`). It has no dependencies and calls git through `child_process.execFileSync`. Rejected: a second git call or a new resolver. Both would repeat code that already exists. Also rejected: reading the author from `package.json` `author`. That field is a different value and is not git history.

## Risks (decided by the human)
1. Old name: `{{LastCommitAuthor}}` stays as an alias, so existing templates do not break. Decided: keep it.
2. Default template: `templates/project-doc.template.md` is the default template. Confirmed by the human.
3. Mixed naming: `last_commit_author` uses snake_case, but every other name uses PascalCase. Confirmed OK by the human.
4. `--repo` inside a larger repo reports the enclosing repo's author, not `Not Found`. Answer 4 ("a path that is not a repo") is met only for folders outside any repo. Decided in design review: accept and record as out of scope. The README already lists it as a known limitation.

## Tools used
Read, Write

## Skills applied
placeholder-verifier: checked the only data source, the last commit author. It traces to a real `git log -1 --format=%an` call in `src/sources/readGitLog.js`, and any failure becomes `Not Found`. Result: pass. No `package.json` field is used for this value.
