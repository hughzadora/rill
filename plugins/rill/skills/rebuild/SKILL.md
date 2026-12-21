---
name: rebuild
description: Replace a subsystem only when approved, with a verified fallback tag, rewrite and caller migration in one isolated candidate.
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
behavioral requirements and coverage.

- Do not keep a reference copy in the tree. Consult the verified fallback with
  `git show <tag>:<path>` when needed.

## Phase 3: rewrite against the plan

- Implement the approved architecture and acceptance criteria. The old code
  constrains behavior, threats and outcomes, not internal structure or names.
- Migrate every caller and test observable contracts, including failure and
  recovery. Verify the tests detect broken behavior.

## Phase 4: remove every obsolete reference

Search the project for retired paths, symbols, flags, configuration keys and
references in documentation. Remove them in the same candidate. No duplicate
implementations, wrappers, shims, aliases, deprecated entry points or flags
selecting old behavior. Retain a temporary compatibility mechanism only if the
owning issue explicitly requires it and records its removal condition. If the
plan conflicts with a required contract, stop and report the conflict.

Verify the final search, the completed Standard evidence matrix, required
gates and independent review on the exact candidate before landing. Record
retired paths, caller migration, candidate SHA,
results and limitations in the owning issue or PR. Skipped checks are not
passes.

## Recovery

Before landing, stop the candidate and use the verified recovery path if
needed. Preserve unrelated work. After landing, branch from current `main` and
use the fallback as a reference for a normal protected corrective PR with
required checks and review. Never reset `main`. Record the reason and outcome.

## Draft transport and acceptance

Use checkDeliveryGate with the full project outcome list. A draft push must
pass local gates and may carry evidenced UNVERIFIED external-plugin-delivery,
independent-review or hosted-ci rows only. Require the hosted acceptance job
before enabling draft transport. Run all tests before final evaluation.
Keep hosted CI and independent review separate. Bind native checks and review
to the exact PR head outside the committed report to avoid self-reference.
Use the default acceptance gate for landing and release. Fail on missing,
blocked, skipped or stale evidence. Never pass draft mode to a release.
