Jira: SCRUM-18 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-18)

Model: claude-sonnet-5-5

# Requirements: SCRUM-18

**In one line:** every placeholder must be filled only from real facts; anything that cannot be proven is shown as `Not Found`.

## Story
| Item | Value |
|---|---|
| Summary | Fill placeholders only from verified repo facts |
| Type, status, priority | Task, To Do, Medium |
| Parent | SCRUM-17 (Agentic SDLC: Automated Documentation Sync) |
| Scope | claude-doc-sync only |
| Assignee, Confluence page | Not Found |

## Requirements
| ID | Requirement |
|---|---|
| FR-1 | A value found in `package.json` or real `git log` output is shown exactly as found. README is not a source. |
| FR-2 | A missing or unreadable `package.json` shows the affected placeholders as `Not Found`, and the run does not crash. Exit code for this case: Not Found (not specified). |
| FR-3 | The template file is never modified. (Today `--out` equal to `--template` is refused. This is observed, not required.) |
| FR-4 | `--json` is out of scope. No schema is invented. |
| NFR-1 | No guessing: a value with no source is `Not Found`. |
| NFR-2 | Zero runtime dependencies. |
| NFR-3 | Existing tests keep passing. Test counts come from a test run only (the story's 29 and 115 are unverified). |

## Answers given by the human
| Question | Answer |
|---|---|
| Which sources are valid? | Only `package.json` and real `git log`. README is not a source. |
| `--json`? | Not implemented, out of scope. |
| What is "malformed"? | A missing or unreadable `package.json`. Exit code: Not Found. |
| `--out` equal to `--template`? | Not specified. |
| Which repo? | claude-doc-sync only. |
| Affected files? | Confirmed from the repo files (below). |
| Supporting documents? | None. |

**Affected files:** `src/run.js`, `src/samePath.js`, `src/resolvers/` (registry, package and git resolvers), `src/sources/readPackageJson.js`, `bin/claude-doc-sync.js`.

## Tools used
Read, Glob, Write, Jira `getJiraIssue`.

## Skills applied
jira-story-readiness: story checked for gaps; all 7 questions answered by the human.
