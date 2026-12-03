Jira: <JIRA-ID> (<jira.site>/browse/<JIRA-ID>)

Model: <model from the agent header>

# <JIRA-ID>: <title>

**Status:** <draft or opened, with the pull request URL when it exists>

## Summary
<two or three sentences: what was built and why>

## Changes made
| File | Change |
|---|---|
| <path> | <what and why> |

## Test evidence
<real result of commands.test from app-profile.yml>

## Known limitations
- <anything Not Found, undecided or out of scope, with the document that lists it>

## Changelog entry
<one line>

## Reviewer checklist
- [ ] the `commands.test` command from app-profile.yml passes
- [ ] No secrets in the diff
- [ ] `output/<JIRA-ID>/` matches the code

## Tools used
<tool names, one line>

## Skills applied
<skill: what it checked and the result>
