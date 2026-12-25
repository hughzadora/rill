---
name: phase-acceptance
description: Assess an integrated phase or milestone against its owning outcome and exact candidate evidence.
---

# Phase acceptance

Use after authorized children are integrated, not for every small change. Read the complete parent Issue, subsequent decisions, child outcomes, linked PR conversations, reviews and unresolved threads. Apply the [engineering handbook](../rill/references/engineering.md) and project contract. Verify the actual integrated branch, full SHA, tree and relevant release identity.

## Assess the product, not the checklist

1. For each required outcome identify the observable user action, expected result, candidate, actual command or native record, observed result and limitation. Inspect the integrated paths between children; individually green jobs do not prove the handoff. A fixture cannot establish real adoption.
2. Exercise the real installed entry with representative valid and invalid inputs. Where relevant test denial, interruption, retry, compatibility, keyboard access and recovery. Verify that a failed operation leaves the promised state. For releases compare digest, provenance, packaged contents and version, then exercise installation, update and fallback separately.
3. Review material architecture risks: conflicting authorities, boundary violations, unsafe dependencies, duplicate mechanisms or missing recovery. For replacements reconcile the [baseline and candidate](../rebuild/SKILL.md) against the approved dispositions. A surviving retired path or unapproved retention fails even if unrelated tests pass.
4. Separate deterministic local checks, hosted checks, actual host behavior, independent review, user evidence and Owner acceptance. When independence is required by contract or risk, verify that a non-implementer reviewed the exact SHA and resolved material findings. Advice, self-review and CI are not independent review. Do not invent a reviewer prerequisite.

## Decide and correct

- **CHANGES REQUIRED** — a material defect, failed mandatory gate or demonstrated unmet criterion. Identify the first reproducible divergence. Within authorization, [fix the cause](../rill/references/pstack/principle-fix-root-causes.md), demonstrate failure before and success after, retest adjacent paths and repeat candidate-bound checks and required review. Do not convert a failure to a limitation to get a pass.
- **BLOCKED** — name the missing prerequisite, denial or authority, consequence, responsible party and next safe step. Continue independent checks. Preserve any confirmed failures even when other evidence is blocked.
- **PASS** — all mandatory criteria have sufficient current evidence and any required review is complete. A minor preference that violates no criterion is not grounds for a rewrite. Skipped, stale or mixed-head evidence cannot pass.

For example, when an installed command lists an extension but invoking it cannot load a required reference, record the failing invocation, inspect the packaged paths, repair the missing reference and repeat the installed journey. A successful listing alone does not change the verdict.

An explicit Owner scope decision may settle a release or phase while deferring a precisely named behavioral unknown; record that decision and the remaining unverified capability. Do not treat that as evidence of the capability or waive a mandatory native check.

Put findings, exact candidate, actual retest, outstanding limits and recovery in the PR. Keep requirements in the Issue. A phase verdict does not grant publication, merge, live operation, Owner acceptance or closure authority.
