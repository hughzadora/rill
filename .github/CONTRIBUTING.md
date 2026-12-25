# Rill Engineering Handbook

Authoritative, compact engineering rules for Rill. The owning GitHub Issue owns requirements and authorization; the Pull Request owns implementation and exact-candidate evidence. This handbook defines the outcome contract; executable project-native gates prove it.

## Mandatory requirements

| Area                    | Requirement                                                                                                                                                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quality floor           | Mandatory lint, format, type, security, tests, accessibility, privacy, reliability, recovery and release gates are requirements. Never weaken or skip an applicable outcome. Change an enforcement tool only with equivalent demonstrated assurance. |
| Secrets                 | Run Gitleaks. Redact sensitive output. Never place credentials, tokens, private paths or customer data in commits, PRs, Issues or artifacts.                                                                                                         |
| Editor baseline         | Enforce EditorConfig with a checker for encoding, line endings, indentation and final newline.                                                                                                                                                       |
| TypeScript architecture | Run both Knip and dependency-cruiser. Unused files, unused dependencies and forbidden dependency edges fail.                                                                                                                                         |
| Native verification     | Run the project's native lint, format, type, tests and CI on the exact candidate SHA. A changed candidate invalidates candidate-specific evidence.                                                                                                   |
| Commits                 | Use Conventional Commits with non-empty `Why:` and `How:` sections; commitlint enforces the message.                                                                                                                                                 |
| Integration             | Work on a task branch and open a PR. Preserve the exact-head guard. Never push development directly to the default branch.                                                                                                                           |
| Security and recovery   | Verify relevant negative, failure, privacy, accessibility and recovery cases. Keep a supported rollback path.                                                                                                                                        |
| Authority               | Never bypass checks, force-merge, self-approve or fabricate evidence. No extra mandatory role: Architect, independent review and Advisor are optional unless the owning contract or material risk requires them.                                     |

## Repository portal

Every project's README is its front door: identity and value, honest status badges, supported features and platforms, a reproducible quick start, usage, a meaningful diagram or screenshot where helpful, links to development, support, recovery and license. Keep the critical information readable without images. Use relative links for repository pages and real, current status for badges.

Every README includes **Acknowledgments**: name the original authors and substantive upstream inspirations or adaptations, link the source, and preserve applicable attribution, asset provenance and license notices. Do not imply original authorship of reused work.

## Default reference configuration

Defaults are reference choices, not a replacement for project-native tools.

| Stack or area           | Default                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | Bun, Oxlint, Oxfmt beta with a tested pin, tsrs, mise, Lefthook                                           |
| Python                  | uv, Ruff, ty, pytest                                                                                      |
| Rust                    | Cargo, rustfmt, clippy                                                                                    |
| ERP                     | Upstream Bench                                                                                            |
| Platform                | GitHub; Cloudflare where applicable                                                                       |
| Versions                | Current stable compatible tool versions pinned and locked by the project; never coupled to a Rill release |
| Node                    | Permitted only for required dependency-cruiser compatibility                                              |

## Adopt the native reference

1. In the consuming repository, retain its own manifests, lockfiles, supported stack and protections. For TS/JS, copy the applicable EditorConfig, Oxc, Knip, dependency-cruiser, commitlint and Lefthook configurations; adapt the example source paths and architecture rules to the real project.
2. Merge the relevant dependencies and verification scripts from [package.json](../package.json) rather than overwriting product metadata. Use the repository's supported tool installer; [mise.toml](../mise.toml) is the pinned Rill reference, not a consumer requirement. Generate and commit the consumer's own locks.
3. Adapt the [CI workflow](workflows/ci.yml) to run the same applicable gates in the consumer. Run frozen install, verification, a valid commit and negative gate probes before integrating the task PR. Do not copy the example quantity domain or change unrelated settings.

## Delivery method

- **Small or throwaway change:** attempt directly, capture quick evidence and stop at a bounded point. Never claim production outcomes.
- **Large change:** phase only when each phase has a distinct verifiable outcome.
- **Agent setup:** use the [original pstack](https://github.com/cursor/plugins/blob/main/pstack/README.md) with the existing host. In Claude Code: `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:setup-pstack` and `/pstack:poteto-mode`. Verify actual host support elsewhere; do not install redundant ports or another runtime. Configure only available budget/model roles, preserving objective gates. Use stronger judgment for complex or high-risk work and economical models for bounded changes.
- **Self-evolution:** evolve in order: architecture and types → tests, lint and CI → minimal skill.
- **Failure handling:** after two unsuccessful same-cause attempts, switch strategy. Do not repeat unchanged commands or edits.

## Records and privacy

- The Issue owns requirements and authorization; update durable scope in the Issue body.
- The PR owns implementation, verification evidence, limitations and recovery.
- Do not create parallel custom documentation; use native Issues, PRs and artifacts.
- Respect repository visibility and purpose. Keep private commercial details, secrets, private identifiers and internal data out of public repositories and public evidence.

## Release and migration

- Prior releases remain immutable. For the old implementation, use the [v0.1.45 tagged install guide](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md) and [release assets and checksums](https://github.com/hughzadora/rill/releases/tag/v0.1.45), not the candidate branch. Verify downloaded checksums before use.
- Consumers are not auto-migrated. Adopt native gates on a task PR against the existing product contract and prove old protection outcomes remain enforced before removing obsolete integration.
- The historical marketplace follows `main` by default; a frozen tag does not preserve those subscriptions. A breaking landing requires a verified isolated Claude tag-ref installation and skill invocation, and a separately verified Codex Workspace fallback or an explicit Owner decision. Never test by syncing a live workspace.
- Candidate verification entry from the repository root: `mise install`, `bun install --frozen-lockfile`, `mise run verify`. Report actual results.
