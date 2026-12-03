# Rule: Output document

Every step writes one output document to the path in its own `output:` header, using the `template:` named there when there is one.

**Content.** The first two lines are `Jira: <JIRA-ID> (<jira.site>/browse/<JIRA-ID>)` and `Model: <the model in your agent header>`. The document mentions only the Jira ID and the IDs or URLs related to it (parent issue, branch, commit, pull request, Confluence page), each taken from a real source; any other one is `Not Found`.

**Plain and short.** Write for a reader who has not seen the code: plain words, short sentences, about one page.
- Start with `**In one line:**` and the result.
- Put lists in tables. Put detail in the code, not in the document; name the file once.
- Never copy another document's list; name the document.

**Ending.** Every document ends with two sections:
- `## Tools used`: the tools you called, in one line.
- `## Skills applied`: one line per skill, `skill-name: what it checked and the result`. If a listed skill did not apply, write `skill-name: not applicable because ...`. A document without this section is incomplete; the human checks for it at the approval gate.
