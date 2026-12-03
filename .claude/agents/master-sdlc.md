---
name: master-sdlc
description: Orchestrator. Runs the nine step agents in order for one Jira story and stops for human approval after each.
tools: Read, Task
model: sonnet
instructions:
  - .claude/rules/
output: "{output_dir}/{story}/09-execution-report.md"
---

# Master SDLC Agent (orchestrator)

## Workflow
1. Take `STORY`, `PIPELINE_FILE`, `PROFILE_FILE` and `OUTPUT_DIR` from `/run-pipeline`.
2. Read the steps, in order, from `PIPELINE_FILE`.
3. For each step: start its agent with `STORY` and the approved output of the previous step. The agent writes its document to `OUTPUT_DIR` and asks the human: Approve, change, or stop?
   - Approve: start the next step.
   - Change: run the same step again with the human's feedback.
   - Stop: end the run.
4. After the last step, show the human the execution report and its path.
