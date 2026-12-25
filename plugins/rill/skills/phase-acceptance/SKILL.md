---
name: phase-acceptance
description: Assess an integrated phase or milestone against its owning outcome and exact candidate evidence.
---

# Phase acceptance

Use after authorized children are integrated, not for every small change. Read the complete parent Issue, subsequent decisions, child outcomes, linked PR conversations, reviews and unresolved threads. Apply the [engineering handbook](../rill/references/engineering.md) and project contract. Verify the actual integrated branch, full SHA, tree and relevant release identity.

## Assess the target and product, not the checklist

1. Reconcile each required outcome with the independent target and falsifiable acceptance oracle recorded in the Issue/PR. Check that the oracle covers the desired behavior, failure cases and retired entries or callers rather than only an obsolete contract, historical snapshot, fixed path list or presence check. A green check around the wrong oracle is false confidence.
2. For each required outcome identify the observable user action, expected result, candidate, actual command or native record, observed result and limitation. Inspect the integrated paths between children; individually green jobs do not prove the handoff. A fixture cannot establish real adoption.
3. Exercise the real installed entry with representative valid and invalid inputs. Where relevant test denial, interruption, retry, compatibility, keyboard access and recovery. Verify that a failed operation leaves the promised state. For releases compare digest, provenance, packaged contents and version, then exercise installation, update and fallback separately. A source checkout, listing or manifest declaration is not installed behavior.
4. Review material architecture risks: conflicting authorities, boundary violations, unsafe dependencies, duplicate mechanisms, stale legacy instructions or missing recovery. For replacements reconcile the [baseline and candidate](../rebuild/SKILL.md) against the approved dispositions. A surviving retired path, package, schema, duplicate handbook or active caller or entry point fails even if unrelated tests pass.
5. Classify each evidence item and do not promote a weaker class:
   - **Deterministic local gates** on the exact tree; they establish only what their oracle asserts.
   - **Hosted checks and analysis** on the exact head or merge ref; supplementary, not independent review or acceptance.
   - **Installed/host behavior** with the actual host/version, invocation, observed result and limits.
   - **Named independent review** by a non-implementer of the exact candidate; advice, self-review and CI are not review.
   - **Owner/business acceptance and live user evidence**; synthetic fixtures, local previews and plans do not establish it.
6. When independence is required by contract or risk, verify that the review interrogated the target, acceptance oracle and scope coverage before the implementation diff and is bound to the exact SHA. On corrections, repeat only affected outcomes on the new head and state which earlier evidence remains valid. Do not invent a reviewer prerequisite.

## Decide and correct

- **CHANGES REQUIRED** — a material defect, failed mandatory gate or demonstrated unmet criterion. Identify the first reproducible divergence. Within authorization, [fix the cause](../rill/references/pstack/principle-fix-root-causes.md), demonstrate failure before and success after, retest adjacent paths and repeat candidate-bound checks and required review. Do not convert a failure to a limitation to get a pass.
- **BLOCKED** — name the missing prerequisite, denial or authority, consequence, responsible party and next safe step. Continue independent checks. Preserve any confirmed failures even when other evidence is blocked.
- **PASS** — all mandatory criteria have sufficient current evidence at the required class and any required review is complete. A minor preference that violates no criterion is not grounds for a rewrite. Skipped, stale, mixed-head, misclassified or wrong-oracle evidence cannot pass.

For example, when an installed command lists an extension but invoking it cannot load a required reference, record the failing invocation, inspect the packaged paths, repair the missing reference and repeat the installed journey. A successful listing alone does not change the verdict.

An explicit Owner scope decision may authorize an engineering-only integration stage while strict, runtime or business acceptance remains open, or settle a release while deferring a precisely named behavioral unknown. Record the exact authorized scope, candidate and remaining UNVERIFIED items; do not repeat routine per-step questions, treat the decision as evidence of the capability or convert an unknown to PASS. Never waive a mandatory native check.

Rill policies and Skills cannot inherently enforce model compliance, the semantic correctness of an acceptance oracle, host permissions, native check results, installed behavior, independent review or business acceptance. State that limit and rely on native controls and actual evidence.

Put findings, exact candidate, actual retest, outstanding limits and recovery in the PR. Keep requirements in the Issue. A phase verdict does not grant publication, merge, live operation, Owner acceptance or closure authority.
