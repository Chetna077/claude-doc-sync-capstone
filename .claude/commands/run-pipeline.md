---
description: Runs the agentic SDLC pipeline on one Jira story, with an approval after every step. Hands control to the master-sdlc agent.
argument-hint: "<JIRA-ID>  (blank = list the Jira backlog and ask)"
---

# /run-pipeline <JIRA-ID>

## 1. Set the variables

```
STORY         = $1, trimmed and upper-cased          # e.g. "scrum-18 " -> SCRUM-18
PIPELINE_FILE = .claude/config/pipeline.yml          # step order and approval gate
PROFILE_FILE  = .claude/config/app-profile.yml       # commands, output_dir, jira.project_key
OUTPUT_DIR    = <output_dir from PROFILE_FILE>/<STORY>/
TOKEN_VAR     = GITHUB_TOKEN                         # only checked for "set", never printed
```

## 2. Check the input

- `STORY` blank: list the open stories of the Jira project (key, title, status, at most 20) and ask which one to run. Stop until the human answers.
- `STORY` must match `<jira.project_key from PROFILE_FILE>-<number>`. If it does not, show the expected format and stop.

## 3. Preflight (all must pass, otherwise stop and list every failure)

- `PIPELINE_FILE` and `PROFILE_FILE` exist, and `PROFILE_FILE` has `jira.project_key` and `output_dir`.
- Environment variable `TOKEN_VAR` is set (check only that it is set; never print its value).
- The Atlassian (Jira) connection is active.

## 4. Launch

Launch the `master-sdlc` agent with `STORY`, `PIPELINE_FILE`, `PROFILE_FILE` and `OUTPUT_DIR`. It runs every step in `PIPELINE_FILE` for `STORY`, in order, writes each document to `OUTPUT_DIR`, and stops for the human's approval after each step. A failed step stops the run; no step is skipped silently.

## 5. Finish

When the last step is approved, print a summary table: step, output file, human decision.

## Example

| You type | STORY | OUTPUT_DIR |
|---|---|---|
| `/run-pipeline SCRUM-18` | `SCRUM-18` | `output/SCRUM-18/` |
| `/run-pipeline scrum-18` | `SCRUM-18` | `output/SCRUM-18/` |
| `claude "/run-pipeline SCRUM-18"` (command line) | `SCRUM-18` | `output/SCRUM-18/` |
| `/run-pipeline` | blank | lists open stories and asks |
| `/run-pipeline ABC-5` (wrong project) | invalid | stops with the expected format |

Prerequisites (`GITHUB_TOKEN`, Atlassian sign-in) are in `README.md`.
