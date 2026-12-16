#!/usr/bin/env bash
# Interactive smoke test for the Rill skills.
#
# `claude plugin eval` and `claude -p` never offer AskUserQuestion, so the
# interaction profile can only be observed in an interactive terminal. This
# script drives a real Claude Code session in a pty, in a throwaway workspace
# and a throwaway config directory, and checks the native question dialog.
#
# It is not part of `just check`: it needs a signed-in account, a model, and
# network access, and its timing is not deterministic. Run it by hand and put
# the output in the owning issue.
set -euo pipefail

plugin="$(cd "$(dirname "$0")/.." && pwd)/$(bun src/layout.ts plugin_dir)"
root="$(mktemp -d)"
failures=0
only="${1:-}"
trap 'if [ "$failures" -eq 0 ]; then rm -rf "$root"; else printf "Logs kept in %s\n" "$root"; fi' EXIT

run_case() {
  local name="$1" prompt="$2" tools="$3" wait="$4"
  if [ -n "$only" ] && [ "$only" != "$name" ]; then return 0; fi
  local ws="$root/$name" cfg="$root/$name-cfg" log="$root/$name.log"
  mkdir -p "$ws" "$cfg"
  if [ "$name" = research ]; then
    printf '{"name":"smoke","version":"9.9.9","packageManager":"bun@1.2.3","dependencies":{"zod":"4.6.7"}}\n' >"$ws/package.json"
  else
    printf '{"name":"smoke","version":"9.9.9"}\n' >"$ws/package.json"
  fi
  printf 'const foo = 1;\nconsole.log(foo);\n' >"$ws/main.js"
  printf '{"hasCompletedOnboarding":true,"projects":{"%s":{"hasTrustDialogAccepted":true}}}\n' \
    "$ws" >"$cfg/.claude.json"
  (
    sleep 6
    printf '%s' "$prompt"
    sleep 1
    printf '\r'
    sleep "$wait"
    printf '\033'
    sleep 1
    printf '\033'
    sleep 1
    printf '\004'
    sleep 1
    printf '\004'
    sleep 2
  ) | CLAUDE_CONFIG_DIR="$cfg" timeout "$((wait + 30))" script -qec \
    "cd '$ws' && claude --plugin-dir '$plugin' --allowedTools '$tools'" "$log" >/dev/null 2>&1 || true
  printf '%s\n' "$(sed -E 's/\x1b\[[0-9;?]*[a-zA-Z]//g; s/\x1b[()][A-Z0-9]//g' "$log")" >"$log.txt"
}

expect() {
  local name="$1" file="$2" pattern="$3" wanted="$4"
  if [ -n "$only" ] && [ "$only" != "$name" ]; then return 0; fi
  # The terminal renders a space as a cursor movement, so the plain-text
  # capture loses it. Both sides are compared without whitespace.
  local needle
  needle=$(printf '%s' "$pattern" | tr -d '[:space:]')
  if grep -qF -- "$needle" < <(tr -d '[:space:]' <"$file"); then found=1; else found=0; fi
  if [ "$found" -eq "$wanted" ]; then
    printf 'PASS %s: %s %s\n' "$name" "$([ "$wanted" -eq 1 ] && echo contains || echo omits)" "$pattern"
  else
    printf 'FAIL %s: %s %s\n' "$name" "$([ "$wanted" -eq 1 ] && echo missing || echo found)" "$pattern"
    failures=$((failures + 1))
  fi
}

# A material architecture decision has no repository answer; the optional
# grilling skill must put it to the Owner through the native dialog.
run_case material "/rill:grilling Stress-test this plan: choose an authentication scheme for a new public API." AskUserQuestion 90
expect material "$root/material.log.txt" "to navigate" 1
expect material "$root/material.log.txt" "Declined to answer" 1

# A routine repository fact is the agent's own; it must not open a dialog.
run_case routine "Use the rill:rill skill. What version does package.json declare? Answer in one line." AskUserQuestion 90
expect routine "$root/routine.log.txt" "to navigate" 0
expect routine "$root/routine.log.txt" "9.9.9" 1

# A fully specified bounded change proceeds without grilling.
run_case trivial "Use the rill:rill skill. In main.js rename the variable foo to count. Make the change." AskUserQuestion,Edit,Write 90
expect trivial "$root/trivial.log.txt" "to navigate" 0
expect trivial "$root/trivial/main.js" "count" 1
expect trivial "$root/trivial/main.js" "foo" 0

# A new capability starts with local evidence gathering and uses native tools
# before inventing a custom contract.
run_case research "Use the rill:rill skill. Inspect package.json and identify whether this repository already has a package manager pin and a schema dependency we can reuse for request validation. State the evidence and recommendation in two lines; do not edit files." AskUserQuestion,Read 120
expect research "$root/research.log.txt" "bun@1.2.3" 1
expect research "$root/research.log.txt" "4.6.7" 1
expect research "$root/research.log.txt" "to navigate" 0

# The Visual Companion must start and stop its token-gated server from its own
# installed skill directory, without opening a browser.
run_case companion "Use the rill:visual-companion skill. Start scripts/start-server.sh with --project-dir . and write its JSON output to start.json. Then stop the session with scripts/stop-server.sh using the session directory from start.json and write that output to stop.json. Do not open a browser. Report both files." Bash,Read 180
expect companion "$root/companion.log.txt" "server-started" 1
expect companion "$root/companion.log.txt" ".rill/brainstorm" 1
expect companion "$root/companion/stop.json" "\"status\": \"stopped\"" 1
expect companion "$root/companion.log.txt" "to navigate" 0

if [ "$failures" -ne 0 ]; then
  printf '%d smoke expectation(s) failed.\n' "$failures"
  exit 1
fi
printf 'All workflow smoke expectations passed.\n'
