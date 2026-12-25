# Rill

**English** | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

**Engineering Standard & Native Reference Configuration.**

Rill defines mandatory engineering outcomes and a native-first reference configuration for agent-driven software delivery. It guides decisions and verification; each host and consuming project keeps its own tools, permissions, configuration and quality gates. Rill is not an agent runtime or a replacement CI/CD platform.

## Navigation

- [Purpose](#purpose)
- [Architecture](#architecture)
- [Feature matrix](#feature-matrix)
- [Quick start](#quick-start)
- [Historical baseline](#historical-baseline)
- [Documentation and support](#documentation-and-support)
- [About and acknowledgments](#about-and-acknowledgments)
- [License](#license)

## Purpose

- Make quality, security, privacy, reliability and recovery outcomes explicit and mandatory.
- Keep engineering execution native to the host and consuming project.
- Provide a small default reference configuration that projects pin, lock and verify themselves.
- Keep delivery evidence tied to the owning Issue and the exact candidate.

## Architecture

![Rill architecture: GitHub Issue to pstack or Agent, native project and gates, PR/CI, authorized release/deploy, with feedback to project tests and invariants](assets/architecture.svg)

Text fallback: `GitHub Issue → pstack / Agent → native project + gates → PR / CI → authorized release / deploy`; failures feed back to project tests and invariants.

## Feature matrix

| Area                    | Rill requirement                                                                      | Native owner                       |
| ----------------------- | ------------------------------------------------------------------------------------- | ---------------------------------- |
| Engineering outcomes    | Quality, security, privacy, reliability, recovery and release outcomes are mandatory. | Project, host, CI                  |
| Reference configuration | Default toolchains per stack; projects own compatible pins and locks.                 | Project manifests and locks        |
| Delivery flow           | Issue owns requirements; PR owns exact-head evidence; branch/PR integration.          | GitHub and host                    |
| Verification            | Native lint, format, type, tests and CI on the exact candidate.                       | Project gates and CI               |
| Safety                  | Redacted evidence, secret scanning, explicit rollback and immutable releases.         | Project gates and release workflow |
| Agent method            | Original pstack native setup, available model budgets, minimal skills.                | Supported host and agent           |

## Quick start

Run from the repository root with Git and mise installed. The reference targets Linux x64; other platforms are not verified. These are the candidate verification entry points; this page does not claim a result.

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

To adopt the configuration in another repository, use the [native adoption steps](.github/CONTRIBUTING.md#adopt-the-native-reference). A consuming project does not install Rill as a runtime or depend on a Rill release.

## Historical baseline

The immutable [v0.1.45 release](https://github.com/hughzadora/rill/releases/tag/v0.1.45) is the historical frozen baseline. It is an old reference, not a new release.

## Documentation and support

- [Engineering handbook and contribution standard](.github/CONTRIBUTING.md)
- [Agent entry point](AGENTS.md)
- [Native TypeScript reference](examples/typescript/)
- [Security](.github/SECURITY.md)
- [Issues](https://github.com/hughzadora/rill/issues) and [releases](https://github.com/hughzadora/rill/releases)

## About and acknowledgments

Rill is an independent, native-first engineering standard and reference configuration.

Historical inspiration and adapted work: Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack), [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195), [Matt Pocock's Skills](https://github.com/mattpocock/skills/tree/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf), and [actions-speedup](https://github.com/yuwen-cool/actions-speedup/tree/58ff99879eb3644566889831caf056f016bb3888). The [v0.1.45 adaptation and license record](https://github.com/hughzadora/rill/blob/v0.1.45/plugins/rill/README.md#acknowledgments) preserves the original authors, exact revisions and notices. Rill now adopts pstack directly instead of redistributing those previous skill adaptations.

Current direct tools and platforms: [GitHub](https://github.com), [Bun](https://bun.sh), [mise](https://mise.jdx.dev), [Oxc](https://oxc.rs), [Lefthook](https://github.com/evilmartians/lefthook), [Gitleaks](https://github.com/gitleaks/gitleaks), [Knip](https://knip.dev), [dependency-cruiser](https://github.com/sverweij/dependency-cruiser), and [EditorConfig](https://editorconfig.org).

## License

Rill is distributed under the [MIT License](LICENSE).
