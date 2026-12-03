# claude-doc-sync

A zero-dependency Node.js CLI that fills in `{{Placeholder}}` tokens in a
Markdown template using only values it can verify from a real repository.
Anything it can't verify is rendered as the literal text `Not Found` — it
never guesses.

## Usage

```sh
node bin/claude-doc-sync.js --template <template.md> [--repo <repo-path>] [--out <output.md>]
```

- `--template <path>` (required) — the Markdown template to fill.
- `--repo <path>` (optional, default: current directory) — the repository to
  verify placeholder values against.
- `--out <path>` (optional, default: `<template-basename>.filled.md` in the
  current directory) — where to write the filled document. The template
  itself is never modified.

On success it prints a one-line summary, e.g. `8 / 10 placeholders found.`,
and exits `0`. On a fatal error (missing template, bad `--repo` path) it
prints `Error: ...` to stderr and exits `1`.

## Supported Placeholders

| Placeholder | Verified from |
|---|---|
| `{{ProjectName}}` | `package.json` → `name` |
| `{{Description}}` | `package.json` → `description` |
| `{{MainEntryPoint}}` | `package.json` → `main` (fallback: `bin`) |
| `{{Dependencies}}` | `package.json` → `dependencies` |
| `{{DevDependencies}}` | `package.json` → `devDependencies` |
| `{{TestCommand}}` | `package.json` → `scripts.test` |
| `{{Author}}` | `package.json` → `author` |
| `{{License}}` | `package.json` → `license` |
| `{{LastCommitDate}}` | `git log -1 --format=%cI` |
| `{{last_commit_author}}` | `git log -1 --format=%an` |
| `{{LastCommitAuthor}}` | Alias of `{{last_commit_author}}`: `git log -1 --format=%an` |

Any other `{{Token}}` in the template is left as `Not Found` — it's not an
error, just unverifiable.

Notes on behaviour:

- Placeholder names are case-sensitive. `{{LAST_COMMIT_AUTHOR}}` is not
  recognised and is left as `Not Found`.
- Only exact `{{Name}}` tokens (letters, digits and underscore, no spaces)
  are recognised. `{{ Name }}` is left unchanged in the output and is not
  counted.
- In `N / M placeholders found`, `M` is the number of distinct token names.
  A name that appears several times counts once and is replaced everywhere.
- A UTF-8 byte order mark at the start of `package.json` is ignored.
- If any version in `dependencies` or `devDependencies` is not a string, the
  whole field is `Not Found`.
- `--repo` inside a larger git repository reports the last commit of the
  enclosing repository.
- Known limitation: the check that stops `--out` from overwriting the
  template compares real paths, so it catches symlinks and different
  spellings but does not detect a hard link to the template.
- Known limitation: `dependencies` (or `devDependencies`) written as an
  array instead of an object, for example `["a"]`, is not rejected and
  renders as `0@a`. A valid `package.json` uses an object, so this only
  affects malformed files.

## Example

Given `templates/project-doc.template.md` and running against this repo
itself:

```sh
node bin/claude-doc-sync.js --template templates/project-doc.template.md --repo . --out out.md
```

produces a filled `out.md` with real values pulled from this project's own
`package.json` and git history, and `Not Found` for anything not verifiable
(e.g. `Dependencies`, since this project has none).

## Design

See [`requirements.md`](output/SCRUM-18/01-requirements.md),
[`architecture.md`](output/SCRUM-18/02-architecture.md),
[`design-review.md`](output/SCRUM-18/03-design-review.md), and
[`impl-plan.md`](output/SCRUM-18/04-impl-plan.md)
for the full requirements-through-implementation trail.

## Development

Requires Node.js ≥ 20 (uses the built-in `node:test` runner).

```sh
npm test
```

The tool has no runtime `dependencies`; the runtime code and the unit,
integration and CLI tests rely solely on Node.js built-in modules. There are no
`devDependencies` either.

## Agentic SDLC pipeline (Claude Code)

One command, `/run-pipeline <JIRA-ID>`, runs nine agents on a Jira story. A human approves after every step. Everything the run produces is stored by Jira ID, in step order, in `output/<JIRA-ID>/`.

### Prerequisites

* Claude Code (run `claude` in this folder), Node.js 20+, Git.
* `GITHUB_TOKEN`: a Personal Access Token (an authorization key, repo scope) set as an environment variable. It is never written to a file.
* Atlassian: sign in through the Atlassian MCP when Claude Code asks. No key is stored.

### Running

| Where | Command |
|---|---|
| Claude Code chat | `/run-pipeline SCRUM-18` |
| Command line | `claude "/run-pipeline SCRUM-18"` (through CodeMie: `codemie-claude "/run-pipeline SCRUM-18"`) |
| Backlog (no key) | `/run-pipeline` lists the Jira backlog and asks which story to run |
| Create a story (no chat) | `claude "/create-story SUMMARY='...' DESCRIPTION='...' AC='one \| two' PARENT=SCRUM-17"`; the human approves before Jira is written |
| Unit tests | `npm test` |
| Effective configuration | `npm run config` |
| Quality gate | `npm run verify` |

The command sets its variables first (`STORY`, `PIPELINE_FILE`, `PROFILE_FILE`, `OUTPUT_DIR`, `TOKEN_VAR`), checks the Jira ID, runs a preflight, then launches `master-sdlc`. `/run-pipeline SCRUM-18` gives `STORY=SCRUM-18` and `OUTPUT_DIR=output/SCRUM-18/`.

### Configuration

Nothing is hard-coded in the command or in the agents. Each value has one home:

| What | Where |
|---|---|
| Step order and the approval gate | `.claude/config/pipeline.yml` |
| App facts, commands (`unit`, `build`, ...), folders, authorization notes | `.claude/config/app-profile.yml` |
| Token limits (greater than, less than, matches, ask) | `.claude/config/token-policy.json` |
| Model, tools, skills, instructions, output document, template of one agent | the header of `.claude/agents/<step>.md` |
| Tools one skill needs | `allowed-tools` in `.claude/skills/<skill>/SKILL.md` |
| MCP servers | `.mcp.json` |

Override switches: `TOKEN_SAVER=off`, `TOKEN_SAVER_LOG=off`, `TOKEN_POLICY_FILE=<other policy file>`.

**See the effective values:** `npm run config` prints the step order with each agent's model, tools, skills and output, the commands, the folders, whether `GITHUB_TOKEN` is set (never its value), and every token rule. Run it before a pipeline run.

### Output (by Jira ID)

| Output | Path | Used by |
|---|---|---|
| Jira story as read | `output/<JIRA-ID>/00-jira-story.md` | people (the source) |
| One document per step | `output/<JIRA-ID>/01-requirements.md` ... `08-pr-description.md` | people, reviewers |
| Execution report (index, models, tools, human decisions) | `output/<JIRA-ID>/09-execution-report.md` | people, demo |
| Token table and token-policy events of the run | inside `09-execution-report.md` | people |
| Raw hook logs | `.claude/logs/token-usage.log`, `token-events.log` (git-ignored) | audit |

### Project structure

```
.claude/
  agents/        master-sdlc + step1..step9 + story-creator (runs before the steps) (header: model, tools, skills, output; body: workflow only)
  skills/        4 reusable checklists (allowed-tools: Read)
  rules/         human-in-the-loop, not-found, output-document, pr-ownership
  commands/      run-pipeline (variables: STORY, PIPELINE_FILE, PROFILE_FILE, OUTPUT_DIR, TOKEN_VAR), create-story (variables: SUMMARY, DESCRIPTION, AC, PARENT, TYPE)
  config/        pipeline.yml, app-profile.yml, token-policy.json
  hooks/         before-hook.js (BEFORE: token rules, commit secret check)
                 after-hook.js  (AFTER: token rules, doc-drift warning)
  logs/          token-usage.log, token-events.log (written by the hooks, git-ignored)
  tools/         secret-scan.sh, skills-check.sh, token-table.js, token-policy.js  (helpers, not hooks)
  templates/     one output template per document
  settings.json  hook registration and permissions
.mcp.json        atlassian, github
output/          one folder per Jira ID: all documents of a run, numbered 00 to 09
artifacts/       project evidence: definition, agents, info, workflow, screenshots, links, history
scripts/         effective-config.js, check-doc-counts.js, build.js, deploy-local.js
```

### CI

`.github/workflows/ci.yml` runs `npm test` on Ubuntu and Windows with Node 20 and 22, then `skills-check.sh` and the documented test-count check.

### Quality gates

```bash
npm run verify     # skills-check (every skill and agent header is complete) + test count in the verification report is current
```

Workflow diagram, hooks and risky operations: `artifacts/03-workflow.md` and `artifacts/07-other-evidence.md`. Traceability: `artifacts/history/trace-log.md`.

## Build and deploy
```bash
npm run build         # runs the tests, then creates dist/claude-doc-sync-<version>.tgz and dist/BUILD-INFO.json
npm run deploy:local  # installs the artifact into .deploy/ and smoke-tests the installed CLI
npm run release       # build + deploy:local
```
Gherkin test cases: `features/placeholder-sync.feature`; traceability to automated tests: `artifacts/history/test-cases.md`.
