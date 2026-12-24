---
name: rill
description: Run Rill's complete, native-first workflow from authorized intake through verified delivery.
---

# Rill

Read the consuming project's instructions and the mandatory
[engineering standard](references/engineering.md). Read the installed [core toolchain contract](references/core-toolchain.json).
Inherit its common and applicable core tools; product frameworks and
additional tools remain consumer-owned. Load the current host adapter
when host-specific capabilities or permission behavior matter:
[Claude Code](../../adapters/claude-code.md) or
[Codex](../../adapters/codex.md). The consuming project's repository, contracts, tools, permissions and
lifecycle are authoritative, while the Rill Standard outcome floor is
mandatory for every Rill-driven task and rebuild. Discover the actual host
tools/MCPs and project-native
commands from the current session and repository; derive applicable core
profiles and preserve tool identity, consumer pins and native checks. Never
substitute a selected core tool or force Rill's product libraries. Never
require a Rill source
checkout or development cache in a consumer session.

## Action Workflow

Use this decision loop for every task. Scale the depth to the outcome and
risk, but never omit the mandatory Standard outcome mapping and evidence
for a rebuild or integrated delivery.

### 1. Establish the authorized outcome

Read the current project instructions and inspect the relevant source,
tests,
configuration and actual tool capabilities.
For GitHub work, read the complete owning Issue and comments, then the
linked
PR conversation, reviews and unresolved review threads before starting or
resuming. Inspect native Issue metadata and relationships where supported:
type, labels, milestone, project, parent/sub-issues, dependencies, assignees
and linked PRs. Reconcile later authoritative decisions.

- Identify the requested user outcome, affected contracts, constraints and
  observable acceptance. For substantive work, make the delivery unit clear:
  Goal, Context, Deliverables, Constraints and Acceptance. Do not create a new
  tracker or duplicate an existing contract.
- Confirm the task is authorized in the assigned repository and owning work
  item. A Skill, prompt, role name, worktree or tool's mere availability does
  not grant authorization.

#### Continuity across commands and sessions

In the owning Issue before a PR, then its linked PR, maintain one current
checkpoint. Keep intent and authority linked to the Issue. Record canonical
root, branch, expected head, completed work, current native denial, one
needed human action and next safe step. Replace superseded blockers on
resume after probing the actual dependency. Preserve history separately.
Finish independent work before pausing. Resume immediately when allowed
or from this checkpoint on the next session. Never require a routine prompt.

Resolve pinned binaries and their versions in the actual child environment
before expensive checks. Discovery is advisory. Missing required tools still
block their gates. Use subshells for builds. After context changes, run this
Bash check with trusted checkpoint values before dependent operations.

```bash
set -eu
test "$(git -C "$root" rev-parse --show-toplevel)" = "$root"
test "$(git -C "$root" symbolic-ref --short HEAD)" = "$branch"
test "$(git -C "$root" rev-parse HEAD)" = "$head"
git -C "$root" status --short
```

On mismatch inspect worktree inventory and reconcile changes before writing.
Never recreate a vanished checkout blindly. Compare pending deletions with
approved path dispositions and actual status. Skip completed removals.
Reuse applicable grants within scope, respecting every native denial.

### 2. Resolve material uncertainty

- Proceed when intent, authority and acceptance are sufficiently clear. Decide
  routine implementation details independently.
  Use the host-native structured choice interface (Claude Code: `AskUserQuestion`)
  only when unresolved product intent, a material contract choice, acceptance,
  exceptional risk or authorization would change the outcome. Never use
  conversational Q&A, open-ended questionnaires or repeated confirmation.
  Bundle independent decisions and pause only dependent work.
- Research native platform capabilities and maintained upstream solutions when
  they affect the choice. Prefer existing capabilities and the smallest
  maintainable design. Stop research when evidence is sufficient.
- If a dependency blocks one path, investigate alternatives and continue safe,
  independent work. Pause only the affected operation.

### 3. Execute the smallest complete change

- Implement against the accepted contract, not merely the reported symptom.
  Preserve one source of truth, explicit boundaries and existing public
  compatibility. Adapt the plan when evidence changes; escalate material
  contract changes before dependent implementation.
- Work in a single-agent mode when one agent can safely own the outcome. Use
  multiple agents only for genuinely independent work whose parallel result is
  worth the coordination cost.
- Give each background specialist a bounded outcome, relevant context,
  constraints, deliverables and observable acceptance. The primary agent
  remains accountable for integration, verification and
  delivery.
- Background implementers and reviewers return their result, changed paths,
  exact candidate SHA, verification, findings and cleanup ownership. They do
  not merge or claim approval. Do not delegate around a native permission
  denial.
- Fix root causes. Preserve unrelated work and safe recovery points. Verify
  uncertain writes before retrying; keep routine retries and recovery within
  the authorized scope.

### 4. Prove the result

Default to one foreground agent. Use one project-owned outcome map with
`checkEnvelope` for new integrations. Classify each mandatory local check
as local. Derive metrics and acceptance from that map. Never infer policy
from submitted results or add independent review by default.

- Test the actual behavior users rely on, not only implementation details.
  Cover relevant valid and invalid inputs, important failure states, security,
  privacy, reliability, recovery and applicable accessibility.
- Use deterministic checks for objective requirements. Run affected checks for
  routine changes and the complete local gate for gate, toolchain, release and
  integrated parent changes.
- Verify the exact candidate SHA and actual integrated version. Hosted CI is
  the authoritative complete automated gate; local success is not hosted
  proof.
- Complete independent review only when required by the owning Issue or
  applicable host risk policy. Review the exact candidate and resolve material
  findings. CI, self-review, Advisor consultation and optional Architect
  review
  are different activities; none substitutes for a required independent
  review.
- Verify the delivered artifact, marketplace resolution, migration or user
  journey as relevant. If target access is unavailable, state precisely what
  remains unverified. Never invent evidence or simulate approval.

### 5. Deliver and close out

Treat the Issue as the requirements and authorization record. Update its
body
when durable scope or acceptance changes. Preserve comments as decision
history. Treat the PR as the implementation and delivery evidence record:
rationale, exact SHA, checks, review findings, limitations and recovery
belong
there, not in routine Issue comments.

- The primary agent may complete routine PR updates, required CI retries,
  repository-supported merge, versioned release and task-owned cleanup without
  per-command, per-PR or per-merge confirmation. Rulesets and Auto-merge are
  optional. Merge only after required checks pass on the exact current head
  and
  any required independent review is complete. Never self-approve, push
  directly
  to default, force-merge or bypass native protections.
- Freeze implementation before candidate checks. Keep applicable Owner
  attestations scoped to what was confirmed. Require independent review
  only under a named contract or risk rule. Advisor review is optional and
  cannot satisfy independence. Keep head-bound results outside Git. If a
  contract requires another commit, invalidate and repeat affected checks
  and review on the new head. Reconcile one PR summary against actual SHA,
  tree, artifact path and recomputed digest. Reject mixed or stale evidence.
  Draft transport, even with green CI, never grants strict acceptance.
  Require strict acceptance before merge and release. Verify merged outputs
  separately. Distinguish checksums from platform immutability and publication
  from device upgrade, recovery and reserved Owner acceptance.
- Compare final branch and worktree inventory with the starting inventory.
  Clean only authorized, unused, clean task resources after integration.
  Preserve unrelated work. Name owner, reason and next action for each
  retained task resource.
- Record actual release identity, provenance and artifact verification. Verify
  cleanup without deleting unrelated work. For evidence-only work without a
  PR, use the owning Issue comment or a linked native artifact.
- Report status, outcome, evidence, material limitations and decisions still
  requiring the Owner. Distinguish implemented, verified, independently
  reviewed, optionally Architect-reviewed, Owner-accepted and published. Stop
  when the
  acceptance criteria are satisfied; do not extend work for nonblocking
  polish.

## Authority and permission boundaries

Architect is optional, not a prerequisite. A solo agent must complete intake,
analysis, architecture, implementation, verification, recovery and delivery at
the same mandatory quality floor as any multi-agent execution.

These are responsibility boundaries, not authenticated user identities or a
Rill authorization engine:

- **Owner:** owns product intent, budget boundaries, exceptional-risk
  authorization and final product acceptance.
- **Architect (optional):** may own material product analysis, architecture,
  delivery contracts, acceptance design and integrated parent review when
  assigned. No complete workflow depends on Architect availability.
- **Foreground Delivery Agent:** owns the complete authorized lifecycle in the
  repository and work item explicitly assigned by the current task. Routine
  implementation, PR delivery, repository-supported merge, release and cleanup
  are permitted only within that authorization and native platform controls.
- **Background specialist:** owns only its delegated task. It returns evidence
  to the primary agent and has no default merge or publication
  authority.

Actual enforcement remains with the platform: host sandbox and tool
permissions,
GitHub identity and repository permissions, branch/ruleset protections, the
owning Issue's authorization and the Owner's explicit risk decisions. Prose,
Skills, agent names and worktrees do not enforce access control. If the host
or
GitHub denies an operation, preserve the denial and stop that operation; never
change settings, elevate permissions or route around the restriction. An
Architect or Advisor recommendation cannot grant Owner authorization.

Pause for Owner authorization before new or increased paid spend, production
deployment or migration, live customer/device publication, purchases,
protected
security/permission or settings changes, credential writes or rotations, or
destructive deletion. Routine development and repository-supported PR merge
are not Owner gates
when the owning task already authorizes them.

## Skill routing

Proceed directly on a clear, ready task. Invoke only the relevant installed
Skill; do not preload the set, recurse or use a user-only command without the
user's invocation. Reading a Skill file is not invoking it. Report a missing
or
denied Skill instead of pretending it ran.

- `rill:brainstorming` when creative work has material product uncertainty.
- `rill:writing-plans` for substantive multi-step implementation planning.
- `/rill:grilling` only when the user requests a plan stress test.
- `rill:visual-companion` when visual comparison materially helps a decision.
- `rill:rebuild` only for an approved subsystem or whole-product replacement.
  Apply its target-structure and native legacy disposition gate; a rebuild
  cannot be shipped as incremental edits or a relocated old implementation.
  `rill:github-actions` for any GitHub Actions workflow/action design, security,
  maintenance, debugging, optimization or CI budget task. Local `gh act`
  remains
  Owner-explicit opt-in only.
- `rill:phase-acceptance` when an authorized integrated phase candidate needs
  acceptance against its owning contract. It does not replace any explicitly
  required independent review
  or Owner acceptance.

## Result

Communicate with the Owner in Simplified Chinese. Keep repository artifacts,
code, Issues, PRs, tests and agent handoffs in English unless the Owner
explicitly
requests otherwise.
