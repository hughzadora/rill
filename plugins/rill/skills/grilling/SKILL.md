---
name: grilling
description: >-
  Stress-test a plan, decision or idea when the Owner explicitly requests
  grilling or a structured decision review.
disable-model-invocation: true
---

# Grilling

Stress-test the plan, decision or idea until the material decision tree is
resolved. Map this as a **design tree**: every decision branches into the
decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose
prerequisites are already settled: the questions you can ask _now_ without
guessing at answers you haven't heard yet. Present the whole independent
frontier in one round through Claude Code's native `AskUserQuestion`
interface. Give each question a clear title, concrete options and a
recommendation. Then wait
for the Owner's structured choices before the next round.

Represent each round in the native structured choice interface. Each question
must include:

| Field          | Purpose                                                |
| -------------- | ------------------------------------------------------ |
| Title          | Short, specific decision name.                         |
| Body           | Context, constraints and consequences.                 |
| Options        | Concrete, mutually distinguishable choices.            |
| Recommendation | First option, marked `(Recommended)`, with the reason. |

Place the recommended option first. The native UI records the selection; do
not render the round as conversational numbered questions or yes/no chat
prompts.

Each round the Owner answers through the native interface and reshapes the
tree: settled decisions push the frontier outward and unblock questions that
depended on them. Recompute the frontier and ask the next round. A question
whose answer depends on another question still open in this round belongs to a
_later_ round, not this one.

Finding _facts_ is the agent's job, never the Owner's. When a frontier
question needs a fact from the environment (filesystem, project, tools or
external sources), inspect it using the capabilities actually available in the
current session. A fresh-context subagent is optional only when native support
exists and parallel work is worth its coordination cost. Do not ask the Owner
for facts the agent can retrieve. The _decisions_ belong to the Owner: present
material choices through the native interface and wait for those choices.

The stress test is done when the frontier is empty: every material branch of
the design tree has been visited, relevant facts have been looked up, and no
material assumption remains silent. Do not add a second conversational
confirmation gate. Summarize the resolved tree and continue the authorized
work.
