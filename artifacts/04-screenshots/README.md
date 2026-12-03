# 4. Screenshots: pass results and human approval

Save the screenshots in this folder with these names.

| File | What it proves | What to capture |
|---|---|---|
| 01-run-pipeline.png | The pipeline was started | Terminal: `/run-pipeline SCRUM-18` |
| 02-human-approval.png | A human approved a step | Terminal: an "Approve, change, or stop?" prompt and your `approve` |
| 03-human-approval-steps.png | Every step was approved | `output/SCRUM-18/09-execution-report.md`: the Steps table, "Human decision" column |
| 04-tests-pass.png | Tests pass | Terminal: `npm test` ending with `pass 85`, `fail 0` |
| 05-verify-pass.png | The quality gate passes | Terminal: `npm run verify` |
| 06-output-folder.png | Results are stored by Jira ID | VS Code: `output/SCRUM-18/` with files 01 to 09 |
| 07-token-events.png | The hooks acted | `09-execution-report.md`: the token-policy events |
| 08-github-pr.png | Repo and pull request | Browser: repo and pull request #2 |
