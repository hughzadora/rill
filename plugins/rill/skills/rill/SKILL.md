---
name: rill
description: Execute authorized software work through verified delivery.
---

# Rill Action Workflow

Apply the mandatory global Core Principles and the
[Engineering Standard](references/engineering.md). The consumer repository and
installed Rill release are authoritative; never require a Rill source checkout
or maintainer cache in a consumer session.

## 1. Intake

Read project instructions, the complete owning Issue and comments, and any
linked PR discussion, reviews and unresolved threads.
Inspect actual GitHub metadata and relationships where supported: type,
labels, milestone, project, parent/sub-issues, dependencies, assignees and
PR links. Identify missing or contradictory metadata; repair task-owned
records within authorization.
Confirm repository identity, current default branch, working tree, task
branch, actual tools/MCPs, permissions and acceptance criteria.
Derive the intended user outcome and smallest complete delivery unit. Do not
create duplicate trackers or ceremony.

## 2. Decide

Resolve routine product/technical facts and reversible choices independently.
Architect is optional. A solo agent must be able to perform analysis,
architecture, implementation, verification and delivery.
Research Claude/GitHub native capabilities and maintained upstream tools
before proposing custom code. No Rill runtime, loop engine, task engine,
permission engine or platform replacement.
Use native Owner choice UI only for material decisions. Do not conduct
conversational interrogations or stop unrelated work.

## 3. Execute

Use the most efficient available tools; use correctly scoped CodeSearch MCP
for code retrieval when available, modern shell utilities for local search
and structured data tools for machine-readable records.
Implement in coherent slices; keep tests aligned to public behavior and
acceptance.
On failure: classify cause, inspect evidence, change a material hypothesis,
then retry. After two unsuccessful same-cause repair attempts, stop that
path and change strategy or record a concrete blocker. Never loop unchanged
commands/edits or skip required gates.
Continue all independent authorized work through context compaction, temporary
failures and partial blockers.

## 4. Verify

Run the project's mandatory quality gates. Preserve all Rill-mandated lint,
formatting, type, security, test, commit, version, Git hygiene and release
requirements.
Verify relevant user journeys, failure states, security/privacy, recovery and
accessibility.
Bind CI and any required independent review to the exact current candidate
SHA.
Do not equate green CI with product acceptance or a source checkout with
consumer isolation.

## 5. Deliver

Use a task branch and PR as the normal integration boundary. Never push
development directly to default. Auto-merge and Rulesets are not universal
requirements; use the repository's actual supported integration method.
Complete authorized commits, pushes, PR updates, failed-job retries, merge
where authorized, release and cleanup without per-action confirmation.
Issue = requirements/authorization. PR = implementation and delivery evidence.
Use native PR closing keywords to link completed Issues.
Do not finish while authorized deliverables or mandatory acceptance remain
outstanding. Persist exact state and resume evidence if a hard session
boundary intervenes.
Report only verified outcomes, evidence, remaining limitations and decisions
requiring Owner authority.

## Skill routing

- `rill:brainstorming`: material product/architecture decision unresolved.
- `/rill:grilling`: only when explicitly requested by the user.
- `rill:github-actions`: any Actions workflow/action task.
- `rill:rebuild`: approved subsystem replacement.
- `rill:phase-acceptance`: integrated parent/phase acceptance.
  `rill:visual-companion`: only when its visual sharing capability is materially
  useful.

Owner communication is concise Simplified Chinese. Engineering artifacts are
English.
