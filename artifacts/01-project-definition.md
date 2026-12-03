# 1. Define project

**claude-doc-sync** is a Node.js command line tool that fills `{{Placeholder}}` tokens in a Markdown template from verified facts only: `package.json` and real `git log` output. Anything it cannot verify is written as `Not Found`. It has no runtime dependencies.

It is built with an **agentic SDLC pipeline in Claude Code**. One command, `/run-pipeline <JIRA-ID>`, runs nine agents in order. A human approves after every step. The result of a run is stored by Jira ID in `output/<JIRA-ID>/`.

| Item | Value |
|---|---|
| Story that built the tool | SCRUM-2 |
| Story run through the pipeline | SCRUM-18 (2026-11-16): 9 steps, all approved by the human; nothing committed, pushed or written to Jira |
| Framework | `.claude/` (agents, skills, rules, command, hooks, tools, config, logs) |
| Configuration | `.claude/config/`: step order (`pipeline.yml`), commands and folders (`app-profile.yml`), token limits (`token-policy.json`). Print it with `npm run config` |
| Authorization | `GITHUB_TOKEN` (Personal Access Token, environment variable); Atlassian by MCP sign-in |
