---
name: rill
description: Opt-in bundled engineering workflow for turning a request into an agreed GitHub Issue and verified delivery. Use when explicitly selected or adopted as the project fallback, not as a mandatory router.
---

# Rill

This is the self-contained native marketplace fallback. Use it only when explicitly selected or adopted by the consumer project; do not automatically invoke it for normal work or combine it with separately installed upstream methods. When selected, start in the consumer project. Read the [engineering handbook](references/engineering.md) and local instructions. Use the installed files linked below, not a maintainer checkout, separate plugin or remembered summary. Resolve links relative to the file containing them.

## Research before writing

1. Read available repository and worktree state, the owning Issue and comments when one exists, linked PR discussions, reviews and open threads. Reconcile decisions, dependencies and approvals. On resume verify the checkpoint against actual state. Discover only the facts and native capabilities needed for the current decision; defer build-tool and runtime inventory until the approved plan needs them.
2. Trace the user entry through source, tests and configuration. Inspect the relevant native platform and maintained precedent. Find an example or counterexample that tests the request's premise. Separate observed facts (with sources), inferred intent, proposed defaults and genuinely unknown decisions. Don't ask for retrievable facts.
3. Classify by what's unresolved, not sentence length. A permission to edit is not a product decision. A missing record is not a blank authorization: research and prepare the Issue text, but do not silently invent or publish scope. If a native read or tool is denied, do not try equivalent commands or adjacent paths. Use already available facts, record material unknowns and move to the decision or stop the dependent path. Do not spend the discovery turn probing unrelated tools or the host filesystem.

## Choose the next action

- **Specified mechanical fix:** if behavior, boundaries, authority and a check are clear, take one [direct cycle](#execute-and-verify). No design ceremony. If a material ambiguity surfaces, stop the affected work and switch to discovery.
- **Explicitly approved throwaway spike:** bound the question, time, cost and stop/go observation. Isolate it, report what it showed and stop. Keeping it is a new production decision.
- **Substantive or underspecified work:** automatically use **both** [grilling](../grilling/SKILL.md) and [brainstorming](../brainstorming/SKILL.md) before implementation. Load both complete texts now. Use native Skill invocation where supported; where only manual invocation is exposed, read and apply the linked method as instructions, not a simulated invocation. If required content is unavailable, report the gap rather than improvising a substitute.

Use the grilling tree inside brainstorming, not two interviews. Establish the why and challenge assumptions before pitching solutions. Compare real alternatives and consequences. Resolve only the independent material frontier via native structured choices. Offer [visual comparison](../visual-companion/SKILL.md) when seeing the options matters. Do not scaffold, install, code or invoke implementation tools before the design gate. Preserve an existing explicit approval of the same design; neither silence nor a request to work autonomously is a waiver. An explicit opt-out never grants missing authority or resolves an unspecified material contract.

## Task contract

The **owning GitHub Issue body is the design and task prompt**. For substantive work, write the proposed design there within authorization, distinguishing proposals from decisions. If writes are unavailable, show the proposed body without claiming persistence; hold work requiring the missing record. Do not create a competing spec, plan file or progress ledger.

- Who needs what outcome, why now, and what would constitute failure even if the code works?
- What exists today? Cite relevant behavior and prior art. Separate facts, assumptions, agreed requirements, non-goals and delegated choices.
- Which alternatives were considered, which approach was chosen and why? Define architecture, interfaces, data ownership, dependencies, constraints, compatibility, budget and authority boundaries.
- Name deliverables and independently testable outcomes. Give concrete inputs, expected results, important failures, applicable quality gates, migration, recovery steps and stop conditions.

Could a builder act without guessing? Apply the brainstorming builder check for projects. Reconcile the approved text in the same Issue. Then use the full [writing-plans](../writing-plans/SKILL.md) method for the implementation plan in that record or native tasks. Never treat approval of an idea as approval of an unseen design.

## Execute and verify

Read the linked pstack principles in full at the point of use. These are bundled reference files, not extra commands. Keep one responsible agent. For a model with limited context, give each unit the agreed interfaces, exact assertions and a short feedback loop; do not relax the checks or switch models.

1. For multiple steps, [sequence verifiable units](references/pstack/principle-sequence-verifiable-units.md). Use [boundary discipline](references/pstack/principle-boundary-discipline.md) for external data. For an approved replacement use [rebuild](../rebuild/SKILL.md); for workflow work use [GitHub Actions](../github-actions/SKILL.md).
2. [Test behavior](references/pstack/principle-test-behavior-not-implementation.md) through the real entry. Observe the missing behavior, make the smallest complete change, rerun that check and applicable native gates. Preserve unrelated work.
3. On failed acceptance, record expected versus observed and [fix root causes](references/pstack/principle-fix-root-causes.md). Reproduce, correct within scope and rerun the failing journey plus affected checks. After two failures with the same cause, stop that path and [attack the premise](references/pstack/principle-attack-the-premise.md) before changing strategy. Report a concrete blocker if unresolved.
4. [Prove it works](references/pstack/principle-prove-it-works.md) on the exact candidate. Use [phase acceptance](../phase-acceptance/SKILL.md) for an integrated milestone. Record actual outcomes, limitations, required review and recovery in the PR. Complete only authorized delivery. No green claim for a skipped check, stale result or unobserved user outcome.
