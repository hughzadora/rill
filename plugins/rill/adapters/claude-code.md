# Claude Code adapter

- Start with `/rill:rill` from the native command menu. Follow the root Skill's
  routing and invoke only the matching installed Skill. Never call the active
  Skill recursively or preload all Skills. Respect `disable-model-invocation`:
  only the user can run `/rill:grilling` for a requested stress test. If a Skill
  is missing or denied, report that limitation; reading its file is not
  invocation. Use upstream pstack Skills from their own installation when
  present; Rill does not bundle them.
- Use Claude Code's native `AskUserQuestion` only when a material Owner decision
  is genuinely required: unresolved product intent, new/increased paid spend,
  production deployment or migration, live external publication, purchases,
  security/permission changes, protected settings, credential/secret writes or
  rotations, and irreversible deletion. Ask
  one decision at a time with the exact target, impact and budget. Routine
  implementation, GitHub Issues/PRs, CI retries, PR merges and normal releases
  are already authorized and do not require questions.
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
- Follow the [Multi-agent delivery boundary](#multi-agent-delivery-boundary)
  below for PR merge, release and cleanup authority. Background implementers and
  reviewers return the PR number, exact full head SHA, review evidence, findings
  and cleanup ownership; they never merge.
- Use independent review when required by the owning Issue or applicable host
  risk policy.
  Review the actual candidate and evidence; never simulate a reviewer or
  substitute self-review. Architect parent review and Owner product acceptance
  remain separate.
- For consequential work, use role-appropriate native permissions. Researchers
  and reviewers are read-only where supported; restricted fixtures are not the
  assigned end-to-end Delivery Agent. Verify actual capabilities rather than
  inferring isolation from role names or prompts. Preserve exact denial evidence
  and never bypass a real native or hosted restriction.

## Multi-agent delivery boundary

The foreground primary coordinator is authorized to complete routine child PR
squash merges, release verification and cleanup under the Owner's standing
authorization. Background implementers and reviewers return the PR number, exact
full head SHA, review evidence, findings and cleanup ownership; they never merge.
Preserve `--match-head-commit` and use `--auto` so GitHub waits for required checks.
Do not ask for per-PR Owner confirmation. A background Delivery Agent returns
evidence and has no merge authority. If GitHub rejects the merge, diagnose the
actual gate and never bypass it or transfer the merge to a background agent.
Independent review required by the owning Issue or applicable host risk policy
must pass on the exact candidate with no unresolved material findings. This
delivery boundary does not require per-child Architect approval; the Architect
reviews integrated parent outcomes.
