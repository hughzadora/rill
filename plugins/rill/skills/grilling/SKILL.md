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
- **Use the appropriate Owner interface.** Use the host's native decision
  interface when available. Present viable alternatives and their consequences;
  recommend one when evidence supports it. Do not force a fixed option count.
  Otherwise ask one concise direct question. Pause only dependent work.

## Rounds

Present the currently actionable material decisions together when that reduces
Owner effort. Do not ask about a decision whose prerequisites are unresolved.
After an Owner decision, continue authorized work and revisit only a newly
unblocked material decision. Decisions the agent can resolve do not require
confirmation.

## Done

Finish when every material branch is either resolved by evidence and agent
judgment or decided by the Owner. Summarize the recommendation and evidence,
then
continue with the authorized work. Do not add a final confirmation gate, a
written design, or a plan solely because this skill was invoked.
