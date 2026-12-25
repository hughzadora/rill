# AGENTS.md

The [engineering handbook](plugins/rill/skills/rill/references/engineering.md)
is the shared outcome standard. This file is the executable entry for Rill
maintenance, not a consumer-specific stack or a second policy.

## Intake and execution

1. Read the owning Issue body and comments, linked PR discussion/reviews and
   exact worktree state. For settled work, use native tools directly. For
   substantive or underspecified work, explicit exploration, architecture or technology decisions, use
   [Explore](plugins/rill/skills/explore/SKILL.md) once. Delegate read-only
   research to the configured authorized Advisor when available; verify
   actual sources and counterexamples, then use the full
   [grilling](plugins/rill/skills/grilling/SKILL.md) and
   [brainstorming](plugins/rill/skills/brainstorming/SKILL.md) pair for one
   native material decision frontier. Preserve approvals; use
   [writing-plans](plugins/rill/skills/writing-plans/SKILL.md) only for the
   agreed task. Research-only work stops at evidence.
2. Put requirements, accepted decisions and verifiable units in the owning
   Issue; put exact implementation, checks, material findings, limitations
   and recovery in its PR. Resolve routine choices independently. Ask the
   Owner only for an unresolved material decision, exceptional risk or actual
   missing authority. Do not add duplicate plans or trackers.
3. Work in an isolated task branch/worktree. For an approved replacement use
   [Rebuild](plugins/rill/skills/rebuild/SKILL.md): verify immutable fallback,
   account for all retained inputs, construct in a clean room, migrate callers,
   inspect actual artifacts and prove retired entry points and recovery. Use
   [GitHub Actions](plugins/rill/skills/github-actions/SKILL.md) for workflow
   changes. Never use act without explicit approval.
4. At the repository root, install the committed toolchain and dependencies,
   then run the native gate:

   ```sh
   mise install
   bun install --frozen-lockfile
   mise run verify
   ```

   [Turbo](turbo.json) coordinates real workspace dependencies and root checks.
   Bind hosted checks and required independent review to the actual PR head.
   Exercise user behavior and negative cases; diagnose the cause before
   retrying. Two unsuccessful same-cause attempts end that path, not all work.

## Native distribution and release

All nine Skills and both manifests form one native marketplace; use the
[contributor instructions](.github/CONTRIBUTING.md) to verify actual package
bytes, upstream fidelity and recovery. APM is maintainer-only source
provenance, never a consumer installation route. The reference is optional;
consumer manifests, pins and native gates remain authoritative.

Release only after explicit authority and exact required checks/review. Follow
the [release procedure](.github/CONTRIBUTING.md#publish-an-authorized-release).
Keep the previous tag and assets immutable. Do not publish a retired CLI or
Standard npm package that this repository no longer contains, silently migrate
consumer pins, change protected settings or conflate GitHub publication with
live Workspace sync or deployed product acceptance.

Use the handbook’s single English authority, project-portal/README-mirror rule, Owner dialogue format and conditional Skill retrospective. Do not create duplicate definitions or review ceremony.
Never bypass native permissions, expose secrets or put private commercial
data in public evidence. Record unfinished work as unfinished and continue
independent authorized work. See [architecture](docs/architecture.md).
