---
name: rebuild
description: Replace a subsystem or whole product only when approved, with a verified fallback tag, rewrite and caller migration in one isolated candidate.
---

# Rebuild

Use only for a replacement approved in the owning issue. Rill Standard is a
mandatory rebuild contract, not an optional add-on. Before Phase 1, load the
consumer project's Engineering Standard and map every applicable outcome to an
actual mechanism and evidence record. Clear, rewrite, migrate callers and
remove obsolete references in **one isolated candidate**.
These phases are local checkpoints, not separate deliveries. Never publish a
broken intermediate `main`. Consumers use only their own project and installed
release artifacts, never Rill development sources or marketplace caches.

Preserve public compatibility unless a breaking change, migration and recovery
are explicitly approved. Stop for destructive migration; a code tag cannot
restore data. Do not infer authorization from this Skill.

## Mandatory Standard gate

Before creating the fallback checkpoint, write a rebuild evidence matrix with
one row for every applicable Standard outcome. The matrix must also include the
distributed commit policy, documentation contract, format and link checks, and
delivery metrics record. Each row must identify the required result, the
consumer-native enforcement mechanism, the exact evidence source and one of
`PASS`, `BLOCKED` or `UNVERIFIED`. `BLOCKED` and `UNVERIFIED`
are not acceptance. Do not continue to landing or publication while either
status remains for an applicable outcome. The `@rill/standard` package may
record report shape, but it does not replace the consumer's gates or prove
enforcement. A solo agent owns this gate without requiring Architect
availability or routine Owner confirmation.

## Phase 0: define the target and inventory the legacy

Pin the exact installed Standard release and verified artifact integrity in
the consumer using its native dependency/lock metadata. Record the digest and
release identity before choosing or validating the target. Inherit the
released common and applicable core tools; derive applicability from the
target, never from legacy preferences. Extend the toolchain without
substitution, and require native `core-toolchain` PASS before transport.

Treat the authorized baseline as legacy reference, not as the starting
architecture. Read the relevant source and behavior at the baseline, capture
public contracts, user journeys, data and recovery needs, then design the
target against the consumer's actual native ecosystem and the installed
Standard. A full-product rebuild includes the whole repository, not just the
runtime source. A bounded subsystem rebuild leaves unrelated work alone.

Before any implementation, record in the owning Issue or existing plan:

- Target structural map: module ownership, supported user entry points
  (commands, routes, APIs, GUI), project portal (README, INDEX, agent
  instructions), authoritative configuration, dependency and build boundaries,
  developer commands, native hooks, CI, release and package contents. Select
  these deliberately; old conventions do not earn retention by existing.
- Complete native Git baseline inventory for the approved scope, including
  docs, manifests, lockfiles, scripts, dotfiles, hooks and generated tracked
  files. For an entire-product rebuild scope is every tracked path. Track
  externally reachable entry points and names that are not represented by
  standalone files too.
- Each scoped artifact has exactly one disposition: remove, replace (name
  concrete target paths), or retain (the approved plan must explicitly permit
  the path and explain the boundary, e.g. a required license notice, vendored
  upstream source, persisted data contract or compatibility exception).
  Establish actual owner and acceptance check for each target surface.
- Preserve authorized observable product behavior; do not preserve historical
  command/config shape unless required by the approved public contract. Any
  material breaking change or destructive data migration needs authorization.

Use an independent native Git baseline inventory, not a hand-selected list or
a list inferred from the candidate. Whole-product scope cannot be reduced
silently to source folders. A path lacking a disposition is unresolved.

## Phase 1: pin the fallback

Before deleting anything, confirm the owning project's tag and recovery
policy,
remote and authorization. For example, with an approved name and remote:

- Create an annotated tag on the exact commit being replaced:
  `git tag -a fallback/<area>-<YYYY-MM-DD> <sha> -m "<what it preserves>"`,
  then push it with `git push origin <tag>`.
  Verify from a fresh clone of that project that `git rev-parse <tag>^{commit}`
  resolves to the old SHA. Record the tag, SHA and recovery command in the
  owning issue, for example `git switch -c recovery/<area> <tag>`.

Stop on missing authorization, denied push or failed recovery checkpoint.
Never move an existing tag or bypass a denial.

## Phase 2: clear the old state

Identify and record all callers before removal. Delete the old
implementation,
tests tied to its internals, obsolete configuration and documentation.
Retain
behavioral requirements and coverage. Clear the scoped legacy implementation
and obsolete entry points before writing replacement code. Keep only the
explicitly retained paths. The fallback is the legacy reference; do not
rename the old implementation, leave an archival folder, keep a wrapper or
make incremental edits to an old implementation and call it a rebuild.

- Do not keep a reference copy in the tree. Consult the verified fallback with
  `git show <tag>:<path>` when needed.

## Phase 3: rewrite against the plan

- Implement the approved architecture and acceptance criteria. The old code
  constrains behavior, threats and outcomes, not internal structure or names.
- Build the new structural map and native toolchain from the target contract.
  Consolidate equivalent commands, configuration and documentation authorities;
  do not keep obsolete root scripts, portals, build paths or competing gates.
  Verify entry points through the same installed/released path users use.
- Migrate every caller and test observable contracts, including failure and
  recovery. Verify the tests detect broken behavior.

## Phase 4: remove every obsolete reference

Search the project for retired paths, symbols, flags, configuration keys and
references in documentation. Remove them in the same candidate. No duplicate
implementations, wrappers, shims, aliases, deprecated entry points or flags
selecting old behavior. Retain a temporary compatibility mechanism only if the
owning issue explicitly requires it and records its removal condition. If the
plan conflicts with a required contract, stop and report the conflict.

Run the structural acceptance check before draft transport and again on the
exact landing candidate. Capture the complete tracked file inventories from
native Git (for example `git ls-tree -r --full-tree -z <commit>`). Supply
independent baseline/candidate snapshots, approved scope (whole-product derives
every baseline path; subsystem supplies its authorized paths) and permitted
retentions to the installed Standard's `checkRebuildGate` (or equivalent
consumer-native deterministic check for a non-JS stack). Verify all report
dispositions, removed paths, replacement targets and no newly copied or
renamed legacy blobs. Never use a report's self-declared scope as the baseline.
A same-path replacement must differ from the baseline; changed bytes alone do
not prove a semantic rewrite. Inspect native Git rename/copy similarity and
content diffs for near-copies or incremental legacy edits, and reconcile them
with the approved target architecture. Do not use an arbitrary similarity
percentage as a universal gate. Review dependencies, old flags, command names,
config keys, callers, native toolchain endpoints, portal links and packaged
contents against the approved target. Execute clean install/build/use,
migration and recovery journeys; prove obsolete entry points reject or are
absent, including negative tests and failure cases. Record local and hosted
native evidence for
the `rebuild-structure` outcome; do not defer this local structural gate.

Verify the final search, the completed Standard evidence matrix, required
gates and any required independent review on the exact candidate before
landing. Name the owning contract or applicable risk rule and reason when
independence is required. Record
retired paths, caller migration, candidate SHA,
results and limitations in the owning issue or PR. Skipped checks are not
passes.

## Recovery

Before landing, stop the candidate and use the verified recovery path if
needed. Preserve unrelated work. After landing, branch from current `main` and
use the fallback as a reference for a normal protected corrective PR with
required checks and review. Never reset `main`. Record the reason and outcome.

## Draft transport and acceptance

Use `checkDeliveryGate` with the full project outcome list, including
`rebuild-structure` (PASS required in both draft and acceptance). A draft push must
pass local gates and may carry evidenced UNVERIFIED external-plugin-delivery,
independent-review or hosted-ci rows only. Require the hosted acceptance job
before enabling draft transport. Run all tests before final evaluation.
Keep hosted CI and independent review separate. Bind native checks and review
to the exact PR head outside the committed report to avoid self-reference.
Use the default acceptance gate for landing and release. Fail on missing,
blocked, skipped or stale evidence. Never pass draft mode to a release.
