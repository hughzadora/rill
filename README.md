# Rill

**English** | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

**Native-first engineering standard and optional Skills · unreleased candidate**

Rill defines a project-owned quality floor, not a mandatory agent framework. Execute settled work directly; use original upstream methods when product intent is unresolved. A Bun workspace demonstrates native checks with Turborepo, and an eight-Skill Claude Code/Codex marketplace package remains an optional self-contained fallback.

[Install](#quick-start) · [Try the entry](.github/CONTRIBUTING.md#exercise-the-installed-entry) · [Engineering handbook](plugins/rill/skills/rill/references/engineering.md) · [Architecture map](docs/architecture.md) · [Issues](https://github.com/hughzadora/rill/issues)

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

![Rill plugin and workspace verification flow](assets/architecture.svg)

`Request → native research → settled scope or original upstream discovery (optional APM) → owning GitHub Issue → project-owned checks → PR / CI → separately authorized release or deployment`. Select the native Rill package only as a separate fallback. Failures feed project regression tests; shared standards change only after evidence and review.

The design draws on [OpenAI's repository constraints](https://openai.com/index/harness-engineering/), Anthropic's [progressive disclosure](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) and [task-based evaluations](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), [Shopify's short feedback cycles](https://shopify.engineering/shopify-app-rebuild) and [Cloudflare's isolated GitHub work](https://blog.cloudflare.com/astro-issue-triage/). These are design references, not performance claims.

## Feature matrix

| Area                        | Rill requirement                                                                          | Native owner                       |
| --------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------- |
| Engineering outcomes        | Quality, security, privacy, reliability, recovery and release outcomes are mandatory.     | Project, host, CI                  |
| Reference configuration     | Default toolchains per stack; projects own compatible pins and locks.                     | Project manifests and locks        |
| Delivery flow               | Issue owns requirements; PR owns exact-head evidence; branch/PR integration.              | GitHub and host                    |
| Verification                | Native lint, format, type, tests and CI on the exact candidate.                           | Project gates and CI               |
| Safety                      | Redacted evidence, secret scanning, explicit rollback and immutable releases.             | Project gates and release workflow |
| Agent method                | Native direct work; upstream discovery/planning for ambiguity; opt-in bundled fallback.   | Supported host and agent           |
| Optional Skill distribution | Microsoft APM pins originals and verifies project-local files; not a required build tool. | Project manifest and lock          |

## Quick start

### Choose the native route

- **Settled scope:** Use native project tools and the owning Issue, tests and required checks. No plugin or APM is required. Respect an already approved design; do not reopen settled decisions.
- **Material ambiguity:** Use the full original [Matt Pocock grilling](https://github.com/mattpocock/skills) and [Superpowers brainstorming](https://github.com/obra/superpowers), then writing-plans for agreed work. Resolve product decisions through native structured choices. Design and plan output belongs in the owning Issue or native tasks rather than duplicate documents.
- **Optional APM:** To install the original project-local methods, use the pinned [APM reference](apm.yml) and [lock](apm.lock.yaml). With [APM v1.0.1](https://github.com/microsoft/apm/releases/tag/v1.0.1) available, run `apm install --frozen --no-trust-bin` and `apm audit --ci` from the repository root. The original sources are not adapted or committed as generated projections. APM is not required by the normal verification graph.

### Opt-in native marketplace fallback

The [catalog](.claude-plugin/marketplace.json) points to [one package](plugins/rill/) with [Claude Code](plugins/rill/.claude-plugin/plugin.json) and [Codex](plugins/rill/.codex-plugin/plugin.json) manifests. The candidate is unpublished. The existing native marketplace path remains available as a separate, self-contained route; do not install or activate both method routes by default. APM project-level installation is not a proven Workspace marketplace replacement.

- **Claude Code** — Install the approved catalog's `rill@rill` and explicitly select `/rill:rill` when choosing the bundled workflow.
- **Codex** — A Workspace administrator imports the approved marketplace ref and controls availability. Explicitly select the enabled Rill Skill. Local validation cannot confirm Workspace import or member access.

Try the bare request `Let people enter ounces.` In the reference, mass and fluid ounces have different implications. Expect research and one native decision before code, not an invented conversion. An exact small fix takes a direct cycle. See [acceptance scenarios](.github/CONTRIBUTING.md#exercise-the-installed-entry).

- [rill](plugins/rill/skills/rill/SKILL.md) is the opt-in bundled workflow. [grilling](plugins/rill/skills/grilling/SKILL.md), [brainstorming](plugins/rill/skills/brainstorming/SKILL.md), and [visual-companion](plugins/rill/skills/visual-companion/SKILL.md) preserve the existing adapted discovery methods.
- [writing-plans](plugins/rill/skills/writing-plans/SKILL.md), [rebuild](plugins/rill/skills/rebuild/SKILL.md), [github-actions](plugins/rill/skills/github-actions/SKILL.md), and [phase-acceptance](plugins/rill/skills/phase-acceptance/SKILL.md) preserve the complete fallback planning, recovery, CI and acceptance methods.

### Verify and adopt the reference

Run from the repository root with Git and mise installed. The reference targets Linux x64. Other platforms remain unverified.

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

[Turbo](turbo.json) coordinates repository checks and the [example workspace](examples/typescript/package.json). Deterministic code checks can reuse local results. Secret scans, workflow checks, EditorConfig, links and audit always run. Follow the [adoption steps](.github/CONTRIBUTING.md#adopt-the-native-reference) to adapt checks to your own project.

## Historical baseline

The [v0.1.45 release](https://github.com/hughzadora/rill/releases/tag/v0.1.45) remains immutable. Existing marketplaces may follow `main`. Preserve installed versions and follow the [isolated migration and recovery checks](.github/CONTRIBUTING.md#marketplace-migration-and-recovery) before switching. Candidate verification excludes live sync.

## Documentation and support

- [Engineering handbook and contribution standard](.github/CONTRIBUTING.md)
- [Agent entry point](AGENTS.md)
- [Native TypeScript reference](examples/typescript/)
- [Security](.github/SECURITY.md)
- [Issues](https://github.com/hughzadora/rill/issues) and [releases](https://github.com/hughzadora/rill/releases)

## About and acknowledgments

Rill retains its v0.1.45 plugin icon and catalog identity. The [bundled credits and MIT notices](plugins/rill/skills/rill/references/engineering.md#acknowledgments) identify the fallback adaptations and source revisions; the optional APM lock records the original upstream files.

- Jesse Vincent's [Superpowers](https://github.com/obra/superpowers) supplies brainstorming, builder review and writing plans. The optional APM route uses original files; the bundled fallback adapts Issue ownership and native interaction and uses host previews instead of the upstream server.
- [Matt Pocock's Skills](https://github.com/mattpocock/skills) supplies grilling; the bundled fallback adapts its decision rounds for the native UI.
- Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack) supplies eight complete engineering principles, not its model dispatcher.
- yuwen-cool's [actions-speedup](https://github.com/yuwen-cool/actions-speedup) informed CI diagnostics.

[Microsoft APM](https://github.com/microsoft/apm) supplies the optional project dependency and integrity tooling. The reference uses [GitHub](https://github.com), [Bun](https://bun.sh), [Turborepo](https://turborepo.com), [mise](https://mise.jdx.dev), [Oxc](https://oxc.rs), [Lefthook](https://github.com/evilmartians/lefthook), [Gitleaks](https://github.com/gitleaks/gitleaks), [Knip](https://knip.dev), [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) and [EditorConfig](https://editorconfig.org).

## License

Rill is distributed under the [MIT License](LICENSE).
