# Rill

**English** | [简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Main CI](https://github.com/hughzadora/rill/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)

[![Release](https://img.shields.io/github/v/release/hughzadora/rill)](https://github.com/hughzadora/rill/releases/latest)

**Native-first engineering standard and integrated Skills**

Rill defines a project-owned quality floor, not a new agent runtime. Execute settled work directly; for material ambiguity, Explore investigates mature and emerging upstream solutions before the integrated grilling and brainstorming methods resolve intent. Self-contained native Skills for Claude Code and Codex preserve upstream method logic while adapting documentation and interaction. A Bun workspace demonstrates native checks with Turborepo.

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
- Maintain one English project authority, a README structural portal with its Chinese translation mirror, and Skill improvements driven by attributable task evidence rather than routine retrospectives.

## Architecture

![Rill plugin and workspace verification flow](assets/architecture.svg)

`Request → native scope check → direct settled work or Explore → joint grilling + brainstorming → approved GitHub Issue → project-owned checks → PR / CI → separately authorized release or deployment`. Pure exploration stops at evidence. Failures feed project regression tests; shared standards change only after evidence and review.

The design draws on [OpenAI's repository constraints](https://openai.com/index/harness-engineering/), Anthropic's [progressive disclosure](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) and [task-based evaluations](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), [Shopify's short feedback cycles](https://shopify.engineering/shopify-app-rebuild) and [Cloudflare's isolated GitHub work](https://blog.cloudflare.com/astro-issue-triage/). These are design references, not performance claims.

## Feature matrix

| Area                    | Rill requirement                                                                                   | Native owner                         |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Engineering outcomes    | Quality, security, privacy, reliability, recovery and release outcomes are mandatory.              | Project, host, CI                    |
| Reference configuration | Default toolchains per stack; projects own compatible pins and locks.                              | Project manifests and locks          |
| Delivery flow           | Issue owns requirements; PR owns exact-head evidence; branch/PR integration.                       | GitHub and host                      |
| Verification            | Native lint, format, type, tests and CI on the exact candidate.                                    | Project gates and CI                 |
| Safety                  | Redacted evidence, secret scanning, explicit rollback and immutable releases.                      | Project gates and authorized release |
| Agent method            | Native direct work; Explore and integrated upstream methods for material ambiguity.                | Supported host and agent             |
| Source provenance       | Maintainer-only APM locks original source material in isolated scratch; not a consumer dependency. | Maintainer manifest and lock         |

## Quick start

### Native marketplace and scope-based routing

The [catalog](.claude-plugin/marketplace.json) points to [one package](plugins/rill/) with [Claude Code](plugins/rill/.claude-plugin/plugin.json) and [Codex](plugins/rill/.codex-plugin/plugin.json) manifests. Install a verified tagged catalog revision and adopt the [native project entry](.github/CONTRIBUTING.md#adopt-the-native-agent-entry).

- **Claude Code** — Add the verified GitHub marketplace revision and install `rill@rill`; `/rill:explore` and `/rill:rill` remain explicit entrypoints.
- **Codex** — A Workspace administrator imports the approved marketplace ref and controls availability. Use the enabled Explore Skill; local validation cannot confirm Workspace import or member access.
  For a fresh local Claude Code installation, pin the published marketplace version:

```sh
claude plugin marketplace add hughzadora/rill#v0.1.48
claude plugin install rill@rill
```

- **Settled routine work:** use project-native tools and tests directly. Preserve already approved design decisions; no Explore or duplicate approval is needed.
- **Substantive or unclear work:** [Explore](plugins/rill/skills/explore/SKILL.md) uses the configured Advisor role when authorized to research the current problem, mature alternatives and emerging approaches before implementation. For unresolved intent, it invokes [grilling](plugins/rill/skills/grilling/SKILL.md) and [brainstorming](plugins/rill/skills/brainstorming/SKILL.md) together, with one native decision frontier. [writing-plans](plugins/rill/skills/writing-plans/SKILL.md) follows the approved Issue; research-only requests stop at evidence.

Try `Let people enter ounces.` The reference distinguishes mass from volume, so an agent should investigate existing standards and alternatives, then present a native choice before code, not invent a conversion. An exact small fix takes a direct cycle. See [acceptance scenarios](.github/CONTRIBUTING.md#exercise-the-installed-entry).

Native Skills: [rill](plugins/rill/skills/rill/SKILL.md), [explore](plugins/rill/skills/explore/SKILL.md), [grilling](plugins/rill/skills/grilling/SKILL.md), [brainstorming](plugins/rill/skills/brainstorming/SKILL.md), [visual-companion](plugins/rill/skills/visual-companion/SKILL.md), [writing-plans](plugins/rill/skills/writing-plans/SKILL.md), [rebuild](plugins/rill/skills/rebuild/SKILL.md), [github-actions](plugins/rill/skills/github-actions/SKILL.md) and [phase-acceptance](plugins/rill/skills/phase-acceptance/SKILL.md). The handbook states the proportional-scope rule, independent acceptance target and evidence classes; Skills route those outcomes, while native project gates, host controls and actual evidence enforce them.

The optional [APM manifest](apm.yml) and [lock](apm.lock.yaml) verify original upstream sources in maintainer-only isolated scratch. Do not install those raw Skills into consumer projects alongside Rill. This is not an alternate workflow or a required build tool.

### Verify and adopt the reference

Run from the repository root with Git and mise installed. The reference targets Linux x64. Other platforms remain unverified.

```sh
mise install
bun install --frozen-lockfile
mise run verify
```

[Turbo](turbo.json) coordinates repository checks and the [example workspace](examples/typescript/package.json). Deterministic code checks can reuse local results. Secret scans, workflow checks, EditorConfig, links and audit always run. Follow the [adoption steps](.github/CONTRIBUTING.md#adopt-the-native-reference) to adapt checks to your own project.

## Historical baseline

The [v0.1.45 release](https://github.com/hughzadora/rill/releases/tag/v0.1.45) and its Standard npm and CLI assets remain immutable. From v0.1.46 the distribution is the native marketplace and project-owned handbook/reference, not a new legacy npm package. Existing consumers pinned to an earlier Standard keep their version until an explicit migration. Preserve installed versions and follow the [migration and recovery checks](.github/CONTRIBUTING.md#marketplace-migration-and-recovery). A repository release does not establish Workspace sync or business acceptance.

## Documentation and support

- [Engineering handbook and contribution standard](.github/CONTRIBUTING.md)
- [Agent entry point](AGENTS.md)
- [Native TypeScript reference](examples/typescript/)
- [Security](.github/SECURITY.md)
- [Issues](https://github.com/hughzadora/rill/issues) and [releases](https://github.com/hughzadora/rill/releases)

## About and acknowledgments

Rill retains its v0.1.45 plugin icon and catalog identity. The [bundled credits and MIT notices](plugins/rill/skills/rill/references/engineering.md#acknowledgments) identify the existing adaptations and source revisions; the maintainer-only APM lock records the original upstream files.

- Jesse Vincent's [Superpowers](https://github.com/obra/superpowers) supplies brainstorming, builder review and writing plans. Rill adapts Issue ownership and native interaction and uses host previews instead of the upstream server; the remaining methods are preserved.
- [Matt Pocock's Skills](https://github.com/mattpocock/skills) supplies grilling; Rill adapts its decision rounds for the native UI.
- Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack) supplies eight complete engineering principles, not its model dispatcher.
- yuwen-cool's [actions-speedup](https://github.com/yuwen-cool/actions-speedup) informed CI diagnostics.

[OpenSpec explore](https://github.com/Fission-AI/OpenSpec/blob/4f1cfc7be541eb04ecb11f4356d2642bdf6c9d17/skills/openspec-explore/SKILL.md) and [Anthropic research engineering](https://www.anthropic.com/research/multi-agent-research-system) inform Explore; [Microsoft APM](https://github.com/microsoft/apm) supplies maintainer-only source integrity tooling. The reference uses [GitHub](https://github.com), [Bun](https://bun.sh), [Turborepo](https://turborepo.com), [mise](https://mise.jdx.dev), [Oxc](https://oxc.rs), [Lefthook](https://github.com/evilmartians/lefthook), [Gitleaks](https://github.com/gitleaks/gitleaks), [Knip](https://knip.dev), [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) and [EditorConfig](https://editorconfig.org).

## License

Rill is distributed under the [MIT License](LICENSE).
