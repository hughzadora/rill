---
name: phase-acceptance
description: Assess an approved delivery phase with implementation, candidate checks, release evidence, and real consumer outcomes.
---

# Phase Acceptance

Use this Skill after the authorized children of a phase or equivalent parent
unit are complete and an integrated candidate exists. Do not invoke it for every
trivial child change. Apply it to Rill maintenance and ordinary consuming
projects. Treat the owning issue and its latest approved amendments as the
acceptance authority.

For an ordinary consuming project, read only that project's instructions,
requirements, issues, source, configured checks, and installed versioned Rill
artifacts. Do not read or search any Rill development checkout, remote source,
marketplace cache, or Rill issue. For Rill maintenance, read Rill `AGENTS.md`,
issue #32 when evaluating product requirements, and the latest parent, child,
and open pull request records. Never consult `rill-archive`.

## Authority and evidence

- Assess actual implementation, host behavior, execution results, published
  artifacts, and real delivery evidence. Documentation, architecture claims,
  counts, tests that were not run, and green CI alone do not establish product
  acceptance.
- Use E0–E5 as descriptive evidence levels only: E0 absent; E1 guidance; E2
  implementation exists; E3 executed on the exact source candidate; E4 exercised
  from a verified published artifact; E5 accepted real consuming-project
  delivery using that artifact. State the exact source and command or native
  record for each E3/E4 claim. Absence of evidence is not evidence of failure,
  but it cannot pass the corresponding acceptance criterion.
- Separate implementation, deterministic verification, native host enforcement,
  independent review, Architect integrated review, actual user evidence, and
  Owner acceptance. A Skill instruction cannot create permissions or prove
  enforcement.
- Inspect actual implementations and effective configuration. Verify the
  absolute checkout, branch, full candidate SHA, index, and worktree status
  before candidate-bound checks. A result for another SHA, stale release,
  fixture, or different project does not transfer.
- Record findings in the owning issue or PR. Do not create a parallel score
  engine, requirements registry, or status ledger. Explain evidence level and
  material gap in plain terms; do not calculate or imply a synthetic phase
  score.

## Decision procedure

1. Read the owning project's approved phase scope, child issues and
   dependencies, candidate, previous review findings, and target environment.
   Only for Rill maintenance, also inspect current main, open PRs and release
   requirements. Never expand a consumer audit into Rill source or issue access.
   Reconcile applicable amendments by authority and date.
2. Build a concise requirement-to-evidence map from the existing issue's
   acceptance criteria. For each item record implementation entry point,
   observable behavior, exact verification command and result, source or release
   SHA, and remaining gap. Inspect source and configuration rather than
   inferring behavior from documentation. Where discovery or validation matters,
   check the tools actually used against original candidate sources and native
   results, including applicable negative cases, fallback and limitations. Tool
   availability is not invocation evidence. Reuse matching records without call
   quotas or duplicate review.
3. Enumerate all required child issues and dependencies from the native tracker.
   Verify each expected child exists and is resolved with evidence. A closed
   parent-like record or a completion summary does not prove a missing child was
   validated. If a required child is absent or has no evidence after its available
   verification path was exercised, return `CHANGES REQUIRED` with the exact issue
   and acceptance gap. If an unavailable dependency blocks the child or next
   acceptance action, report `BLOCKED` and name that dependency.
4. Run or inspect applicable required deterministic gates on the exact
   candidate. A mandatory gate failure is `CHANGES REQUIRED`; preserve the
   failed command, output summary, and candidate. Never waive, mask, relabel, or
   work around a required failure. Rerun only after the candidate or required
   verification boundary changes.
5. Inspect integrated behavior and regressions across changed modules and their
   real call paths. Include representative success, invalid input, permission,
   interruption, recovery, and user-facing behavior required by the owning
   contract. Repository tests support implementation confidence; they do not
   replace a real consuming-project delivery when the phase requires one.
6. Check architecture integrity within the approved scope: ownership and source
   of truth, package and host boundaries, dependencies on development checkouts,
   duplicate mechanisms, native capability overlap, stale entry points,
   compatibility behavior, and whether safety or quality claims rely only on
   prompts. Report concrete paths, symbols, and observed consequences. Do not
   start speculative rewrites or cosmetic refactoring; return material
   architecture or contract choices to the owning project's technical authority.
   For Rill maintenance, that is the Architect; for an ordinary consuming project,
   it is that project's designated technical owner.
7. Arrange a genuinely independent review using the configured native agent
   delegation capability when the owning contract requires one. The foreground
   primary coordinator retains merge authority; background implementers and
   reviewers return the PR number, exact full head SHA, review evidence, findings
   and cleanup ownership, and never merge or delegate around an actual denial.
   Preserve `--match-head-commit` when the foreground coordinator merges so a
   moved branch cannot replace the reviewed candidate. If no authorized
   foreground coordinator is available or its merge is denied, retain the reviewed
   PR and report the exact blocker. Dispatch a read-only
   reviewer that did not implement the candidate. Give it the exact full SHA,
   approved contract, changed paths, required checks, and review scope. Collect
   and read its native result; confirm it identifies the same SHA and addresses
   the requested scope. A reviewer name or dispatched task without a returned
   review is not review evidence. A self-review, hosted CI, Advisor review, Owner
   comment, or restricted fixture does not substitute. If the host
   cannot delegate or cannot return the review, inspect actual tools and
   permissions, preserve the exact missing capability or denial, and mark the
   dependent acceptance action `BLOCKED`. If an available reviewer identifies a
   material defect, record `CHANGES REQUIRED`.
8. Classify defects by the established engineering policy. Correctness,
   security, privacy, reliability, recovery, applicable accessibility, contract,
   and mandatory-gate failures block acceptance. Confirmed nonblocking minor
   defects and cosmetic issues may remain; record material limitations in the
   existing issue without reopening work for polish. A minor defect that violates
   no quality floor does not by itself require `CHANGES REQUIRED`. For unresolved
   material findings state the concrete failure scenario and affected requirement.
9. Apply bounded fixes only when the owning issue authorizes implementation and
   the fix stays within its architecture, contract, permissions, budget, and
   gates. Otherwise, hand the evidence and design decision to the owning project's
   technical authority: the Architect for Rill maintenance, or the consuming
   project's designated technical owner. Do not ask the Owner to make
   technical design decisions. Do not
   access restricted sources, weaken controls, alter protected settings, incur
   unapproved model cost, or create synthetic products/releases to manufacture
   evidence.
10. After any material correction, verify the new exact candidate. If the owning
    contract requires independent review, obtain a fresh review of that candidate.
    Any change to the reviewed SHA invalidates prior candidate-specific review and
    checks; rerun the required gates and required review before recording
    acceptance. A nonmaterial edit may avoid reopening unrelated findings, but it
    still changes the candidate identity; candidate-specific checks and any
    required review must match the final SHA before `PASS`.
11. Verify artifact provenance and digests, packaged contents,
    install/update/recovery path, and release immutability when required. Keep
    local source, local archive, development checkout, and marketplace-cache
    provisioning distinct from consumer authorization. An installation cache is
    not proof of runtime isolation. Record unverified rollback and access
    boundaries as gaps.
12. Record one phase outcome in the existing issue: `PASS` only when all
    mandatory acceptance criteria have exact evidence and any required independent
    review on the final SHA. Use `CHANGES REQUIRED` for a material in-scope defect,
    failed mandatory criterion, or missing acceptance evidence after the available
    verification path was exercised. A confirmed nonblocking minor defect that
    violates no quality floor does not alone require `CHANGES REQUIRED`. Use
    `BLOCKED` only when a concrete unavailable permission, host capability,
    authorization, dependency, or required input prevents the next acceptance
    action. For `BLOCKED`, name
    the exact blocker and safe work that remains possible. Do not turn lack of
    evidence into a pass or misstate an advisory assertion as a native denial.
13. State what happened, which candidate and release were reviewed, what remains
    unverified, and who owns the next action. A phase `PASS` records the
    assessor's evidence-based result; it does not replace Architect parent
    acceptance or Owner product acceptance. Keep the parent and requirements
    issue open until their authorized closure conditions are met.

## Required scenario handling

Apply these outcomes explicitly whenever they occur:

- **A child issue is missing or blocked:** compare the phase's expected native
  child set and dependencies with the tracker; report a missing child as
  `CHANGES REQUIRED` after checking the available path. If an unavailable
  dependency prevents the child or next acceptance action, report `BLOCKED` and
  name that dependency. Pause any claim that all phase work was accepted.
- **A mandatory gate fails:** mark `CHANGES REQUIRED`, identify command and
  exact SHA, and preserve the failure without bypass.
- **Integration regression appears:** trace it through the actual integrated
  path, record the failure and affected contract, and require a bounded
  authorized correction plus candidate-specific revalidation.
- **Required independent review is missing:** arrange it through the native
  delegation capability. If the owning contract requires the review and that
  capability is unavailable or denied, mark `BLOCKED` for dependent acceptance;
  do not substitute self-review, CI, Advisor, or Owner acceptance. If review is
  not required by the owning contract, do not block acceptance solely because it
  was not arranged. If an available reviewer identifies a material finding, mark
  `CHANGES REQUIRED`.
- **Implementation departs from approved architecture:** identify source,
  observed behavior, and conflicting contract; return the design decision to the
  owning project's technical authority (Rill Architect for maintenance, consuming
  project's designated technical owner otherwise) and pause only dependent work.
- **A confirmed minor defect is nonblocking:** accept it without perfection
  loops when it violates no quality floor; record significant limitations in the
  owning issue, and do not create mandatory polish backlog for trivial issues.
- **A material fix is applied:** bind fresh required checks and, when required by
  the owning contract, independent review to the corrected full SHA; invalidate
  prior candidate-specific evidence for a different SHA.
- **Required native delegation or permissions are unavailable:** inspect the
  actual session tools and effective permissions, preserve the exact denial or
  missing capability, and mark `BLOCKED` only for dependent actions. Never ask
  another agent to bypass that boundary. If delegation is not required, its
  unavailability alone does not block acceptance.
- **The candidate SHA changes after review:** invalidate candidate-bound checks
  and review, rerun required checks, and obtain a fresh review before `PASS` when
  independent review is required by the owning contract.
- **Release, rollback, or source isolation is unverified:** say exactly which
  path was exercised and which was not. Do not infer historical rollback from
  latest-release update, or runtime isolation from a provisioned cache or
  prompt.

## Result format

Write the result in the owning issue/PR using the project's artifact language.
Include:

- outcome (`PASS`, `CHANGES REQUIRED`, or `BLOCKED`) and exact full candidate
  SHA;
- requirement-to-evidence mapping with E0–E5 levels and exact commands/native
  evidence;
- integrated behavior, failures, recovery, artifact and consumer evidence
  applicable to the phase;
- independent review identity/type and reviewed SHA, distinct from CI, Advisor,
  Architect and Owner acceptance;
- material findings, unverified boundaries, skipped checks and concrete next
  owner/action;
- release tag and digests when release evidence is in scope.

For direct Owner communication, follow the current host's native question and
language interface. Report in Simplified Chinese when using Claude Code; keep
durable project artifacts in English unless the owning project explicitly
requires otherwise.

The foreground primary coordinator owns routine child PR squash merges, release
verification and cleanup within actual permissions. Background implementers and
reviewers return the PR number, exact full head SHA, review evidence, findings
and cleanup ownership; they never merge. Preserve `--match-head-commit`. If a
genuine foreground denial blocks the merge, retain the reviewed PR and exact
evidence; never delegate around it. Issue-specific independent review, when
required, must pass on the exact candidate with no unresolved material findings.
