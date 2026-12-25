# AGENTS.md

Quick entry for agents in this repository.

1. **Choose the direct native route.** Research the actual repository, requirements and authority first. For a settled mechanical fix or an already approved design, implement the agreed scope with native tools, tests and gates; do not reopen settled decisions. For substantive unresolved intent, use the full original Matt Pocock grilling and Superpowers brainstorming methods directly when available. Resolve only material decisions via the native structured choice interface and use writing-plans for verifiable units after agreement. Put design and plan output in the owning Issue or native task, not duplicate documents. [The optional APM reference](apm.yml) installs the pinned originals; it is not required for routine work. Do not auto-install Skills or mix the direct upstream route with Rill's [explicit bundled fallback](plugins/rill/skills/rill/SKILL.md). If the required method or choice interface is unavailable, report the gap and continue independent settled work; do not guess a product decision.
2. **Owner Issue first.** Read the complete owning GitHub Issue body and comments; reconcile later Owner decisions before acting. The Issue owns requirements and authorization.
3. **Verify natively.** From the repository root, run the candidate verification entry:

   ```sh
   mise install
   bun install --frozen-lockfile
   mise run verify
   ```

   [Turbo](turbo.json) coordinates root checks and the TypeScript workspace. See the [architecture map](docs/architecture.md) for authority, dependencies, and the active convergence record. Report actual outcomes and distinguish local evidence from hosted verification.

4. **Apply the [engineering standard](plugins/rill/skills/rill/references/engineering.md).** It governs outcomes independently of the method route. Keep the optional bundled fallback usable from its installed plugin; follow [contributor instructions](.github/CONTRIBUTING.md) for upstream installation and isolated native marketplace checks.
5. **Safety.** Never bypass checks, expose secrets or publish without authorization. Redact evidence and keep private commercial records and private identifiers out of public results. Prior releases are immutable.
