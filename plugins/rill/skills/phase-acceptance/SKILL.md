---
name: phase-acceptance
description: Assess an integrated delivery against its owning outcome, exact candidate, and proportionate evidence.
---

# Phase Acceptance

Use after the authorized children of a phase or equivalent parent are
integrated
and an exact candidate exists. Do not invoke for every child or routine
change.
The owning Issue and its latest authoritative amendments define acceptance.
Before assessment, read the complete Issue body and comments, then the linked
PR body, conversation comments, review submissions and unresolved inline
review
threads. Reconcile later authoritative decisions before evaluating the
candidate.

For a consuming project, inspect only that project's instructions,
requirements,
issues, source, configured checks and installed versioned Rill artifacts.
Never
read or search Rill development sources, caches or issues from a consumer
session.
For Rill maintenance, read `AGENTS.md`, issue #32, the parent/child Issues and
relevant PR records. Never consult `rill-archive`.

## Assessment

Assess actual implementation, integrated behavior, failure/recovery, native
host
behavior, release artifacts and real user/consumer evidence where required.
Documentation, architecture claims, counts, unrun tests and green CI alone do
not establish product acceptance.

Verify common and applicable inherited core tools against the installed
Standard, pinned native commands, hooks and CI. A missing or substituted
core tool is a material gap; project-specific extensions are permitted.

Exclude independent review by default. Include it only under an explicit
contract or applicable risk clause. Label optional advice Advisor review.

Use the evidence needed by the owning acceptance criteria. State the exact
candidate SHA, source/release identity, command or native record, observed
result and remaining unknowns. Evidence labels or maturity scales are optional
communication aids, not a scoring system or substitute for judgment.

Keep these distinct: implementation, deterministic verification, native
permission enforcement, independent review, optional Architect integrated
review, actual
user evidence and Owner acceptance. A Skill or prompt cannot grant permissions
or prove isolation. A result for another SHA, stale release, fixture or
different
project does not transfer.

Local hooks provide staged feedback only. Hosted verification is authoritative
for the complete exact candidate; no local run replaces it. Hosted CI is not
independent review. Complete independent review when the owning Issue or
applicable host risk policy requires it, and bind that review to the final
candidate.

Inspect the actual integrated behavior and the relevant failure cases. Include
positive, invalid-input, permission, interruption, recovery, compatibility,
accessibility and user-facing cases when applicable to the contract. Use
representative evidence rather than mechanically running every category on
every
task. Preserve required hosted checks and exact-candidate identity.

For an integrated rebuild, reconcile the approved target structural map and
complete baseline disposition against the actual candidate tree. Require the
native structural comparison (`checkRebuildGate` or equivalent), fresh user
journeys, removed public/developer/configuration entry point checks, toolchain
and portal consistency, and exact-candidate `rebuild-structure` PASS. A
relocated or incrementally edited legacy implementation, unexplained retained
artifact or competing authority is CHANGES REQUIRED even if ordinary tests
pass. Do not use the gate to force unrelated subsystem changes.

Review the architecture only for material risks within the approved scope:
source-of-truth conflicts, ownership/boundary violations, unsafe dependencies,
missing recovery, compatibility failures, duplicate mechanisms or claims that
rely only on prompts. Do not start speculative rewrites or cosmetic
refactoring.
Return material product/architecture decisions to the Owner when they affect
product intent, budget, exceptional risk or final acceptance. Architect is
optional.

Arrange genuinely independent review when the owning Issue or applicable host
risk policy requires it. The reviewer must not have implemented the candidate
and must review the exact full SHA, relevant contracts and material risk.
Hosted CI, self-review, Advisor review, Owner comments and restricted fixtures
are not substitutes. If required review cannot be obtained, report the actual
missing
capability or denial and mark dependent acceptance BLOCKED. If independent
review is not required by the owning Issue or applicable host risk policy, its
absence alone does not block PASS.

Classify outcomes:

- `PASS`: all mandatory acceptance criteria have sufficient exact-candidate
  evidence and any required independent review is complete.
- `CHANGES REQUIRED`: a material in-scope defect, failed mandatory criterion,
  or acceptance gap remains after the available verification path was
  exercised.
- `BLOCKED`: a concrete unavailable permission, capability, authorization,
  dependency or required input prevents the next acceptance action.

A confirmed nonblocking minor defect or cosmetic issue that violates no
quality
floor does not alone require CHANGES REQUIRED. Record material limitations
honestly. Do not manufacture evidence, create synthetic consumers/releases,
spend unapproved model quota or weaken safeguards to obtain PASS.

Apply bounded fixes only when authorized and within the accepted contract,
architecture, permissions, budget and gates. After a material correction,
verify the new exact candidate and repeat any required candidate-bound review.
A changed SHA invalidates candidate-specific checks and review that no longer
match the final candidate.

Verify artifact provenance, digests, packaged contents,
install/update/recovery
and release immutability when required. An installation cache does not prove
runtime isolation. State which path was exercised and which remains
unverified;
do not infer historical rollback from latest-release update.

## Records and delivery

The Issue remains the requirements and authorization record. Put integrated
implementation conclusions, actual evidence, review findings, limitations and
recovery in the relevant PR. For an evidence-only phase with no appropriate
PR,
record the result in the owning Issue comment or linked native artifact. Do
not
create a parallel score engine, requirements registry, status ledger or
routine
progress diary.

Report the outcome, exact candidate/release, acceptance evidence, material
findings, unverified boundaries, skipped checks and next owner/action. A phase
PASS is the assessor's evidence-based result; it does not replace any required
independent review or Owner product acceptance. Architect parent review is
optional unless the owning contract explicitly requires it. Keep parent and
baseline Issues open
until their authorized closure conditions are met.

The foreground primary coordinator is authorized to complete routine child PR
merges using the repository-supported method, release verification and cleanup
under the Owner's standing
authorization. Do not request per-PR or per-merge Owner confirmation.
Background
implementers and reviewers return the PR number, exact full head SHA, review
evidence, findings and cleanup ownership; they never merge. Use an exact-head
guard when the repository's native merge interface
supports one. Rulesets and Auto-merge are optional. Use the
repository-supported
merge method after exact-candidate checks and required review pass. If GitHub
rejects
the merge, diagnose the actual gate and never bypass it or transfer the merge
to a background agent. An optional Architect may review integrated parent
outcomes;
no per-child Architect approval is added.
