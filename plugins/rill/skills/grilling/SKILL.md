---
name: grilling
description: Stress-test plans only when the user explicitly asks.
disable-model-invocation: true
---

# Grilling

Use only when the user explicitly requests a plan/decision stress test.

- Inspect project facts and upstream capabilities before asking anything.
- Resolve routine decisions independently.
- Identify material branches, consequences, dependencies and risks.
  Present only decisions that require Owner authority, using the host's native
  structured choice interface (Claude Code `AskUserQuestion`). Never use
  open-ended conversational interrogation or repetitive confirmation.
- Bundle independent decisions where useful; pause only dependent work.
  Use compact decision tables. Stop when material decisions are resolved, then
  continue authorized execution.
