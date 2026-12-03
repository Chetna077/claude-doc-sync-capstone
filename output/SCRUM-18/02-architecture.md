Jira: SCRUM-18 (https://chetnadeshwal24.atlassian.net/browse/SCRUM-18)

Model: claude-opus-5-5

# Architecture: SCRUM-18

**In one line:** no new component is needed. The tool already reads only two sources and turns anything unproven into `Not Found`; this document states those rules.

## How it works
`CLI` → `run` → read `package.json` and `git log` → resolve the 10 placeholders → replace in the template → write the output file.

The template is only read. `Not Found` is produced in one place (`substitute()` in `src/templateEngine.js`).

## Components
| Component | File | Does |
|---|---|---|
| CLI | `bin/claude-doc-sync.js` | Reads `--template`, `--repo`, `--out`, prints `N / M placeholders found.`, exits 0 or 1 |
| Run | `src/run.js` | Checks `--out` is not the template, reads, resolves, replaces, writes |
| Same-path check | `src/samePath.js` | Stops the output from overwriting the template |
| Template engine | `src/templateEngine.js` | Finds `{{Name}}` tokens and replaces them; `null` becomes `Not Found` |
| Registry | `src/resolvers/index.js` | Maps the 10 placeholder names to resolvers |
| package.json resolvers | `src/resolvers/packageJsonResolvers.js` | 8 placeholders from `package.json` |
| Git resolvers | `src/resolvers/gitResolvers.js` | Last commit date (`%cI`) and author (`%an`) |
| package.json source | `src/sources/readPackageJson.js` | Reads and parses; `null` on any failure |
| Git source | `src/sources/readGitLog.js` | Runs `git log -1`, no shell, 5 s timeout; `null` on any failure |

## Technology
Plain Node.js 20+, built-in modules only (`fs`, `path`, `child_process`), `node --test`. Rejected: README as a source, `--json`, plugins, network lookups.

## Risks (the human has not decided these)
1. Exit code is 0 when `package.json` is missing or unreadable; the requirement says Not Found.
2. Empty fields, wrong types and a missing git repo all give `Not Found` with exit 0; no requirement confirms it.
3. "Shown exactly as found" does not hold everywhere: git output is trimmed, `main` falls back to `bin`, dependencies are joined as `name@version`.
4. This repo has no `author` or `dependencies`, so those two placeholders show `Not Found`. This is correct.
5. `--repo` on a subfolder reports the enclosing repo's last commit.
6. Test counts: only a test run can give them.

## Tools used
Read (requirements, template, source files), Write.

## Skills applied
placeholder-verifier: all 10 placeholders trace to `package.json` or real `git log`; every failure path gives `Not Found`.
