# 11. Run evidence: proof that the pipeline really ran

Command used: `claude "/run-pipeline SCRUM-18"` in this repository.

| Fact | Value |
|---|---|
| Story | SCRUM-18 (parent SCRUM-17), https://chetnadeshwal24.atlassian.net/browse/SCRUM-18 |
| Date and time | 2026-11-16, first tool call 14:20 UTC, last 15:23 UTC (about 63 minutes) |
| Steps run | 9 of 9, each approved by the human |
| Tool calls | 189, about 189,607 tokens (estimates, characters / 4) |
| Hook events | 22: `duplicate_call` declined 8, `tool_result_huge` declined 3, `tool_result_large` warned 11 |
| Tests at the time of the run | 154 run, 153 pass, 1 skipped (now 85 after the `.edge` tests were removed) |
| Published | Nothing: no commit, push, pull request or Jira write. The human answered "none" to publishing |

## Where each proof is

| Proof | File | What it shows |
|---|---|---|
| The nine step documents | `output/SCRUM-18/01-requirements.md` to `08-pr-description.md` | What each step produced |
| Steps, models, tools and the human's decision per step | `output/SCRUM-18/09-execution-report.md` (Steps table) | Every step was approved |
| Every tool call of the run | `artifacts/run-evidence/SCRUM-18-token-usage.log` (189 lines, copied from the hook log) | The run happened, call by call, with time stamps |
| Every hook decision of the run | `artifacts/run-evidence/SCRUM-18-token-events.log` (22 lines) | The before and after hooks acted |
| Test and tool results | `output/SCRUM-18/07-verification-report.md` | Real test output and the tool run on its own repository |
| Repository, pull request #2, CI | `artifacts/05-links.md` | Source and CI on GitHub |
| Screenshots | `artifacts/04-screenshots/` (list of what to capture is in its README) | Visual proof |

## What to say honestly

- The nine documents were rewritten on 2026-11-24 into the plain format (short, tables, Jira line first). Their content is from the 2026-11-16 run. The raw logs above were copied unchanged.
- `00-jira-story.md` is not in `output/SCRUM-18/`, because the rule that saves the story as a file was added after this run.
- The story-creation command `/create-story` was run live (see below).

## Story creation: `/create-story`

| Fact | Value |
|---|---|
| Result | SCRUM-22 created in Jira (Task, parent SCRUM-17), 2026-12-03 15:54 IST |
| Input | Variables only (SUMMARY, DESCRIPTION, AC, PARENT); type from `jira.default_issue_type` |
| Human gate | `approve_atlassian_write` asked the human before the Jira write; `done_atlassian_write` recorded it after |
| Record | `output/SCRUM-22/00-jira-story.md` |
| Logs | Same files as the pipeline run below (they start at 15:20 IST with the story creation) |

## After every new run

1. Keep `output/<JIRA-ID>/` (it is the result).
2. Copy that run's lines from `.claude/logs/` into `artifacts/run-evidence/<JIRA-ID>-*.log`:
   `grep "^<YYYY-MM-DD>" .claude/logs/token-usage.log > artifacts/run-evidence/<JIRA-ID>-token-usage.log`
3. Add the screenshots listed in `artifacts/04-screenshots/README.md`.

## Second run: `/run-pipeline SCRUM-22` (story created by `/create-story`)

| Fact | Value |
|---|---|
| Story | SCRUM-22 (parent SCRUM-17) |
| Date | 2026-12-03, 15:54 to 17:32 IST |
| Steps run | 9 of 9, each approved by the human in chat |
| Documents | `output/SCRUM-22/00` to `09` |
| Tool calls | 210 (story creation and pipeline), `artifacts/run-evidence/SCRUM-22-token-usage.log` |
| Hook events | 10, `artifacts/run-evidence/SCRUM-22-token-events.log`: 1 `approve_atlassian_write` ask, 1 `done_atlassian_write` warn, 7 `duplicate_call` declines, 1 `tool_result_large` warn |
| Tests | 90 run, 89 pass, 0 fail, 1 skipped; `npm run verify` OK |
| Published | Commit 462a327, pushed; pull request #4; Jira comment on SCRUM-22 (each approved by the human) |

What the live run found: the `duplicate_call` limit (2, then 8) counted reads for the whole session, so it blocked steps 3 and 7. The limit is now 30 in `token-policy.json`. Fixed as data, not code.
