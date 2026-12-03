# 7. Other evidence (etc.)

| Item | Evidence |
|---|---|
| Hooks (only two) | BEFORE `.claude/hooks/before-hook.js`: commit secret check and token rules. AFTER `.claude/hooks/after-hook.js`: token rules and doc-drift warning. Hooks decide (allow, ask, decline, warn) and never edit |
| Token utilisation | Rules in `.claude/config/token-policy.json` (greater than, less than, matches, ask). The SCRUM-18 run: 189 tool calls, about 189.6k tokens, events: `duplicate_call` decline 8, `tool_result_huge` decline 3, `tool_result_large` warn 11. See `output/SCRUM-18/09-execution-report.md` |
| Risky operations | **BEFORE** (`before-hook.js`): Jira or Confluence writes, `git commit/push/merge/rebase/reset --hard/clean`, pull request create/merge/edit (tool or `gh`) and file delete ask the human first (rules `approve_*`, action `ask`). **AFTER** (`after-hook.js`): the same operations, once executed, are recorded in `.claude/logs/token-events.log` and warned (rules `done_*`). So every risky operation leaves two traces: the approval and the execution |
| MCP (`.mcp.json`) | `atlassian` (Jira, Confluence) and `github` (pull requests). Used in the run: backlog search and `getJiraIssue` for SCRUM-18 |
| Tests | 85 (`npm test`); the SCRUM-18 run measured 154 before the `.edge` tests were removed. `npm run verify` checks skills and the test count |
| Run result | `output/SCRUM-18/`: documents 01 to 09, each starting with the Jira ID |
