---
name: grilling
description: Stress-test a plan or decision when the user explicitly asks for critique or grilling.
disable-model-invocation: true
---

# Grilling

Use this skill only when the user asks to grill or stress-test a plan, proposal,
or decision. It is a focused critique, not a required step in the Rill workflow.

First inspect the relevant repository facts and constraints. Identify the
assumptions, dependencies, feasibility questions, risks, costs, and maintenance
concerns that could change the recommendation. Separate verified facts from
unresolved choices. Resolve routine technical details yourself.

If a material product or risk decision remains for the Owner, explain the
consequence and ask through Claude Code's native `AskUserQuestion` interface.
Otherwise give a concise assessment, recommendation, and evidence. Do not create
a questionnaire or require a written design, approval gate, or plan as a side
effect of using this skill.
