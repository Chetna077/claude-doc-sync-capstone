# Execution report: <story key>

Jira: <JIRA-ID> (<jira.site>/browse/<JIRA-ID>)

Model: <model from the agent header>

Run date: <date>. Story: "<summary>". Result: <passed | failed | stopped by the human>. <one line: what was approved, what was published>

## References
| What | ID or URL |
|---|---|
| Jira story | <JIRA-ID> and its URL |
| Parent issue | <ID and URL, or Not Found> |
| Repository | <URL from app-profile.yml github.repo> |
| Branch | <name, and whether it is pushed, or Not Found> |
| Commit | <hash, or Not Found> |
| Pull request | <URL, or Not Found> |
| Confluence page | <URL, or Not Found> |

## Steps
| Step | Agent | Model | Output document | Tools used | Human decision |
|---|---|---|---|---|---|
| 1 | <agent> | <model> | <NN-name.md> | <tools> | <approved / changed / stopped> |

## Results
| Check | Result | Source |
|---|---|---|
| <check from the app profile commands> | <real result, not paraphrased> | <document> |

## Token utilisation
<token table and token-policy events printed by `.claude/tools/token-table.js`>

## Open items
Count only; the list stays in its own document.

| Open items | Count | Where |
|---|---|---|
| <what> | <n> | <document> |

## Tools used
<tools this step called>

## Skills applied
<skill: what it checked and the result>
