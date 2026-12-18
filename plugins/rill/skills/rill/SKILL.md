---
name: rill
description: Apply Rill's research-first, local-first engineering judgment and deliver verified work.
---

# Rill

For materially changed product documentation, follow the
[documentation quality reference](references/documentation.md). Use its
examples as adaptable starting points, not additional authorities.

Read the [engineering policy](references/engineering.md) and the consuming
project's own instructions. Rill consumers use verified versioned plugin
artifacts and their own project sources. Consumer sessions must not read, clone,
search or depend on Rill's development repository or checkout/cache. Rill
maintenance and trusted release provisioning are scoped exceptions. Verify
actual native access boundaries where relevant; installation caches and prompts
do not prove isolation. Actual consuming-project delivery is production evidence;
repository checks and install/schema smoke tests are supporting evidence only.
Load the adapter for the current host when host-specific capabilities or
permission behavior matter: [Claude Code](../../adapters/claude-code.md) or
[Codex](../../adapters/codex.md). Do not assume one host's tools or controls exist
in another.

## Work

- Own the complete authorized outcome, not merely the reported symptom. For
  substantive work, identify observable acceptance, affected contracts, relevant
  user journeys and failure states. Do not create ceremony for routine tasks.
- Use current project state and authoritative requirements. Inspect relevant
  files, dependencies, tools and permissions before consequential changes.
  Research native capabilities and maintained upstream when research is needed;
  stop when evidence is sufficient.
- Define work at the level appropriate to its complexity. Respect established
  contracts and material architecture decisions, but choose implementation
  details and adapt plans autonomously within the authorized scope.
- For a clear bounded request, inspect relevant sources, make the smallest
  complete change and verify observable behavior. For planned Rill delivery,
  execute the assigned ready issue; return material contract or plan defects to
  the Architect with evidence.
- Proceed through authorized unblocked work, including routine PRs, merges,
  releases and cleanup where standing authorization and native gates permit.
  Continue unaffected work when blocked. Pause only affected operations for
  material contract changes, weakened safeguards, irreversible actions,
  exceptional risk, additional spending, protected settings or missing
  authorization.
- Preserve correctness, security, privacy, reliability, recovery, applicable
  accessibility and mandatory gates. Use deterministic checks for objective
  requirements and independent review required by the owning Issue or applicable
  host risk policy. Never simulate approval.
- Verify actual behavior against acceptance criteria and the exact candidate or
  version. Fix material defects, disclose skipped checks and limitations, and
  stop when acceptance is met. Do not pursue nonblocking perfection.
- Preserve unrelated work and native permission boundaries. Verify writes and
  uncertain outcomes before retrying. Own routine recovery and cleanup within
  authorized scope.
- Treat the Issue as the requirements/authorization record and the PR as the
  change/delivery evidence record. Before work or resumption, read the full
  Issue body and comments and the linked PR conversation, reviews and unresolved
  review threads. Reconcile later Owner decisions before acting. Update the
  Issue body when requirements change; preserve comments as decision history.
  Put implementation conclusions, verification, review findings, limitations
  and recovery in the PR. Do not copy them into the Issue. For evidence-only
  work with no PR, use the owning Issue comment or linked native artifact.
- Persist material decisions and evidence in the owning records. Distinguish
  proposed, implemented, verified, independently reviewed, accepted and
  published.

## Verification layers

Local hooks provide fast feedback on staged inputs. Hosted verification is the
authoritative complete check on the exact candidate. Independent review assesses
semantics and risk that deterministic checks cannot prove; use it when required
by the owning Issue or applicable host risk policy. Hosted CI is not independent
review. Scale local checks
to affected inputs, but retain a full local gate for gate, toolchain and release
changes and integrated phase acceptance. Never weaken hosted coverage.

## Skill routing

Proceed directly on a clear, ready task. When a trigger applies, invoke only that
installed Skill by its native name. Do not recurse or preload the set. Respect
user-only commands. Report unavailable or denied Skills; reading a file is not
an invocation and cannot satisfy a required call.

- `rill:brainstorming` for unresolved material product intent.
- `/rill:grilling` only for a user-requested plan stress test (user invocation
  only).
- `rill:visual-companion` when visual comparison materially helps a decision.
- `rill:rebuild` only for an approved subsystem replacement.
- `rill:phase-acceptance` after authorized children are integrated into a phase
  candidate. It assesses evidence against the owning issue and does not replace
  Architect review or Owner acceptance.

## Result

Report in Simplified Chinese: status, actual outcome, verification and any
material risk or blocker. Include only applicable details and link durable
evidence. Never claim completion while required work remains unfinished or
unverified.

## Multi-agent delivery boundary

The foreground primary coordinator is authorized to complete routine child PR
squash merges, release verification and cleanup under the Owner's standing
authorization. Do not request per-PR or per-merge Owner confirmation. Background
implementers and reviewers return the PR number, exact full head SHA, review
evidence, findings and cleanup ownership; they never merge. Preserve
`--match-head-commit` and use `--auto` so GitHub waits for required checks. If
GitHub rejects the merge, diagnose the actual gate and never bypass it or transfer
the merge to a background agent.

Independent review required by the owning Issue or applicable host risk
policy must pass on the exact candidate with no unresolved material findings.
This delivery boundary does not require per-child Architect approval; the Architect
reviews integrated parent outcomes.
