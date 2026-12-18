---
name: phase-acceptance
description: Verify integrated delivery against exact acceptance criteria.
---

# Phase Acceptance

Use for an integrated phase or parent candidate, not every child task. Read
the complete owning Issue and comments, linked PR body/conversation, reviews
and unresolved threads. Reconcile later authoritative decisions.

## Verify

Check exact candidate SHA, integrated behavior, project contracts and
mandatory quality gates.
Test relevant normal, invalid, security/privacy, interruption, recovery,
compatibility and accessibility cases.
Confirm required hosted checks and any contractually/materially required
independent review apply to the exact SHA.
Distinguish implementation, deterministic verification, independent review,
Architect assessment and Owner acceptance.
Check actual release artifacts, provenance, install/update/recovery where
required. Do not infer runtime isolation from installation.

## Outcomes

| Result           | Meaning                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| PASS             | All mandatory acceptance criteria have sufficient exact-candidate evidence; required independent review is complete. |
| CHANGES REQUIRED | A material in-scope defect or mandatory acceptance gap remains.                                                      |
| BLOCKED          | A concrete permission, authorization, dependency or capability prevents the next required action.                    |

Nonblocking cosmetic imperfections do not fail acceptance. Never invent
evidence, weaken gates or spend unapproved budget. Reverify changed
candidates; stale SHA evidence does not transfer.

## Records

Issue owns requirements and authorization. PR owns implementation,
verification, review findings, limitations and recovery. Evidence-only work
may be recorded in the owning Issue or a linked native artifact. Do not create
a parallel score engine or status tracker.

Architect review is optional unless the owning contract explicitly requires
it. Owner retains final product acceptance. The primary agent is responsible
for continuing authorized work until acceptance is resolved; context summaries
do not constitute delivery.
