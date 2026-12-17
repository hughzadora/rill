# Claude Code adapter

- Start with `/rill:rill` from the native command menu. Follow the
  [root Skill's triggers](../skills/rill/SKILL.md#skill-routing). Invoke the
  matching installed Skill through `Skill` by its registered name, for example
  `rill:rebuild`. Never call the active Skill recursively or load all Skills.
  Respect `disable-model-invocation`: only the user can run `/rill:grilling`
  for a requested stress test. If a Skill is missing or denied, report that
  limit; reading its file is not invocation. Use upstream pstack skills from
  their own installation when present; Rill does not bundle them.
- Use the native `AskUserQuestion` interface for every necessary Owner input,
  decision, or authorization. Do not ask in conversational text or end a
  development turn to wait for an answer. Present 2–4 clear options per
  question, put the recommendation first marked `(Recommended)`, and state each
  consequence. Resume in the same session when the answer arrives. If the tool
  is unavailable, report the exact blocker and pause only dependent work; never
  infer a choice or consent.
- Keep one host-native task aligned with each active GitHub issue and show
  meaningful progress. Reconcile it at delivery; the issue and PR remain the
  durable record.
- Before classifying an operation as blocked, inspect the actual session's
  registered tools, effective native permissions, GitHub authorization, required
  checks, and ruleset. Distinguish an observed native denial or authorization
  failure from an Advisor statement or other advisory text; advisory text alone
  does not establish a prohibition. Restricted builder and reviewer fixtures
  deliberately lack delivery authority and do not define permissions for the
  assigned end-to-end Delivery Agent. The foreground primary coordinator owns
  routine PR squash merges, release verification and cleanup. Background
  implementers and reviewers return the PR number, exact full head SHA, review
  evidence, findings and cleanup ownership; they do not merge. Preserve
  `--match-head-commit` for stale-head protection. If a genuine higher-priority
  restriction, native permission denial, or GitHub rejection blocks the foreground
  merge, preserve the exact command, tool result, and relevant permission/check
  evidence; retain the reviewed PR and report the exact blocker, without
  delegation around that boundary.
- Before every Owner-facing completion claim, use the configured native Advisor
  for genuine independent review of the actual result, exact candidate, checks,
  outstanding work and cleanup. Resolve blocking findings and obtain a new review
  after material corrections. If Advisor is unavailable or fails, report the
  exact blocker, diagnose and retry safely; do not substitute self-review or
  claim completion. This review is separate from issue-specific review,
  Architect parent acceptance and Owner product acceptance.
- For consequential work, start a fresh session with role-specific native
  permissions. Researchers and reviewers are read-only; restricted builders may
  write only in the assigned task workspace and have no merge or release
  authority. These fixtures are distinct from the assigned, authorized end-to-end
  Delivery Agent. The foreground primary coordinator uses native protected PR
  merge and release; a background Delivery Agent returns evidence and has no merge
  authority. Verify the actual session capabilities; prompts, worktrees and role
  names do not establish isolation. Preserve exact denial evidence and never
  bypass a real native or hosted restriction.
