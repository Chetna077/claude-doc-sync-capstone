# 2. Agents

Header: model, tools, skills, instructions, output. Body: workflow only, ending with "Approve, change, or stop?".

| Agent | Model | Tools | Output |
|---|---|---|---|
| master-sdlc (orchestrator) | sonnet | Read, Task | runs the steps; the run ends with `09-execution-report.md` |
| step1-requirements | sonnet | Read, Write, mcp__atlassian | `01-requirements.md` |
| step2-architecture | opus | Read, Write | `02-architecture.md` |
| step3-design-review | opus | Read, Write | `03-design-review.md` |
| step4-impl-plan | sonnet | Read, Write | `04-impl-plan.md` |
| step5-implementation | sonnet | Read, Write, Edit, Bash | `05-implementation.md` |
| step6-code-review | opus | Read, Write, Bash | `06-code-review.md` |
| step7-verification | haiku | Read, Write, Bash | `07-verification-report.md` |
| step8-pr-agent | haiku | Read, Write, Bash, mcp__github, mcp__atlassian | `08-pr-description.md` |
| step9-output-report | haiku | Read, Write, Bash | `09-execution-report.md` |
| story-creator (before the 9 steps) | sonnet | Read, Write, mcp__atlassian | `00-jira-story.md` of the new story, after the human approves |

**Skills (allowed-tools: Read):** code-review-checklist, jira-story-readiness, placeholder-verifier, pr-description-writer.
**Sub-agents:** `master-sdlc` starts each step agent with the Task tool.
`npm run config` prints this table from the real files.
