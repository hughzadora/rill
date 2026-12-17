# Claude Code adapter

- Start with `/rill:rill` from the native command menu. Follow the root Skill's
  routing and invoke only the matching installed Skill. Never call the active
  Skill recursively or preload all Skills. Respect `disable-model-invocation`:
  only the user can run `/rill:grilling` for a requested stress test. If a Skill
  is missing or denied, report that limitation; reading its file is not
  invocation. Use upstream pstack Skills from their own installation when
  present; Rill does not bundle them.
- Use Claude Code's native `AskUserQuestion` only when a material Owner decision
  is genuinely required. Ask one decision at a time, give concise options and a
  recommendation when the tradeoff is understood, and resume authorized work
  after the answer. Routine implementation choices do not require questions.
- Read the full owning Issue body and comments, then the linked PR conversation,
  reviews and unresolved review threads before starting or resuming. Reconcile
  later Owner decisions. Issue = requirements/authorization; PR = implementation
  and delivery evidence. Update the Issue body for durable scope changes. Put
  implementation conclusions, checks, review findings, limitations and recovery
  in the PR, not routine Issue comments. Evidence-only work without a PR may use
  the owning Issue comment or a linked native artifact. A native Todo is optional.
- Verify the actual session's tools, native permissions and GitHub authorization
  before classifying an operation as blocked. Distinguish observed native denial
  or GitHub rejection from advisory text. Never delegate around a genuine
  restriction or claim prompts/worktrees establish isolation.
- Follow repository delivery authority: authorized foreground delivery agents
  may complete routine child PR merges, release verification and cleanup after
  required checks and issue-specific review pass. a background Delivery Agent
  returns evidence and has no merge authority. Background implementers and
  reviewers return PR number, exact full head SHA, review evidence, findings
  and cleanup ownership; they do not merge. Preserve stale-head protection such
  as `--match-head-commit`.
- Use independent review when required by the owning issue or project gate.
  Review the actual candidate and evidence; never simulate a reviewer or
  substitute self-review. Architect parent review and Owner product acceptance
  remain separate.
- For consequential work, use role-appropriate native permissions. Researchers
  and reviewers are read-only where supported; restricted fixtures are not the
  assigned end-to-end Delivery Agent. Verify actual capabilities rather than
  inferring isolation from role names or prompts. Preserve exact denial evidence
  and never bypass a real native or hosted restriction.

## Multi-agent delivery boundary

The foreground primary coordinator owns routine child PR squash merges, release
verification and cleanup within its actual permissions. Background implementers
and reviewers return the PR number, exact full head SHA, review evidence, findings
and cleanup ownership; they never merge. Preserve `--match-head-commit` so a
moved branch cannot replace the reviewed candidate. If a genuine foreground
permission denial blocks the merge, retain the reviewed PR and exact denial
evidence; never delegate around it or transfer the merge to a background agent.
Issue-specific independent review, when required, must pass on the exact candidate
with no unresolved material findings. This delivery boundary does not require
per-child Architect approval; the Architect reviews integrated parent outcomes.
