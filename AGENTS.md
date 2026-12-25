# AGENTS.md

Quick entry for agents in this repository.

1. **Owner Issue first.** Read the complete owning GitHub Issue body and comments; reconcile later Owner decisions before acting. The Issue owns requirements and authorization.
2. **Verify natively.** From the repository root, run the candidate verification entry:

   ```sh
   mise install
   bun install --frozen-lockfile
   mise run verify
   ```

   Report actual outcomes; never claim a pass without evidence.

3. **Follow the handbook.** [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md) is the authoritative engineering handbook. It defines the outcome contract; project-native checks are authoritative.
4. **Safety.** Never bypass checks, expose secrets or publish without authorization. Redact evidence and keep private commercial records and private identifiers out of public results. Prior releases are immutable.
