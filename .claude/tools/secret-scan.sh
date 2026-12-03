#!/usr/bin/env bash
# HELPER (not a hook)
# WHEN: Called by hooks/before-hook.js and by the tests.
# DOES: Scans the staged changes for keys, tokens and private keys.
# ----
# Scans staged changes for patterns that look like accidentally-committed
# secrets (API keys, tokens, private keys). This project makes no network
# calls and has no credentials of its own, so any match here is almost
# certainly something that should never be committed.
set -euo pipefail

# The pattern lives in .claude/config/token-policy.json ("secret_pattern"), never here.
PATTERN=$(node -e "process.stdout.write(require(process.argv[1]).secret_pattern)" "$(cd "$(dirname "$0")/../config" && pwd)/token-policy.json")

MATCHES=$(git diff --cached -U0 | grep -P "$PATTERN" || true)

if [ -n "$MATCHES" ]; then
  echo "secret-scan: possible secret found in staged changes:"
  echo "$MATCHES"
  echo "Commit blocked. Remove the secret before committing."
  exit 1
fi

echo "secret-scan: no secret patterns found."
exit 0
