---
name: grilling
description: >-
  Grill the user relentlessly about a plan, decision, or idea. Use when the user
  wants to stress-test their thinking, or uses any 'grill' trigger phrases.
disable-model-invocation: true
---

# Grilling

Stress-test the plan, decision, or idea the user identified. Treat it as a
**design tree**: every decision branches into the decisions that depend on it.

Work in **rounds**. The **frontier** is every unresolved decision whose
prerequisites are settled, so it can be considered without guessing at other
answers. First investigate the facts needed for the frontier and resolve routine
technical details yourself. Only unresolved material Owner decisions remain in
the frontier to ask.

## Rill interaction profile

- **Facts are yours.** Inspect the repository, project records, and tools.
  When a
  frontier decision needs external or broad contextual research, dispatch a
  fresh-context sub-agent to find facts rather than asking the Owner.
- **Routine choices are yours.** Resolve routine technical details and
  reversible
  choices yourself.
- **Ask only material Owner decisions.** Ask only when an unresolved product,
  scope, architecture, risk, cost, privacy, security, or authorization choice
  changes the outcome and only the Owner can decide it.
- **Use the native selection interface.** Put each such decision in Claude
  Code's
  `AskUserQuestion`, with 2–4 concrete options, the recommendation first marked
  `(Recommended)`, and the consequences stated. Do not solicit decisions through
  conversational text. If the tool is unavailable, report the blocker and pause
  only the work that depends on that decision.

## Rounds

Present the whole current frontier in one `AskUserQuestion` call when possible.
If it exceeds one call, split it into multiple calls for the same round. Do not
ask a question whose prerequisites are unresolved in that round. After any Owner
decisions, recompute the frontier and repeat only if another material Owner
decision is now unblocked. Decisions the agent can resolve do not require a
question or confirmation.

## Done

Finish when every material branch is either resolved by evidence and agent
judgment or decided by the Owner. Summarize the recommendation and evidence,
then
continue with the authorized work. Do not add a final confirmation gate, a
written design, or a plan solely because this skill was invoked.
