# 9. End-to-end workflow: how every file works together

Everything below is traced from the real files in this repository. Run used as the example: `claude "/run-pipeline SCRUM-18"`.

## 0. Two layers, do not mix them up

| Layer | What it is | Where |
|---|---|---|
| **The product** | `claude-doc-sync`, a Node.js CLI that fills `{{Placeholder}}` tokens from verified facts | `bin/`, `src/`, `templates/`, `test/`, `features/` |
| **The framework** | The AI pipeline that builds, reviews and verifies the product for one Jira story, with a human approving each step | `.claude/`, `.mcp.json`, `output/`, `artifacts/` |

The framework works on the product. The product never calls the framework.

## 1. What the product does (so you know what the agents are building)

```
bin/claude-doc-sync.js      reads --template, --repo, --out and calls run()
  -> src/run.js             orchestrates one fill
       -> src/sources/readPackageJson.js   reads package.json from disk
       -> src/sources/readGitLog.js        runs real `git log`
       -> src/resolvers/                   decides each placeholder's value, or null
       -> src/templateEngine.js            replaces {{Name}} with the value, or "Not Found"
       -> src/samePath.js                  refuses to overwrite the template
```

Sources only read. Resolvers only decide. The engine only substitutes. `Not Found` is a normal result, not an error.
Tests: `test/` (85 tests). `features/placeholder-sync.feature` holds the same scenarios in plain English.

## 2. Phase A: the command starts the run

File: `.claude/commands/run-pipeline.md`.

1. You type `claude "/run-pipeline SCRUM-18"`. Claude Code finds the command by the file name.
2. **Variables** are set: `STORY` (from `$1`, upper-cased), `PIPELINE_FILE`, `PROFILE_FILE`, `OUTPUT_DIR`, `TOKEN_VAR`.
3. **Input check:** blank `STORY` lists open stories and asks. A key that does not match `<jira.project_key>-<number>` stops the run. `jira.project_key` is read from `app-profile.yml`.
4. **Preflight:** both config files exist, `GITHUB_TOKEN` is set (never printed), the Atlassian connection is active. Any failure stops the run and lists every failure.
5. It launches `master-sdlc`.

Files involved: `run-pipeline.md`, `config/pipeline.yml`, `config/app-profile.yml`, `.mcp.json`, the environment variable `GITHUB_TOKEN`.

## 3. Phase B: the orchestrator

File: `.claude/agents/master-sdlc.md` (tools: `Read`, `Task`).

1. It reads `pipeline.yml` and gets the 9 step names.
2. For each name it starts the matching agent file in `.claude/agents/` with `Task`, passing `STORY`, `OUTPUT_DIR` and the previous approved document.
3. After each step it waits for the human: Approve (next step), Change (rerun with feedback), Stop (end).
4. After step 9 it shows the report and its path.

It has no `Write`, `Bash` or MCP, so it cannot change anything itself.

## 4. Phase C: what happens inside every step (the same loop)

Each step agent's header is a small contract. Example (`step1-requirements.md`):

| Header line | What it does |
|---|---|
| `tools: Read, Write, mcp__atlassian` | The only tools this agent may call |
| `model: sonnet` | The model it runs on |
| `skills: jira-story-readiness` | The checklist it must apply (read from `.claude/skills/`) |
| `instructions: .claude/rules/` | Rules loaded automatically: human-in-the-loop, not-found, output-document, pr-ownership |
| `output: {output_dir}/{story}/01-requirements.md` | Where it writes. The braces are filled from the run variables |
| `template: .claude/templates/requirements.template.md` | The shape of the document |

The loop:

```
1. Agent reads its inputs (previous document, or Jira for step 1)
2. Agent applies its skill(s) (checklist)
3. For EVERY tool call:
     before-hook.js   -> allow | ask the human | block (exit 2)
     the tool runs
     after-hook.js    -> validate, log tokens, warn | block the result
4. Agent fills its template and writes output/SCRUM-18/NN-name.md
5. Agent shows the path and a 3-line summary and asks: Approve, change, or stop?
```

## 5. Phase D: the nine steps in detail

| # | Agent (model) | Reads | Does | Writes | Skills | Outside world |
|---|---|---|---|---|---|---|
| 1 | step1-requirements (sonnet) | Jira story | Saves the story exactly as read, finds missing items, asks the human open questions | `00-jira-story.md`, `01-requirements.md` | jira-story-readiness | **Jira, read** (Atlassian MCP) |
| 2 | step2-architecture (opus) | `01` | Proposes components and data flow; checks each data source is real | `02-architecture.md` | placeholder-verifier | none |
| 3 | step3-design-review (opus) | `01`, `02` | Lists risks with severity; decides each finding with the human; updates the architecture | `03-design-review.md` | placeholder-verifier | none |
| 4 | step4-impl-plan (sonnet) | `02`, `03` | Orders tasks by dependency, flags blocked ones | `04-impl-plan.md` | none | none |
| 5 | step5-implementation (sonnet) | `04`, `src/`, `test/` | Writes code and tests task by task; runs the test command from `app-profile.yml` | code, tests, `05-implementation.md` | placeholder-verifier | local shell, local git |
| 6 | step6-code-review (opus) | code, tests, `01`, `02` | Reviews in 7 areas; fixes agreed findings; re-runs tests | `06-code-review.md` | code-review-checklist, placeholder-verifier | local shell |
| 7 | step7-verification (haiku) | the repo | Runs the real tests and the tool on its own repo; writes `<!-- test-count: N -->` | `07-verification-report.md` | placeholder-verifier | local shell |
| 8 | step8-pr-agent (haiku) | all documents | Drafts the 5-section PR body; after a human yes, opens the PR and comments the link on the Jira story | `08-pr-description.md` | pr-description-writer | **GitHub and Jira, write** (MCP) |
| 9 | step9-output-report (haiku) | all documents, `.claude/logs/token-usage.log` | Builds the token table with `token-table.js`; writes the index report | `09-execution-report.md` | none | none |

**Each step's input is the previous step's approved file.** That is the hand-over. Nothing is passed in memory.

## 6. How it reaches Jira

1. `.mcp.json` declares the `atlassian` server (`https://mcp.atlassian.com/v2/mcp`). You sign in once in the browser (OAuth). No key is stored.
2. Preflight confirms the connection.
3. Only step 1 and step 8 have `mcp__atlassian` in their header, so no other agent can call Jira.
4. **Step 1 (read):** it asks for only the fields it needs (summary, description, acceptance criteria, status, parent), saves them as `00-jira-story.md`, then applies `jira-story-readiness` to list gaps. After this, no other step calls Jira to read. They read the saved file.
5. **Step 8 (write):** a Jira comment is a write. The before hook's `approve_atlassian_write` rule asks the human first. After it runs, `done_atlassian_write` records it. Size limits (`atlassian_comment_too_large`, `atlassian_write_too_large`) can decline an oversized comment.

## 7. How it reaches Git and GitHub

1. `GITHUB_TOKEN` (a Personal Access Token) is read by the `github` server in `.mcp.json`. It is only an environment variable.
2. Local git, steps 5 to 7: `git status`, `git log`, `git diff`, `git branch` are allowed without a prompt (`settings.json`). Everything else on Bash still passes the hooks.
3. **A commit or push** (`git commit`, `push`, `merge`, `rebase`, `reset --hard`, `clean`) matches `approve_git_commit_push`: the human is asked first. On `git commit` the before hook also runs `tools/secret-scan.sh`, which scans the staged diff with the `secret_pattern` from `token-policy.json`. A secret means exit 2 and the commit never runs.
4. **A pull request** (the GitHub MCP tools or `gh pr create`) matches `approve_pull_request_tool` or `approve_pull_request_cli`: the human is asked first.
5. After any of these ran, the `done_*` rules record it in `.claude/logs/token-events.log`.
6. Rule `pr-ownership.md`: the pull request belongs to the developer agent (step 5). When review finds problems, they are fixed on the same branch and pushed to the same PR. No new PR is opened.
7. After a push, GitHub runs `.github/workflows/ci.yml`: tests on Ubuntu and Windows with Node 20 and 22, then `skills-check.sh`, then the documented test-count check.

## 8. The guard layer (always on, around every tool call)

| Guard | File | Effect |
|---|---|---|
| Before hook | `.claude/hooks/before-hook.js` | Blocks a commit with a secret. Asks the human for risky operations. Declines oversized reads, oversized Jira payloads, repeated calls, an exceeded session budget |
| After hook | `.claude/hooks/after-hook.js` | Validates its input. Logs one line per call. Applies the `after` and `done_*` rules. Warns when `src` or `bin` is newer than `output/*.md` |
| Policy | `.claude/config/token-policy.json` | Every limit, the secret pattern and the log folder |
| Engine | `.claude/tools/token-policy.js` | Evaluates the rules for both hooks and keeps the session token total |
| Registration | `.claude/settings.json` | Tells Claude Code to run the two hooks, and which git commands need no prompt |
| Least privilege | the `tools:` line of each agent | The agent cannot call a tool that is not listed |

## 9. Phase E: the end

1. Step 9 sets `FROM_DATE` to today and runs `node .claude/tools/token-table.js .claude/logs/token-usage.log -`. It gets a table of calls and tokens per tool, plus the token-policy events.
2. It writes `09-execution-report.md` from `.claude/templates/execution-report.template.md`: references (Jira, parent issue, repo, branch, commit, PR, Confluence, each from a real source or `Not Found`), a steps table (agent, model, output document, tools, human decision), real test results copied from the verification report, the token table, and open items as counts.
3. The orchestrator shows the report and its path.
4. You can re-check the setup any time with `npm run config` (prints the effective values) and `npm run verify` (skills-check plus the test-count check).

## 10. One file's journey: SCRUM-18

```
run-pipeline.md --STORY=SCRUM-18--> master-sdlc --reads--> pipeline.yml
  --Task--> step1 --MCP--> Jira --> 00-jira-story.md + 01-requirements.md   (human: approve)
  --Task--> step2 reads 01 --> 02-architecture.md                            (human: approve)
  --Task--> step3 reads 01,02 --> 03-design-review.md                        (human: approve)
  --Task--> step4 reads 02,03 --> 04-impl-plan.md                            (human: approve)
  --Task--> step5 reads 04, edits src/ + test/, runs tests --> 05-...md      (human: approve)
  --Task--> step6 reviews code --> 06-code-review.md                         (human: approve)
  --Task--> step7 runs real tests --> 07-verification-report.md              (human: approve)
  --Task--> step8 drafts PR --> 08-pr-description.md                         (human: approve)
                 human yes? --> commit/push/PR/Jira comment (each asks first)
  --Task--> step9 reads logs + documents --> 09-execution-report.md          (human: approve)
```

## 11. Honest limits (say these in the interview)

- In the real SCRUM-18 run, step 8 produced a draft only. The human answered "none" to publishing, so nothing was committed, pushed, opened as a PR or written to Jira. The guards for those actions are built and unit tested, and were shown live for the secret block and the ask prompt.
- Orchestrator flow, the input check and the human gate are followed by the model from instructions. Hooks and tool allowlists are enforced by Claude Code.
- Live runs of `$1` (lower-case input) and the Copilot command-line run are still open.
