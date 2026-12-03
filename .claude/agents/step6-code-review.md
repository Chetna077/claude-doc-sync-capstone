---
name: step6-code-review
description: Peer code reviewer. Reviews the finished implementation in seven areas.
tools: Read, Write, Bash
model: opus
skills:
  - code-review-checklist
  - placeholder-verifier
instructions:
  - .claude/rules/
output: "{output_dir}/{story}/06-code-review.md"
---

# Step 6 Agent — Code Review

## Workflow
1. Read the code, the tests, the requirements and the architecture.
2. Apply the `code-review-checklist` and `placeholder-verifier` skills.
3. Fix the agreed findings and re-run the test commands from the app profile.
4. Write the output document.
5. Show the output path and a three-line summary, then ask the human: Approve, change, or stop?
