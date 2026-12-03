# 8. Learning notes (for the interview)

Everything below points to a real file in this project.

## Orchestrator, sub agents, skills

| Concept | What it is | In this project |
|---|---|---|
| Orchestrator | Decides which step runs next and when the human approves. Does no step work. | `master-sdlc` (tools: Read, Task). Order comes from `.claude/config/pipeline.yml`. |
| Sub agent | A separate agent with its own context, model and tools, started by the orchestrator through the `Task` tool. | `step1` to `step9` in `.claude/agents/`. |
| Skill | A checklist file the agent reads while working. It runs nothing (`allowed-tools: Read`). | `.claude/skills/<name>/SKILL.md`. |

Why sub agents: each step has a fresh context (fewer tokens) and only the tools it needs (least privilege).

## Which skill is used where

| Step (sub agent) | Model | Tools | Skills |
|---|---|---|---|
| step1-requirements | sonnet | Read, Write, mcp__atlassian | jira-story-readiness |
| step2-architecture | opus | Read, Write | placeholder-verifier |
| step3-design-review | opus | Read, Write | placeholder-verifier |
| step4-impl-plan | sonnet | Read, Write | none |
| step5-implementation | sonnet | Read, Write, Edit, Bash | placeholder-verifier |
| step6-code-review | opus | Read, Write, Bash | code-review-checklist, placeholder-verifier |
| step7-verification | haiku | Read, Write, Bash | placeholder-verifier |
| step8-pr-agent | haiku | Read, Write, Bash, mcp__github, mcp__atlassian | pr-description-writer |
| step9-output-report | haiku | Read, Write, Bash | none |

`npm run config` prints this table from the real files.

## MCP (Model Context Protocol)

MCP lets an agent use an outside system as a tool. Servers are declared in `.mcp.json`:

| Server | Used by | Sign-in |
|---|---|---|
| atlassian (Jira, Confluence) | step1 reads the story, step8 can comment | OAuth in the browser, no key stored |
| github | step8 reads the pull request and CI | `GITHUB_TOKEN` environment variable (Personal Access Token) |

Flow: the agent header lists the MCP tool (`mcp__atlassian`) -> Claude Code starts the server -> the agent calls a tool such as `getJiraIssue` -> the result comes back as a normal tool result -> the after hook counts its tokens.

## Hooks

A hook is a script Claude Code runs at a fixed moment, outside the model. The model cannot skip it.

| Hook | Event | File | What it does here |
|---|---|---|---|
| Before | `PreToolUse` | `.claude/hooks/before-hook.js` | Runs before a tool. It can allow, ask the human (`ask`) or stop the call (`exit 2`). Here: blocks a commit with a secret, applies the token rules (decline, ask). |
| After | `PostToolUse` | `.claude/hooks/after-hook.js` | Runs after the tool, once the result is known. Here: validates the input (schema), logs tokens, warns when documents are older than the code. |

Rules to remember:
- Hooks validate and decide; they never edit the tool's result or the project files.
- Limits are data, not code: `.claude/config/token-policy.json` (for example `payload_tokens > 2000 -> decline`).
- Risky operations (Jira write, commit, push, pull request, delete) have an `approve_*` rule in the before hook (the human is asked first) and a `done_*` rule in the after hook (the fact that it ran is recorded).
- Registered in `.claude/settings.json`: one `PreToolUse` and one `PostToolUse` entry.

## Nothing hard-coded

| What | Home |
|---|---|
| Step order, approval gate | `.claude/config/pipeline.yml` |
| Commands, folders, `source_dirs`, Jira and GitHub facts | `.claude/config/app-profile.yml` |
| Token limits, `logs_dir`, `secret_pattern` | `.claude/config/token-policy.json` |
| Model, tools, skills, output of one step | the header of its agent file |
| Run input | variables `STORY`, `PIPELINE_FILE`, `PROFILE_FILE`, `OUTPUT_DIR`, `TOKEN_VAR` in `.claude/commands/run-pipeline.md` |

## Run it from the command line (no chat id)

```
claude "/run-pipeline SCRUM-18"
```

`$1` is the first argument (`SCRUM-18`); it becomes `STORY`, and the output goes to `output/SCRUM-18/`.
