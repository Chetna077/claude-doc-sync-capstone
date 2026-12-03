---
description: Creates one Jira story from variables typed in the command, after the human approves. Hands control to the story-creator agent.
argument-hint: "SUMMARY='...' DESCRIPTION='...' AC='one | two' PARENT=SCRUM-17"
---

# /create-story SUMMARY=... DESCRIPTION=... AC=... PARENT=...

## 1. Set the variables

Read them from the text typed after the command (`NAME=value` pairs; put a value that has spaces in quotes).

```
SUMMARY      = one line: what the story delivers              (required)
DESCRIPTION  = As a <role> I want <goal> so that <benefit>    (required)
AC           = acceptance criteria, separated by |            (required, at least one)
PARENT       = epic key such as SCRUM-17, or leave out          (optional)
TYPE         = issue type, or leave out                       (optional, default: jira.default_issue_type)
PROFILE_FILE = .claude/config/app-profile.yml                                      # jira.project_key, jira.default_issue_type, output_dir
OUTPUT_DIR   = <output_dir from PROFILE_FILE>/<new key>/      # known only after Jira returns the key
```

## 2. Check the input

- `SUMMARY`, `DESCRIPTION` or `AC` missing: ask the human for it. Never invent a value.
- `PARENT`, when given, must match `<jira.project_key from PROFILE_FILE>-<number>`. If it does not, show the expected format and stop.

## 3. Preflight (all must pass, otherwise stop and list every failure)

- `PROFILE_FILE` exists and has `jira.project_key`, `jira.default_issue_type` and `output_dir`.
- The Atlassian (Jira) connection is active.

## 4. Launch

Launch the `story-creator` agent with the variables above. It asks the human before it creates anything. Nothing is written to Jira without a yes.

## 5. Finish

Print the new key, its URL and the next command: `claude "/run-pipeline <KEY>"`.

## Example

| You type | Result |
|---|---|
| `claude "/create-story SUMMARY='Show last commit author' DESCRIPTION='As a tech lead I want the last commit author shown so that I know who changed the project last' AC='The author comes from real git log output | Not Found is shown when there is no git history' PARENT=SCRUM-17"` | Shows the story, asks, then creates it and prints the key |
| ``/create-story`` with no variables | Asks for the summary, description and acceptance criteria |
| `PARENT=ABC-5` (wrong project) | Stops with the expected format |
