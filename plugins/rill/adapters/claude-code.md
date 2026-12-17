# Claude Code adapter

- Invoke `/rill:rill` from the native command menu. Invoke another installed
  skill through `Skill` when its guidance is needed. Use upstream pstack skills
  from their own installation when present; Rill does not bundle them.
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
- When an operation is blocked, identify whether the boundary is host
  permissions, tool registration, or GitHub authorization. Never bypass a native
  denial; report the exact blocker.
- Before every Owner-facing completion claim, use the configured native Advisor
  for genuine independent review of the actual result, exact candidate, checks,
  outstanding work and cleanup. Resolve blocking findings and obtain a new review
  after material corrections. If Advisor is unavailable or fails, report the
  exact blocker, diagnose and retry safely; do not substitute self-review or
  claim completion. This review is separate from issue-specific review,
  Architect parent acceptance and Owner product acceptance.
- For consequential work, use the fresh-session role recipes and native
  boundary limits in the repository handbook under "Native agent isolation".
  Roles are a least-privilege pattern, not a substitute for hosted delivery
  checks.
