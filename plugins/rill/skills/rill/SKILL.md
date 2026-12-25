---
name: rill
description: Use for an explicitly selected Rill delivery workflow or substantive work requiring coordinated research and verification. Invoke Explore once before unresolved design; settled routine fixes use native tools without invoking Rill.
---

# Rill

Use the native marketplace methods in the consumer project. Read the
[engineering handbook](references/engineering.md) and local instructions.
Use the installed files linked below, not a maintainer checkout, separate
plugin or remembered summary. Resolve links relative to their containing file.

## Choose the next action

Inspect the owning Issue and later decisions, current worktree and relevant
user entry enough to classify scope. A permission to edit is not a product
decision. Never infer approval from brevity. Discover only facts needed now;
do not probe unrelated tools or the host filesystem.

- **Specified mechanical fix:** if behavior, scope, authority and a check are
  clear, take one [direct cycle](#execute-and-verify), unless research was explicitly requested. No discovery ceremony.
- **Already approved design:** preserve the approval unless a new material issue or explicit exploration request requires investigation. If the agreed design
  requires verifiable units, use the complete [writing-plans](../writing-plans/SKILL.md)
  method in the owning Issue or native tasks, then proceed through the native
  delivery cycle.
- **Explicit research-only, substantive/underspecified, architecture replacement
  or technology selection:** invoke the complete [Explore](../explore/SKILL.md)
  method once. Explore uses the configured authorized Advisor role where
  available for read-only external research and routes unresolved
  material intent to the adapted grilling and brainstorming pair in one native
  decision flow. Do not start a separate discovery interview or duplicate its
  research. When Explore already ran for this request, reuse its findings,
  decisions and plan rather than repeating the intake.
- **Explicitly approved throwaway spike:** bound question, time, budget and the
  stop/go observation. Isolate it, report actual findings and stop. Keeping it
  is a new product decision.

If a tool or native permission is denied, do not use equivalent commands or
adjacent paths to evade it. Record the material unknown, continue independent
work and stop the dependent path. Preserve approved decisions and stop
research-only work at the research result. Follow the handoff from Explore;
only proceed when the owning contract and authority are settled.

## Task contract

The **owning GitHub Issue body is the design and task prompt**. For substantive work, write the proposed design there within authorization, distinguishing proposals from decisions. If writes are unavailable, show the proposed body without claiming persistence; hold work requiring the missing record. Do not create a competing spec, plan file or progress ledger.

- Before writing candidate criteria, classify proportional scope: core product
  outcomes and mandatory quality/security/recovery safeguards versus
  marginal conveniences. Use the simplest maintained native mechanism; omit a
  marginal capability with no proportionate native support and record the
  limitation rather than adding infrastructure. Core safeguards are never waived.
- Who needs what outcome, why now, and what would constitute failure even if the code works?
- What exists today? Cite relevant behavior and prior art, and separate a stale
  or inherited implementation from the independent target. Separate facts,
  assumptions, agreed requirements, non-goals and delegated choices.
- Which alternatives were considered, which approach was chosen and why? Define
  architecture, interfaces, data ownership, dependencies, constraints,
  compatibility, budget and authority boundaries.
- Define the independent target and falsifiable acceptance before
  implementation. For each material promise, keep the design-to-implementation
  trace in this Issue/PR: native owner or entry/gate, positive and negative
  witness, and what would still be failure even if the code works. No permanent
  traceability registry.
- Name deliverables, applicable evidence classes (deterministic local gate,
  hosted check, installed/host behavior, named independent review,
  Owner/business acceptance), concrete inputs, expected results, important
  failures, migration, recovery steps and stop conditions. Where replacing or
  retiring a capability, require active-caller and entry-point absence.

Could a builder act without guessing? Apply the brainstorming builder check for projects. Reconcile the approved text in the same Issue. Then use the full [writing-plans](../writing-plans/SKILL.md) method for the implementation plan in that record or native tasks, once; if brainstorming already initiated it, reuse its result. Never treat approval of an idea as approval of an unseen design.

## Execute and verify

Read the linked pstack principles in full at the point of use. These are bundled reference files, not extra commands. Keep one responsible agent. For a model with limited context, give each unit the agreed interfaces, exact assertions and a short feedback loop; do not relax the checks. Use the authorized Advisor route only for consequential exploration; do not switch models to evade a failure.

1. For multiple steps, [sequence verifiable units](references/pstack/principle-sequence-verifiable-units.md). Use [boundary discipline](references/pstack/principle-boundary-discipline.md) for external data. For an approved replacement use [rebuild](../rebuild/SKILL.md); for workflow work use [GitHub Actions](../github-actions/SKILL.md).
2. [Test behavior](references/pstack/principle-test-behavior-not-implementation.md) through the real entry. Observe the missing behavior, make the smallest complete change, rerun that check and applicable native gates. Preserve unrelated work.
3. On failed acceptance, record expected versus observed and [fix root causes](references/pstack/principle-fix-root-causes.md). Reproduce, correct within scope and rerun the failing journey plus affected checks. After two failures with the same cause, stop that path and [attack the premise](references/pstack/principle-attack-the-premise.md) before changing strategy. Report a concrete blocker if unresolved.
4. [Prove it works](references/pstack/principle-prove-it-works.md) on the exact candidate. Use [phase acceptance](../phase-acceptance/SKILL.md) for an integrated milestone. Record actual outcomes, limitations, required review and recovery in the PR. When independent review is required, have it interrogate the target, acceptance oracle and scope coverage before the implementation diff; after corrections repeat only affected outcomes for the new head and state which earlier evidence remains valid. Complete only authorized delivery. No green claim for a skipped check, stale result, wrong oracle or unobserved user outcome. At actual completion apply the handbook’s [conditional Skill retrospective](references/engineering.md#reference-defaults-and-extensions) only when warranted; it is not a new delivery phase.
