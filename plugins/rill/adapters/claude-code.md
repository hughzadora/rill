# Claude Code adapter

- Invoke `/rill:rill` from the native command menu. Invoke another installed
  skill through `Skill` when its guidance is needed. Use upstream pstack skills
  from their own installation when present; Rill does not bundle them.
- Get every Owner decision through `AskUserQuestion`; never ask for a decision
  in conversational text or wait for a free-form chat answer. Present 2–4 clear
  options per question, put the recommended option first and mark it
  `(Recommended)`, and state the consequence of each option. If the tool is
  unavailable, report the blocker and pause only work that depends on that
  decision; do not infer a choice or consent.
- Keep one host-native task aligned with each active GitHub issue and show
  meaningful progress. Reconcile it at delivery; the issue and PR remain the
  durable record.
- When an operation is blocked, identify whether the boundary is host
  permissions, tool registration, or GitHub authorization. Never bypass a native
  denial; report the exact blocker.
- Use the configured local `/advisor` when the issue requires
  independent review. If it is
  unavailable, report the missing review; do not substitute self-review or claim
  it ran. This is separate from any owner-arranged Architect review.
- For consequential work, use the fresh-session role recipes and native
  boundary limits in the repository handbook under "Native agent isolation".
  Roles are a least-privilege pattern, not a substitute for hosted delivery
  checks.
