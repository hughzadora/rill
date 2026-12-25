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

- Prior releases remain immutable.
- Consumers are not auto-migrated.
- A `main` branch update or Marketplace sync is not claimed safe without native verification.
- Candidate verification entry from the repository root: `mise install`, `bun install --frozen-lockfile`, `mise run verify`. Report actual results.
