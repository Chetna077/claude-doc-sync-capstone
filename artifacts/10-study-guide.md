# 10. Study guide: learn the project one point at a time

How to use this guide: read one lesson, run the "Try it" command yourself, then answer "Check yourself" without looking. Every output below was produced by running the real files in this repository (not written from memory).

Lessons:
1. The product: what is being built
2. What an agent is, and the two tools `Read` and `Task`
3. Orchestrator and sub agents
4. The command, the variables and the config folder
5. Rules, skills and templates: how they attach to an agent
6. MCP: how the framework reaches Jira and GitHub
7. Hooks: the before and after guards (9 experiments)
8. Risky operations and the human gate
9. Hand-over between steps and the real SCRUM-18 run
10. Quality: tests, CI, `npm run verify`
11. Honest limits
12. Interview drill

---

## Lesson 1. The product: what is being built

**Question:** What is `claude-doc-sync`, and what problem does it solve?

**Where this comes from:** The capstone Word document names the use case "Automated Documentation Sync" and mentions `Not Found` in the review and PR sections. It does not describe stale or guessed documents, or `package.json` and `git log`. Those details come from the Jira story SCRUM-18 ("Fill placeholders only from verified repo facts", NFR-1 "No guessing"). The stale-or-guessed explanation below is our own reasoning for why the tool exists.

**Idea:** Documents like "Author: X, test command: Y" go stale or get guessed. This tool fills `{{Placeholder}}` tokens in a Markdown template using only facts it can prove from `package.json` and real `git log`. Anything it cannot prove becomes the text `Not Found`.

**How the code is split** (`src/`):

| File | One job |
|---|---|
| `bin/claude-doc-sync.js` | Reads `--template`, `--repo`, `--out` and calls `run()` |
| `src/run.js` | Controls one fill: refuse if out equals template, read, resolve, substitute, write |
| `src/sources/readPackageJson.js` | Reads `package.json` from disk. Reads only |
| `src/sources/readGitLog.js` | Runs `git log -1`. Returns `null` on any failure |
| `src/resolvers/` | Decides the value of each placeholder, or `null` |
| `src/templateEngine.js` | Replaces `{{Name}}` with the value, or `Not Found` for `null` |
| `src/samePath.js` | Compares real paths so the template is never overwritten |

Rule of thumb: sources read, resolvers decide, the engine substitutes. This split is why each part can be unit tested alone.

**Experiments (run on this repo):**

| # | Situation | Result |
|---|---|---|
| 10 | Empty folder (no `package.json`, no git) | `0 / 10 placeholders found.`, exit code 0, every value `Not Found` |
| 11 | `--out` is the same file as `--template` | `Error: --out must not be the same path as --template`, exit 1, template unchanged |
| 12 | `package.json` contains invalid JSON | `0 / 10 placeholders found.`, exit 0, no crash |
| 13 | `package.json` has a name and license, no author | `2 / 10 found`: name and license filled, `Author: Not Found`, git values `Not Found` |

**What this teaches:** `Not Found` is a normal answer, not an error. The program only stops (exit 1) when the input itself is unusable (the out-equals-template case).

**Try it:** `node bin/claude-doc-sync.js --template templates/project-doc.template.md --repo . --out out.md`

**Check yourself:**
- Why does an empty folder exit with 0 and not an error?
- Which file would you open to see where `{{Author}}` comes from? (`src/resolvers/packageJsonResolvers.js`)

---

## Lesson 2. What an agent is, and the two tools `Read` and `Task`

**Question:** What is an "agent" in this project? Is it code?

**Idea:** An agent is a Markdown file in `.claude/agents/`. The top part (between `---`) is a header that Claude Code reads. The bottom part is instructions in plain English. It is not a program. Real code runs only when an agent uses a tool.

**Reading a header** (`step1-requirements.md`):

| Header line | Meaning |
|---|---|
| `name`, `description` | Identity and one-line purpose |
| `tools: Read, Write, mcp__atlassian` | The only tools this agent may call |
| `model: sonnet` | Which model runs it |
| `skills: jira-story-readiness` | Checklist it must apply |
| `instructions: .claude/rules/` | Rules loaded automatically |
| `output: {output_dir}/{story}/01-requirements.md` | Where it writes. `{...}` are filled from the run variables |
| `template: ...requirements.template.md` | Shape of the document |

**The two tools of the orchestrator:**
- `Read` opens a file and returns its content. It reads files, not terminal input. It is read-only.
- `Task` starts another agent (a sub agent) with its own fresh context, model and tools. (Newer Claude Code versions may call this tool `Agent`; check the name in your version.)

**Why least privilege:** the orchestrator has no `Write`, `Bash` or MCP, so it can plan and delegate but cannot change anything itself.

**Try it:** `npm run config` prints every step's model, tools and skills from the real headers.

**Check yourself:** Why does step 2 have only `Read, Write` but step 5 has `Bash` as well?

---

## Lesson 3. Orchestrator and sub agents

**Question:** Why not one agent doing everything?

| Problem with one agent | How the design answers it |
|---|---|
| The conversation grows, tokens and cost grow, quality drops | Each sub agent starts with a fresh context |
| One agent would hold every permission | Each step has only the tools it needs |
| The author would review their own work | Implementation (5), review (6) and verification (7) are different agents and models |
| It could run ahead without asking | The orchestrator starts step N+1 only after the human approves step N |
| Changing the flow means editing a prompt | The order lives in `.claude/config/pipeline.yml` |

**What the orchestrator does** (`master-sdlc.md`): reads `pipeline.yml`, starts each step with `Task`, hands over `STORY` and the previous approved document, waits for Approve, Change or Stop, and at the end shows the report.

**The 9 steps and their models:**

| # | Step | Model | Why that model |
|---|---|---|---|
| 1 | requirements | sonnet | Reading and questioning |
| 2 | architecture | opus | Design thinking |
| 3 | design review | opus | Critical review |
| 4 | plan | sonnet | Ordering tasks |
| 5 | implementation | sonnet | Writing code |
| 6 | code review | opus | Critical review |
| 7 | verification | haiku | Running and reporting |
| 8 | PR | haiku | Writing text |
| 9 | report | haiku | Gathering and formatting |

**Check yourself:** What does the orchestrator do if you answer "Change"?

---

## Lesson 4. The command, the variables and the config folder

**Question:** What happens when you type `/run-pipeline SCRUM-18`, and where do the values come from?

**The command file** (`.claude/commands/run-pipeline.md`) is a set of instructions that Claude follows. It does five things in order:
1. Sets variables: `STORY` (first argument, upper-cased), `PIPELINE_FILE`, `PROFILE_FILE`, `OUTPUT_DIR`, `TOKEN_VAR`.
2. Checks the input: blank means list the backlog; a key that does not match `<jira.project_key>-<number>` stops the run.
3. Preflight: config files exist, `GITHUB_TOKEN` is set (never printed), Jira is connected.
4. Launches `master-sdlc`.
5. Prints a summary table at the end.

**The config folder** holds every value that can change:

| File | Question it answers |
|---|---|
| `pipeline.yml` | What runs, and in what order? Plus the approval gate sentence |
| `app-profile.yml` | What are this project's commands, folders (`output_dir`, `source_dirs`), Jira project key and repo? |
| `token-policy.json` | What are the limits, the secret pattern and the log folder? |

**`run-pipeline.md` versus `pipeline.yml`:** the command is the ignition (starts and checks), the YAML is the route (the list of steps).

**Honest note:** the input check is a written instruction that the model follows, not a regex in code. A hook or script would make it strict.

**Check yourself:** Where would you change the Jira project key? (`app-profile.yml`, `jira.project_key`)

---

## Lesson 5. Rules, skills and templates

**Question:** How do rules, skills and templates differ, and how does an agent get them?

| | Rules | Skills | Templates |
|---|---|---|---|
| Folder | `.claude/rules/` | `.claude/skills/<name>/SKILL.md` | `.claude/templates/` |
| Nature | Always-on laws | A checklist for one job | The shape of an output document |
| How attached | `instructions: .claude/rules/` in the header (all rules load) | `skills:` list in the header | `template:` line in the header |
| Can run code? | No | No (`allowed-tools: Read`) | No |

**The 4 rules:** `human-in-the-loop` (stop and ask after each step; never commit, push, open a PR or write to Jira without a yes), `not-found` (untraceable value is `Not Found`), `output-document` (first lines are Jira and Model; plain and short; ends with Tools used and Skills applied), `pr-ownership` (the developer agent owns the PR and fixes review findings on the same PR).

**The 4 skills and where they are used:**

| Skill | Steps |
|---|---|
| jira-story-readiness | 1 |
| placeholder-verifier | 2, 3, 5, 6, 7 |
| code-review-checklist | 6 |
| pr-description-writer | 8 |

Steps 4 and 9 use no skill. Templates exist for steps 1, 2, 3, 4, 8 and 9. Steps 5, 6 and 7 have no `template:` line.

**`placeholder-verifier` in one example:** someone proposes `{{Author}} = Chetna`. The skill asks "which exact source gives this?". `package.json` has no author, so the value is rejected and becomes `Not Found`. It is the checklist form of the `not-found` rule.

**Check yourself:** Which steps have no skill? Which steps have no template? (No skill: steps 4 and 9. No template: steps 5, 6 and 7.)

---

## Lesson 6. MCP: how the framework reaches Jira and GitHub

**Question:** How does an agent read a Jira story if agents are only Markdown?

**Idea:** MCP (Model Context Protocol) lets an agent use an outside system as a tool. `.mcp.json` declares two servers:

| Server | Used by | Sign-in |
|---|---|---|
| `atlassian` | Step 1 (read the story), step 8 (comment) | OAuth in the browser; no key stored |
| `github` | Step 8 (pull request) | `GITHUB_TOKEN` environment variable |

`settings.json` has `enableAllProjectMcpServers: true`, so the project's servers can start.

**The path of a Jira read:** step 1's header lists `mcp__atlassian` → Claude Code starts the server → the agent calls `getJiraIssue` for `SCRUM-18` → Jira returns summary, description, status, parent → it comes back as a normal tool result. The before hook sees it first; the after hook sees the result.

**What happened in the real SCRUM-18 run:** 1 `searchJiraIssuesUsingJql` call and 1 `getJiraIssue` call. The skill `jira-story-readiness` found gaps and produced 7 clarifying questions marked `[pending]`; the human answered all 7. `Not Found` appears only for values with no source (assignee, Confluence page, exit code for a missing `package.json`).

**Why only steps 1 and 8:** least privilege. No other agent can call Jira.

**Check yourself:** Why do later steps read `01-requirements.md` and not Jira again?

---

## Lesson 7. Hooks: the before and after guards

**Question:** Why hooks, if agents already have instructions?

**Idea:** An instruction is a request the model can forget. A hook is a script that Claude Code runs by itself, so the model cannot skip it. Use hooks for guarantees.

**Wiring** (`.claude/settings.json`): `PreToolUse` runs `before-hook.js`; `PostToolUse` runs `after-hook.js`. They fire on every tool call, not once per run. Limits live in `token-policy.json`; the engine is `.claude/tools/token-policy.js`.

**Before hook can:** block (exit 2), ask the human (JSON `permissionDecision: ask`), or warn.
**After hook can:** warn, or tell the agent to discard the result (`decision: block`). It cannot undo a tool that already ran, and it never edits a result.

**Nine real experiments** (inputs sent to the hook files directly):

| # | Input | Output | Lesson |
|---|---|---|---|
| 1 | `git commit` with a fake token staged | `Declined (secret check) ... exit code: 2` | Secrets cannot be committed |
| 2 | Clean `git commit` | `permissionDecision: ask` (approve_git_commit_push) | Human approval for history changes |
| 3 | Jira comment tool | `permissionDecision: ask` (approve_atlassian_write) | Human approval for Jira writes |
| 4 | Read `package-lock.json` | Declined (lockfiles): use Grep instead | Saves tokens |
| 5 | Jira comment of about 1,000 tokens | Declined (limit 500) | Comments stay short |
| 6 | Normal `Read` with a limit | No output, exit 0 | Harmless calls pass silently |
| 7 | After hook, empty result | `empty_result (warn)` | Tells the agent not to repeat |
| 8 | After hook, 15,000-token result | `tool_result_large (warn)` and `{"decision":"block"}` for `tool_result_huge` | Huge results are discarded |
| 9 | After hook, garbage input | Silent, exit 0 | The hook never breaks the agent |

**Real evidence from the SCRUM-18 run** (`token-events.log`): `duplicate_call` declined 8 times, `tool_result_huge` declined 3 times, `tool_result_large` warned 11 times.

**Why before and after both:** before prevents, after records and validates. A risky operation uses both: `approve_*` (before, ask) and `done_*` (after, record).

**Check yourself:** Which hook can stop a commit with a secret? Which one writes `token-usage.log`?

---

## Lesson 8. Risky operations and the human gate

Two layers protect every risky action.

| Layer | What it controls | Enforced by |
|---|---|---|
| Human gate | The flow: no step starts before the previous one is approved | Orchestrator following its instructions (soft) |
| Hooks | Single actions: commit, push, PR, Jira write, delete, secrets, size limits | Claude Code running the scripts (hard) |

**The five `approve_*` rules** (all `ask`): Jira or Confluence write, `git commit/push/merge/rebase/reset --hard/clean`, GitHub pull request tool, `gh pr create/merge/edit`, destructive commands (`rm -r`, `Remove-Item`, `del /`). Each has a matching `done_*` rule in the after hook that records it.

**Allowed without asking** (`settings.json`): only `git status`, `git log`, `git diff`, `git branch`.

**Check yourself:** In the real SCRUM-18 run, was anything committed, pushed, opened as a PR or written to Jira? (No. The human answered "none" to publishing.)

---

## Lesson 9. Hand-over between steps and the real SCRUM-18 run

**Idea:** steps do not share a conversation. They share files in `output/<JIRA-ID>/`. Each step reads the previous approved file and writes its own.

| Step | Wrote | Real result in the SCRUM-18 run |
|---|---|---|
| 1 | `01-requirements.md` | 7 questions answered, FR-1 to FR-4, NFR-1 to NFR-3 |
| 2 | `02-architecture.md` | Components and data flow |
| 3 | `03-design-review.md` | 16 findings, all `[pending]`, 1 High |
| 4 | `04-impl-plan.md` | 13 tasks blocked on human decisions |
| 5 | `05-implementation.md` | 3 new tests |
| 6 | `06-code-review.md` | 8 Low findings, none applied |
| 7 | `07-verification-report.md` | 154 tests run, 153 pass, 1 skipped; later 85 after the edge tests were removed |
| 8 | `08-pr-description.md` | Draft only |
| 9 | `09-execution-report.md` | 189 tool calls, about 189,607 tokens |

Every document starts with `Jira: SCRUM-18 (url)` and `Model: ...` and ends with `Tools used` and `Skills applied` (rule `output-document`).

**Note:** that run predates the rule that saves the story as `00-jira-story.md`, so `output/SCRUM-18/` starts at `01`.

**Check yourself:** Where do the token numbers in step 9 come from? (`.claude/logs/token-usage.log`, built into a table by `token-table.js`.)

---

## Lesson 10. Quality: tests, CI and verify

| Item | What it does |
|---|---|
| `npm test` | Runs `node --test`: 85 tests in `test/unit`, `integration`, `cli`, `hooks` |
| `features/placeholder-sync.feature` | 7 Gherkin scenarios in plain English |
| `npm run config` | Prints the effective settings (never secret values) |
| `npm run verify` | `skills-check.sh` (every skill and agent header complete) plus `check-doc-counts.js latest` (the test count in the verification report is current) |
| `.github/workflows/ci.yml` | On push: tests on Ubuntu and Windows, Node 20 and 22, then skills-check and the count check |
| `npm run build`, `deploy:local` | Test, pack a tarball into `dist/`, install it into `.deploy/` and smoke-test |
| `.gitattributes` | `*.sh` always LF so shell scripts work on Windows checkouts |

---

## Lesson 11. Honest limits

- Orchestrator flow, the input check and the human gate are followed by the model from instructions. Hooks and tool allowlists are enforced by Claude Code.
- In the real SCRUM-18 run nothing was committed, pushed, opened as a PR or written to Jira. The guards for those actions are built and unit tested, and the secret block and the ask prompt were shown live.
- `$1` upper-casing and the Copilot command-line run have not been run live.
- Hooks see tool calls only. They cannot judge what the model says.

---

## Lesson 12. Interview drill

| Question | Short answer |
|---|---|
| What is your project? | An AI-agent pipeline that takes one Jira story through 9 steps, with human approval each step, building a tool that fills documents only from verified facts. |
| What is the orchestrator? | `master-sdlc`: reads `pipeline.yml`, starts sub agents with `Task`, waits for approval. Tools: `Read, Task`. |
| Why sub agents? | Fresh context, own tools and model, separate duties. |
| What is a skill? | A checklist an agent reads. It runs nothing. |
| How is it not hard-coded? | Order, commands, folders and limits are in three config files. |
| How does it reach Jira? | Atlassian MCP, browser sign-in. Only steps 1 and 8 have the tool. |
| Why hooks? | They are enforced by the runtime; instructions are not. |
| Before vs after hook? | Before prevents (block, ask). After records and validates (warn, discard result). |
| What stops a secret commit? | The before hook runs `secret-scan.sh` on `git commit` and exits 2. |
| Did it publish a PR? | Not in the SCRUM-18 run. The guards exist and are tested. |
| What is `Not Found`? | The honest answer when a value has no source. It is a normal result. |
| What would you improve? | Make the input check a hook or script, and run a full publish live. |
