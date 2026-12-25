# Rill

**English** | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

**Native engineering Skills and reference configuration · unreleased candidate**

Rill turns a one-sentence request into an agreed GitHub Issue, then guides implementation and verification through eight Skills for Claude Code and Codex. A Bun workspace demonstrates native checks with Turborepo.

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

`Request → Rill discovery on Claude Code or Codex → agreed GitHub Issue → Bun workspace + Turbo → PR / CI → separately authorized release or deployment`. Failures feed back into project tests and invariants.

The design draws on [OpenAI's repository constraints](https://openai.com/index/harness-engineering/), Anthropic's [progressive disclosure](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) and [task-based evaluations](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), [Shopify's short feedback cycles](https://shopify.engineering/shopify-app-rebuild) and [Cloudflare's isolated GitHub work](https://blog.cloudflare.com/astro-issue-triage/). These are design references, not performance claims.

## Feature matrix

| Area                    | Rill requirement                                                                      | Native owner                       |
| ----------------------- | ------------------------------------------------------------------------------------- | ---------------------------------- |
| Engineering outcomes    | Quality, security, privacy, reliability, recovery and release outcomes are mandatory. | Project, host, CI                  |
| Reference configuration | Default toolchains per stack; projects own compatible pins and locks.                 | Project manifests and locks        |
| Delivery flow           | Issue owns requirements; PR owns exact-head evidence; branch/PR integration.          | GitHub and host                    |
| Verification            | Native lint, format, type, tests and CI on the exact candidate.                       | Project gates and CI               |
| Safety                  | Redacted evidence, secret scanning, explicit rollback and immutable releases.         | Project gates and release workflow |
| Agent method            | Bundled discovery, design, planning and verification; no extra plugin.                | Supported host and agent           |

## Quick start

### Install and use the plugin

The [catalog](.claude-plugin/marketplace.json) points to [one package](plugins/rill/) with [Claude Code](plugins/rill/.claude-plugin/plugin.json) and [Codex](plugins/rill/.codex-plugin/plugin.json) manifests. The candidate is unpublished. These installation routes apply only to an approved catalog revision.

- **Claude Code** — Add the trusted `hughzadora/rill` marketplace in the native plugin manager, install `rill@rill` and check the source and version. Add the [native project entry](.github/CONTRIBUTING.md#adopt-the-native-agent-entry) once so ordinary requests route to Rill; `/rill:rill` remains an explicit fallback.
- **Codex** — A Workspace administrator imports the repository marketplace from `.claude-plugin` at the approved ref and controls availability. Use the same repository agent entry for normal prompts; explicitly select the enabled Rill Skill as a fallback. CLI package support depends on the installed host. Local validation cannot confirm Workspace import or member access.

After one-time adoption, try the bare request `Let people enter ounces.` In the quantity example, mass and fluid ounces have different implications. Expect research and a native decision before code, not a guessed conversion. An exact small fix takes one direct cycle. See [installed-entry scenarios](.github/CONTRIBUTING.md#exercise-the-installed-entry) for expected behavior, not a claim of verified model results.

- [rill](plugins/rill/skills/rill/SKILL.md) routes the request. [grilling](plugins/rill/skills/grilling/SKILL.md) challenges assumptions and [brainstorming](plugins/rill/skills/brainstorming/SKILL.md) compares alternatives before design approval. [visual-companion](plugins/rill/skills/visual-companion/SKILL.md) uses a native preview or text, without a companion server.
- [writing-plans](plugins/rill/skills/writing-plans/SKILL.md) turns the approved Issue into testable units. [rebuild](plugins/rill/skills/rebuild/SKILL.md) checks replacement and recovery, [github-actions](plugins/rill/skills/github-actions/SKILL.md) diagnoses CI, and [phase-acceptance](plugins/rill/skills/phase-acceptance/SKILL.md) assesses the integrated result.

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

Rill retains its v0.1.45 plugin icon and catalog identity. The [bundled credits and MIT notices](plugins/rill/skills/rill/references/engineering.md#acknowledgments) identify the adapted methods and source revisions.

- Jesse Vincent's [Superpowers](https://github.com/obra/superpowers) supplies brainstorming, builder review and writing plans, adapted for Issue ownership and native interaction. Visual comparisons use host previews instead of the upstream server.
- [Matt Pocock's Skills](https://github.com/mattpocock/skills) supplies grilling with native decision rounds.
- Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack) supplies eight complete engineering principles, not its model dispatcher.
- yuwen-cool's [actions-speedup](https://github.com/yuwen-cool/actions-speedup) informed CI diagnostics.

The reference uses [GitHub](https://github.com), [Bun](https://bun.sh), [Turborepo](https://turborepo.com), [mise](https://mise.jdx.dev), [Oxc](https://oxc.rs), [Lefthook](https://github.com/evilmartians/lefthook), [Gitleaks](https://github.com/gitleaks/gitleaks), [Knip](https://knip.dev), [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) and [EditorConfig](https://editorconfig.org).

## License

Rill is distributed under the [MIT License](LICENSE).
