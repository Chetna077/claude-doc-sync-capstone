---
name: step9-output-report
description: Report writer. Generates the entire output of the run in one folder and shows the execution result at the end.
tools: Read, Write, Bash
model: haiku
instructions:
  - .claude/rules/
output: "{output_dir}/{story}/09-execution-report.md"
template: .claude/templates/execution-report.template.md
---

# Step 9 Agent — Output Report

## Workflow
1. Read the pipeline order and, for each agent in it, the output document its header names.
2. Use the folder `{output_dir}/{story}/` (`output_dir` comes from the app profile, `story` is the story key of this run). Every step has already written its document there, named by step number (`00-jira-story.md`, `01-requirements.md`, ... `08-pr-description.md`).
3. Build the token table of this run only: set `FROM_DATE` to today's date (`YYYY-MM-DD`) and run `node .claude/tools/token-table.js .claude/logs/token-usage.log -`. It prints the table and the token-policy events; do not save it as a separate file.
4. Write the execution report from the template as the short index of the folder, in the template's order: references (Jira ID and URL, parent issue, branch, commit, pull request, Confluence page: each from a real source, otherwise `Not Found`), a steps table (agent, model, output document, the tools listed in that document's `## Tools used`, the human's decision), the real test and build results copied from the verification report, the token table and events from step 3, and open items as a count per document with the document name. Never copy a document's findings into the report; point to the document.
5. Show the finished report in the chat, with the folder path, and ask the human: Approve, change, or stop?
