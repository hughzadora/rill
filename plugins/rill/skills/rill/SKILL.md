---
name: rill
description: Apply Rill's research-first, local-first engineering judgment and deliver verified work.
---

# Rill

Read [engineering policy](references/engineering.md) and the repository's own
instructions. Load the [Claude Code adapter](../../adapters/claude-code.md) when
using host-specific capabilities.

## Work

- For a clear, bounded request, inspect the relevant files, make the smallest
  complete change, and verify its observable behavior.
- For new capabilities or material changes, inspect the current
  implementation, local tools and native host capabilities, then maintained
  upstream options. Verify relevant claims against original sources. State the
  concrete gap before adding custom logic. Stop researching when the evidence
  is sufficient.
- Resolve facts and routine, reversible technical choices from the repository
  and tools. Ask the Owner only when an unresolved product, scope, architecture,
  security, privacy, risk, cost, or authorization decision would change the
  result. Use the host's native question interface.
- Follow the repository's issue, branch, review, verification, release, and
  recovery rules. Do not invent a parallel tracker or impose a process the
  repository does not require.
- Verify the exact candidate with the applicable deterministic checks and
  observable behavior. Report what the evidence proves, skipped checks, and
  remaining limitations. Record durable decisions and evidence in the owning
  issue or pull request.

Use `grilling` only when the user asks to stress-test a plan or decision. Use
`visual-companion` when seeing a mockup or visual comparison would help the user
decide. It is optional, and its server must follow the repository's
authorization and security boundaries.

## Result

Report concisely in Simplified Chinese: status, completed work, verification,
and any material risk or blocker. Include only applicable details and link
durable evidence.
