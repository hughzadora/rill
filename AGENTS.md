# AGENTS.md

Quick entry for agents in this repository.

1. **Owner Issue first.** Read the complete owning GitHub Issue body and comments; reconcile later Owner decisions before acting. The Issue owns requirements and authorization.
2. **Verify natively.** From the repository root, run the candidate verification entry:

   ```sh
   mise install
   bun install --frozen-lockfile
   mise run verify
   ```

   [Turbo](turbo.json) coordinates root checks and the TypeScript workspace. Report actual outcomes and distinguish local evidence from hosted verification.

3. **Follow the [bundled handbook](plugins/rill/skills/rill/references/engineering.md).** Keep the [main Skill](plugins/rill/skills/rill/SKILL.md) usable from the installed plugin. Follow [contributor instructions](.github/CONTRIBUTING.md) for native adoption and isolated marketplace checks.
4. **Safety.** Never bypass checks, expose secrets or publish without authorization. Redact evidence and keep private commercial records and private identifiers out of public results. Prior releases are immutable.
