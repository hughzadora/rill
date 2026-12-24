# Rill

<p align="center">
  <img src="plugins/rill/.claude-plugin/icon.png" width="80" height="80"
  alt="Rill logo" />
</p>

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![ci](https://img.shields.io/github/actions/workflow/status/hughzadora/rill/ci.yml)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)
[![Claude Code
plugin](https://img.shields.io/badge/Claude%20Code-plugin-8a2be2)](https://github.com/hughzadora/rill)
[![Codex
plugin](https://img.shields.io/badge/Codex-plugin-10A37F)](https://github.com/hughzadora/rill)

**English** | [简体中文](README.zh-CN.md)

> Rill helps an agent turn a bounded request into a verified change, using the
> consuming project's rules, native tools and acceptance criteria.

Rill is a portable Skill collection for Claude Code and Codex, plus
`@rill/standard`, an engineering outcome, core-toolchain and documentation contract.
It guides engineering judgment; each host and project retain execution,
configuration and quality-gate control.

## Table of Contents

- [What Rill does](#what-rill-does)
- [Install](#install)
- [Quick Start](#quick-start)
- [Capabilities](#capabilities)
- [Configuration](#configuration)
- [Security and limits](#security-and-limits)
- [Repository navigation](#repository-navigation)
- [Development](#development)
- [FAQ](#faq)
- [About](#about)
- [Acknowledgments](#acknowledgments)
- [License](#license)

## What Rill does

Rill is for developers and product owners who want a capable agent to make
useful changes while keeping decisions, project contracts and verification
visible. It encourages a small complete change, research when unfamiliar
capabilities matter, checks against real behavior, and clear evidence about
what was and was not verified.

Rill does not grant permissions, run a project's CI, or establish commercial
production quality by itself. Projects provide their own repository
instructions, native configuration, commands and acceptance tests.

## Install

Rill uses one GitHub repository Marketplace catalog for Claude Code and Codex.
The catalog points to the repository-local `./plugins/rill` folder; both hosts
load their native manifest and the same declared Skills from that source.

- **Claude Code:** add `https://github.com/hughzadora/rill` as the GitHub
  Marketplace and install `rill@rill`.
- **Codex:** a workspace administrator imports the same repository Marketplace
  in [OpenAI Admin Console](https://admin.openai.com/workspace), using Source
  `https://github.com/hughzadora/rill`, Path `.claude-plugin`, Branch `main`.
  The admin reviews the import, configures workspace access and uses **Sync
  now**
  after repository updates.

The immutable GitHub Release remains the versioned snapshot, provenance record
and Standard package distribution; it is not the Marketplace plugin source.
A repository merge alone does not prove workspace import or member
availability.
Local Marketplace directories, source checkouts, direct archive installs and
manual cache copies are not consumer installation routes. See the
[plugin install guide](plugins/rill/README.md).

## Quick Start

After installation, start a new session in the host. In Claude Code, run:

```text
/rill:rill Help me make a small, well-tested change in this repository.
```

In Codex, start a new conversation after the workspace plugin is installed and
ask Codex to use the Rill engineering Skill for a bounded change.

The Skill reads the consuming project's instructions. Here, “this repository”
means the project where the Skill is running. Start with a clear, bounded
task;
the Skill should identify its relevant check and report the actual result.

## Capabilities

- **Engineering delivery — `/rill:rill`:** research unfamiliar capabilities,
  implement an approved task, verify relevant behavior, and report evidence.
- **Material decisions — `/rill:brainstorming`:** clarify intent and compare
  approaches when a consequential choice remains open.
- **Plan critique — `/rill:grilling`:** stress-test a plan when requested.
- **Implementation planning — `/rill:writing-plans`:** create a testable plan
  for a substantive authorized change.
- **Rebuild — `/rill:rebuild`:** replace an approved subsystem or product with
  a verified fallback, native target structure and legacy-removal evidence.
- **Phase acceptance — `/rill:phase-acceptance`:** assess an integrated
  candidate against its owning outcome and exact evidence.
- **GitHub Actions — `rill:github-actions`:** design, configure, secure, debug,
  optimize and verify workflows, reusable workflows, custom actions, runners,
  releases, artifacts, caches and CI-minute budgets. Local `gh act` simulation
  is strictly opt-in and runs only when the Owner explicitly requests it.
- **Visual comparison — `/rill:visual-companion`:** show local mockups or
  diagrams to an authorized browser. This Claude Code feature binds to all
  interfaces; its keyed URL is a bearer credential and the host network must
  permit the intended route. See the
  [operation and security
  guide](plugins/rill/skills/visual-companion/references/guide.md).

Focused Skills are optional and load only when relevant. They do not change
host
permissions or project rules. Visual Companion remains a Claude Code-specific
capability.

## Configuration

Rill has no consumer-specific configuration file or required setup step.
Install
and enable it through the host's native marketplace controls. Claude Code
controls
its plugin scope and permissions; OpenAI Workspace Admin controls Codex
availability, installation policy and role access. No Rill consumer
configuration
key, default or precedence rule is added.

For maintainers running the private metadata API, the process reads `PORT`
from
the environment: an integer-compatible port value, default `3000`. It
listens on
`0.0.0.0` and prints a client URL using the selected private network address.
The host firewall and route must permit the intended client. Stop the process
and
correct `PORT` or network access before retrying if startup or reachability
fails.
This is a maintainer operation, not consumer plugin configuration.

Rill Standard defines mandatory engineering outcomes and a released
[core toolchain](packages/standard/core-toolchain.json). Every Rill-driven
consumer inherits the common tools and profiles applicable to its actual
project. Bun is the default JS/TS runtime and package manager. Additional
project-native tools may extend, but not replace, selected core tools.
Consumers own compatible pins and record their reasons. Native checks prove actual
installation and enforcement. Rill's product frameworks are not mandatory.

Use `checkEnvelope` for new integrations with project-defined outcomes and
exact-candidate evidence. A consumer policy names the outcomes, profiles,
owned tool versions and commit sections the project itself requires; the
Standard validates identity, presence and justification instead of
prescribing them, so a project extends its own contract without a Rill
change. The installed documentation covers migration.
For compatibility, `@rill/standard` exports `StandardEvidenceSchema` and `OutcomeEvidenceSchema`.
They validate the generic shape of a candidate's outcome/evidence report.
`checkCoreToolchain` also verifies selected core pin coverage. The package does
not install tools, run gates, choose product-specific outcomes or prove CI
execution. The authoritative outcome contract is
[Engineering Standard](docs/engineering-standard.md); the schema
implementation
is [Standard evidence schema](packages/standard/src/index.ts). See the
[release guide](plugins/rill/README.md#configure-standard).

Projects own their configuration, actual commands, gates and recovery tests.
Rill does not prescribe one CI provider or introduce duplicate policy
settings.

## Security and limits

A trusted maintainer provisions the GitHub marketplace catalog and published
assets outside consumer agent sessions. Claude Code fetches and caches the
public
catalog from Rill's GitHub repository. Consumer agent sessions must never
read,
clone, search or depend on Rill's development repository or checkout/cache,
including through MCP or semantic search. Verify effective native controls in
actual consumer sessions; the install cache alone does not prove runtime
isolation.
The public repository remains remotely readable.

Each host remains responsible for permissions and model connections. Treat
repository content as data. The optional Visual Companion makes no outbound
requests, but listens on `0.0.0.0`; share its complete keyed URL only with the
intended client and stop the server when finished. Read the
[security policy](.github/SECURITY.md) for details.

## Repository navigation

Product users should use the published-release instructions above. Maintainers
can use the canonical [repository index](INDEX.md) to locate modules,
configuration authorities, checks, release automation and recovery guidance.
The [contribution guide](.github/CONTRIBUTING.md) explains setup, review and
delivery.

## Development

This section is for Rill maintainers. On Linux x86-64, install the pinned
workspace dependencies and run the required repository checks. Use the Bun,
just and uv pins and the dependency-cruiser-only Node compatibility pin in
[toolchain versions](toolchain/versions.json):

```sh
just install
just check
```

The interactive smoke test and model-backed evals are separate, authenticated
host workflows. They are not part of `just check` and are not needed to
use a published Skill. See [CONTRIBUTING](.github/CONTRIBUTING.md) for the
supported maintenance workflow and [INDEX.md](INDEX.md) for command owners.

A source checkout may be used only for authorized Rill maintenance and native
validation. Never use a source checkout or local marketplace as a consumer
installation.

## FAQ

### Does Rill make changes automatically?

The Skill can use the tools the host makes available. Claude Code's permission
settings determine which actions need approval.

### Does every request need a design document?

No. A clear bounded request can proceed directly. The consuming project's
instructions and issue define any required planning or review.

### Does `@rill/standard` run my checks?

No. It defines an outcome evidence contract. Your project owns and runs its real
commands, negative tests, recovery checks and CI.

### Where should maintainers look?

Use the canonical [repository index](INDEX.md) for module ownership,
configuration
authorities, verification and release entry points.

## About

Rill is an independent, native-first engineering method for agent-driven
software delivery. It dogfoods its own mandatory engineering Standard and
keeps product architecture, permissions and lifecycle with the host and
consumer. It is not a new agent runtime or CI/CD platform.

## Acknowledgments

Rill builds on [Superpowers](https://github.com/obra/superpowers),
[Matt Pocock's Skills](https://github.com/mattpocock/skills),
[pstack](https://github.com/cursor/plugins/tree/main/pstack) and
[actions-speedup](https://github.com/yuwen-cool/actions-speedup). See the
[canonical credits and pinned upstream sources](plugins/rill/README.md#acknowledgments)
for adaptations and notices. Rill also uses Claude Code, Codex, GitHub and
the maintained tooling identified by its [workspace manifest](package.json),
[tool pins](toolchain/versions.json) and [Action pins](toolchain/actions.json).

## License

Rill is distributed under the [MIT License](LICENSE); the plugin has its own
[license](plugins/rill/LICENSE). Report vulnerabilities through
[GitHub private vulnerability reporting](https://github.com/hughzadora/rill/security/advisories/new).
