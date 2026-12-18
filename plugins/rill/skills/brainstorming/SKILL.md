---
name: brainstorming
description: Resolve material product and architecture uncertainty.
---

# Brainstorming

Use when product intent or a material design choice is unresolved. Inspect
existing project context, upstream options and constraints before involving
the Owner.

- Resolve routine facts and technical choices yourself.
- Compare viable approaches; quantify cost, complexity, risk, user impact and
  maintenance where evidence permits.
- Prefer native host capabilities and mature upstream solutions. Reject bespoke
  infrastructure without a demonstrated gap.
- Identify dependencies and decisions that truly require Owner authority.
- Present Owner decisions through the host native structured choice interface.
  On Claude Code use `AskUserQuestion`; do not conduct conversational Q&A or
  interrupt unrelated work.
- Keep output compact: decision table, recommendation, evidence and unresolved
  Owner choices.
- Once the Owner decides, continue authorized work. Brainstorming is not a
  substitute for implementation or delivery.
