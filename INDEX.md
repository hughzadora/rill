# Rill Repository Index

This is the canonical source map for maintainers. Product users should start at
[README.md](README.md); consumers install the verified release and do not need
this source repository. For the delivery flow, see
[CONTRIBUTING](.github/CONTRIBUTING.md). Product and agent requirements remain in
the linked authoritative documents and GitHub issues.

## Product and documentation

| Path                                                                                                         | Responsibility                                                                     | When to use                                                  |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| [REVIEW.md](REVIEW.md)                                                                                       | Exact-candidate review priorities, finding format and merge authorization boundary | Review a substantive change or PR                            |
| [README.md](README.md)                                                                                       | English product overview and verified-release entry point                          | Evaluate Rill or start using a release                       |
| [README.zh-CN.md](README.zh-CN.md)                                                                           | Chinese mirror of the product README                                               | Read product information in Simplified Chinese               |
| [plugins/rill/README.md](plugins/rill/README.md)                                                             | Self-contained plugin release installation, rollback and Standard consumption      | Provision, install or recover a consumer release             |
| [plugins/rill/skills/rill/references/documentation.md](plugins/rill/skills/rill/references/documentation.md) | Authoritative portable documentation quality guidance                              | Create or materially update product documentation            |
| [docs/agent-development.md](docs/agent-development.md)                                                       | Repository architecture notes and engineering workflow context                     | Understand maintained implementation and delivery boundaries |
| [docs/native-isolation.md](docs/native-isolation.md)                                                         | Evidence and limits for Claude Code native isolation                               | Assess scoped native permission claims                       |

## Applications, packages and plugin

| Path                                     | Responsibility                                                         | When to use                                          |
| ---------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------- |
| [src/](src/)                             | Project manifest parsing, API metadata and shared app behavior         | Change project identity or API contract derivation   |
| [apps/api/](apps/api/)                   | Private Bun API for public project metadata and OpenAPI discovery      | Change API routes, response behavior or port startup |
| [packages/standard/](packages/standard/) | `@rill/standard` toolchain declaration schema and required tool list   | Change or consume the portable toolchain contract    |
| [plugins/rill/](plugins/rill/)           | Claude Code plugin adapter, user-facing Skills and evaluation fixtures | Change plugin guidance or host integration           |
| [scripts/](scripts/)                     | Metadata sync, packaging, release reconciliation and verification      | Diagnose a repository automation or release defect   |
| [test/](test/)                           | Root contract, release, workflow and visual companion tests            | Extend root behavior coverage                        |

## Configuration authorities and contracts

| Path                                                             | Responsibility                                                                       | When to use                                      |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------ |
| [package.json](package.json)                                     | Root `appMeta`, workspace declarations and exact JavaScript development dependencies | Change product metadata or root dependency pins  |
| [src/manifest.ts](src/manifest.ts)                               | Zod validation and derived application/release metadata                              | Change accepted project manifest contracts       |
| [toolchain/versions.json](toolchain/versions.json)               | Authoritative external tool pins and local minimums                                  | Change managed tool versions                     |
| [.bun-version](.bun-version)                                     | Exact Bun runtime version                                                            | Change or diagnose the Bun runtime contract      |
| [packages/standard/src/index.ts](packages/standard/src/index.ts) | Authoritative Standard schema and mandatory tool list                                | Change the public Standard API                   |
| [apps/api/src/server.ts](apps/api/src/server.ts)                 | API port input (`PORT`, default `3000`) and network listener                         | Configure or diagnose the local API process      |
| [apps/api/src/network.ts](apps/api/src/network.ts)               | Private client URL address selection                                                 | Change or diagnose advertised local network URLs |
| [turbo.json](turbo.json), [bun.lock](bun.lock)                   | Build graph and frozen dependency resolution                                         | Diagnose workspace build or dependency state     |

Rill has no consumer-specific plugin settings to configure. Claude Code controls
plugin scope, permissions and marketplace settings through its native CLI and
settings. `@rill/standard` validates a declaration; projects own actual commands,
native configuration, CI and failure/recovery tests.

## Agent instructions and reusable guidance

| Path                                                                                                                                 | Responsibility                                                       | When to use                           |
| ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------- |
| [AGENTS.md](AGENTS.md)                                                                                                               | Repository-wide authority, boundaries, quality floors and safety     | Before any Rill maintenance work      |
| [plugins/rill/skills/rill/SKILL.md](plugins/rill/skills/rill/SKILL.md)                                                               | Main portable engineering Skill and release-only consumer rules      | Deliver work in a consuming project   |
| [plugins/rill/skills/phase-acceptance/SKILL.md](plugins/rill/skills/phase-acceptance/SKILL.md)                                       | Evidence-based integrated phase acceptance workflow                  | Assess an approved phase or milestone |
| [plugins/rill/skills/rill/references/engineering.md](plugins/rill/skills/rill/references/engineering.md)                             | Engineering lifecycle, quality and defect discipline                 | Plan or review substantive work       |
| [plugins/rill/skills/rill/references/readme-template.md](plugins/rill/skills/rill/references/readme-template.md)                     | Adaptable product README example                                     | Draft a product README                |
| [plugins/rill/skills/rill/references/repository-index-template.md](plugins/rill/skills/rill/references/repository-index-template.md) | Adaptable source map example                                         | Create a repository index             |
| [plugins/rill/adapters/claude-code.md](plugins/rill/adapters/claude-code.md)                                                         | Claude Code native questions, tasks, permissions and Advisor mapping | Use Claude-specific host capabilities |

## Development and verification

| Path                                                         | Responsibility                                        | When to use                                     |
| ------------------------------------------------------------ | ----------------------------------------------------- | ----------------------------------------------- |
| [justfile](justfile)                                         | Existing developer and verification task entry points | Run a supported repository command              |
| [toolchain/check-bootstrap.ts](toolchain/check-bootstrap.ts) | Check installed bootstrap tool versions               | Diagnose `just install` or `just check` startup |
| [toolchain/tool.sh](toolchain/tool.sh)                       | Checksum-pinned release-binary tool provisioning      | Diagnose a managed verification tool            |
| [test/](test/)                                               | Root automated tests                                  | Add or investigate root contract coverage       |
| [packages/standard/test/](packages/standard/test/)           | Standard schema and consumer install tests            | Validate Standard contract changes              |
| [apps/api/test/](apps/api/test/)                             | API routes and response contract tests                | Validate API behavior changes                   |

Start with `just install`, then run `just check`. Before pushing a PR, run
`just workflow-lint`. Focused commands and the delivery lifecycle are documented
in [CONTRIBUTING](.github/CONTRIBUTING.md).

## Build and release

| Path                                                               | Responsibility                                                                 | When to use                                                                                    |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [scripts/package-release.ts](scripts/package-release.ts)           | Build versioned Standard and Skills archives from a commit                     | Diagnose artifact construction                                                                 |
| [scripts/release-sequence.ts](scripts/release-sequence.ts)         | Derive sequential version from verified main history                           | Inspect candidate release numbering                                                            |
| [scripts/release-reconcile.ts](scripts/release-reconcile.ts)       | Verify checks, tag, asset set and immutable release state                      | Diagnose publication reconciliation                                                            |
| [.github/workflows/ci.yml](.github/workflows/ci.yml)               | Exact-SHA hosted CI                                                            | Inspect required verification                                                                  |
| [.github/workflows/release.yml](.github/workflows/release.yml)     | Sequential immutable release publication                                       | Inspect authorized release automation                                                          |
| [.claude-plugin/marketplace.json](.claude-plugin/marketplace.json) | GitHub marketplace catalog that points consumers to the latest Release archive | Maintain the published catalog entry; consumers install through the GitHub Release marketplace |

Claude Code fetches and caches this public catalog from the Rill GitHub
repository as part of marketplace installation. The catalog provides the plugin
archive from an immutable Release; this does not establish source-access isolation.
Historical-version rollback is not currently supported by the documented
marketplace procedure. Never replace a published tag or assets; recover through
the existing reconciler.

## Security, operations and recovery

| Path                                                                                                                 | Responsibility                                    | When to use                                     |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| [.github/SECURITY.md](.github/SECURITY.md)                                                                           | Security boundaries and vulnerability reporting   | Assess or report a security issue               |
| [plugins/rill/skills/visual-companion/references/guide.md](plugins/rill/skills/visual-companion/references/guide.md) | Companion operation, keyed URL and network limits | Start, share or stop a visual companion session |
| [docs/native-isolation.md](docs/native-isolation.md)                                                                 | Native permission evidence and limits             | Assess a host boundary claim                    |
| [CONTRIBUTING](.github/CONTRIBUTING.md)                                                                              | Recovery, PR, verification and cleanup procedures | Deliver an authorized maintenance change        |

The Rill repository is public. Prompt instructions, local checkout deletion and
scoped credentials do not prevent public remote reads. Consumer sessions must use
verified releases and native controls that are actually effective in the host.

## Contribution and decisions

Scope, acceptance, dependencies and evidence live in GitHub:

- [Requirements baseline #32](https://github.com/hughzadora/rill/issues/32)
- [Phase 3.1 parent #35](https://github.com/hughzadora/rill/issues/35)
- [Open Rill issues](https://github.com/hughzadora/rill/issues)
- [Pull requests](https://github.com/hughzadora/rill/pulls)

Only the Owner closes #32. Keep #35 open for Architect review and actual
consuming-project evidence. Follow issue-specific contracts and the native
permissions and rules protecting `main` and release tags.
