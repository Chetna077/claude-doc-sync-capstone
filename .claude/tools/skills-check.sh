#!/usr/bin/env bash
# HELPER (not a hook)
# WHEN: Run by the tests and by CI (.github/workflows/ci.yml).
# DOES: Checks that every skill and agent header is complete and that every listed skill exists.
# ----
# Proves skills and agents are wired from their frontmatter (nothing is hard-coded):
#  - every skill has name, description and allowed-tools;
#  - every agent has tools and model, and every skill listed under its `skills:` exists.
lf() { tr -d '\r' < "$1"; }
ROOT="${1:-.claude}"; SK="$ROOT/skills"; AG="$ROOT/agents"; fail=0
for d in "$SK"/*/; do
  n=$(basename "$d"); f="$d/SKILL.md"
  [ -f "$f" ] || { echo "FAIL: $n has no SKILL.md"; fail=1; continue; }
  lf "$f" | grep -q "^name: $n$" && lf "$f" | grep -q '^description: ' || { echo "FAIL: $n frontmatter invalid"; fail=1; }
  lf "$f" | grep -q '^allowed-tools: ' || { echo "FAIL: $n has no allowed-tools"; fail=1; }
done
used=""
for a in "$AG"/*; do
  lf "$a" | grep -q '^tools: ' && lf "$a" | grep -q '^model: ' || { echo "FAIL: $(basename "$a") needs tools and model in its frontmatter"; fail=1; }
  lf "$a" | grep -q '^output: ' && lf "$a" | grep -q '^instructions:' || { echo "FAIL: $(basename "$a") needs instructions and output in its frontmatter"; fail=1; }
  for s in $(lf "$a" | awk '/^---$/{c++; next} c==1 && /^skills:/{k=1; next} c==1 && k && /^  - /{print $2; next} c==1 && k && !/^  - /{k=0}'); do
    used="$used $s"
    [ -f "$SK/$s/SKILL.md" ] || { echo "FAIL: $(basename "$a") lists missing skill $s"; fail=1; }
  done
done
for d in "$SK"/*/; do n=$(basename "$d"); case " $used " in *" $n "*) ;; *) echo "WARN: skill $n is not used by any agent";; esac; done
[ $fail -eq 0 ] && echo "skills-check: OK ($(ls "$SK" | wc -l) skills, all listed skills exist)"
exit $fail
