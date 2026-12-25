# AGENTS.md

Quick entry for agents in this repository.

1. **Start with Rill.** Before implementation, read and apply the candidate [main Skill](plugins/rill/skills/rill/SKILL.md). For substantive or underspecified requests, load the complete [grilling](plugins/rill/skills/grilling/SKILL.md) and [brainstorming](plugins/rill/skills/brainstorming/SKILL.md) methods, research first, and resolve material decisions before changing product behavior. A short request alone is not a specification. Keep a well-specified mechanical fix on the direct cycle.
2. **Owner Issue first.** Read the complete owning GitHub Issue body and comments; reconcile later Owner decisions before acting. The Issue owns requirements and authorization.
3. **Verify natively.** From the repository root, run the candidate verification entry:

   ```sh
   mise install
   bun install --frozen-lockfile
   mise run verify
   ```

   [Turbo](turbo.json) coordinates root checks and the TypeScript workspace. See the [architecture map](docs/architecture.md) for authority, dependencies, and the active convergence record. Report actual outcomes and distinguish local evidence from hosted verification.

4. **Follow the [bundled handbook](plugins/rill/skills/rill/references/engineering.md).** Keep the [main Skill](plugins/rill/skills/rill/SKILL.md) usable from the installed plugin. Follow [contributor instructions](.github/CONTRIBUTING.md) for native adoption and isolated marketplace checks.
5. **Safety.** Never bypass checks, expose secrets or publish without authorization. Redact evidence and keep private commercial records and private identifiers out of public results. Prior releases are immutable.
