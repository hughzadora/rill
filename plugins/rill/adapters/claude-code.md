# Claude Code adapter

- Invoke `/rill:rill` from the native command menu. Invoke another installed
  skill through `Skill` when its guidance is needed. Use upstream pstack skills
  from their own installation when present; Rill does not bundle them.
- Ask unresolved material questions through `AskUserQuestion`. Use concrete
  options and the native custom answer when a choice is needed. If the tool is
  unavailable and the decision is required, pause instead of assuming consent.
- Keep one host-native task aligned with each active GitHub issue and show
  meaningful progress. Reconcile it at delivery; the issue and PR remain the
  durable record.
- When an operation is blocked, identify whether the boundary is host
  permissions, tool registration, or GitHub authorization. Never bypass a native
  denial; report the exact blocker.
- Use the configured local `/advisor` for independent review. If it is
  unavailable, report the missing review; do not substitute self-review or claim
  it ran. This is separate from any owner-arranged Architect review.
- For consequential work, use the fresh-session role recipes and native
  boundary limits in the repository handbook under "Native agent isolation".
  Roles are a least-privilege pattern, not a substitute for hosted delivery
  checks.
