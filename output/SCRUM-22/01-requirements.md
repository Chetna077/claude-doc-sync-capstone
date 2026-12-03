Jira: SCRUM-22 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-22)

Model: Sonnet 5.5 (claude-sonnet-5-5)

# Requirements: SCRUM-22

**In one line:** Show the last commit author in the generated output, taken from real git log, or `Not Found` when there is no git history.

## Story
| Item | Value |
|---|---|
| Summary, type, status, priority | Show last commit author in the output; Task; To Do; Medium |
| Parent | SCRUM-17 (Agentic SDLC: Automated Documentation Sync) |
| Scope | In: a last commit author value in the output. Out: anything not stated in the story (see questions). |

## Requirements
| ID | Requirement |
|---|---|
| FR-1 | The last commit author is shown in the output. Criterion: the value comes from real git log output. |
| FR-2 | When the repo has no git history, the author shows the literal text `Not Found`. Criterion: no git history gives `Not Found`. |
| NFR-1 | Never guess a value (project rule not-found): anything not traceable to git log is `Not Found`. |

## Answers given by the human
| Question | Answer |
|---|---|
| 1. Which placeholder name should carry the author (for example `{{last_commit_author}}`)? | `{{last_commit_author}}` |
| 2. Name only, or name and email? | Name only (no email) |
| 3. Which template(s) should show it? | The default template only (templates/ default) |
| 4. Should "no git history" also cover git missing or a path that is not a repo? | Yes: git missing, a path that is not a repo, and no history all give `Not Found` |
| 5. Dependency: SCRUM-17 parent only; no blocking issues found. Confirm none. | Confirmed: SCRUM-17 is the only dependency, no blockers |

## Tools used
Read, Write, getAccessibleAtlassianResources, getJiraIssue

## Skills applied
jira-story-readiness: checked the story has summary, description, value and acceptance criteria (present). Missing: preconditions, scenarios, affected areas, placeholder name, format. Listed as questions 1 to 5, all [pending].
