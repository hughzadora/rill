# Rill

<p align="center">
  <img src="plugins/rill/.claude-plugin/icon.png" width="80" height="80" alt="Rill logo" />
</p>

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![ci](https://img.shields.io/github/actions/workflow/status/hughzadora/rill/ci.yml)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-8a2be2)](https://github.com/hughzadora/rill)

**English** | [简体中文](README.zh-CN.md)

> Rill helps an agent turn a bounded request into a verified change, using the
> consuming project's rules, native tools and acceptance criteria.

Rill is a Claude Code Skill collection plus `@rill/standard`, a small schema for
declaring a project's baseline toolchain. It guides engineering judgment; the
host and each project retain execution, configuration and quality-gate control.

## Table of Contents

- [What Rill does](#what-rill-does)
- [Install](#install)
- [Quick Start](#quick-start)
- [Capabilities](#capabilities)
- [Configuration](#configuration)
- [Security and limits](#security-and-limits)
- [Repository navigation](#repository-navigation)
- [Development](#development)
- [Repository navigation](#repository-navigation)
- [FAQ](#faq)
- [License and attribution](#license-and-attribution)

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

A trusted maintainer provisions Rill through the GitHub Release marketplace,
outside consumer agent sessions. Claude Code fetches the marketplace catalog and
installs the versioned plugin archive published in the Release; this is Rill's
only plugin installation path across supported harnesses. The
[release guide](plugins/rill/README.md#install-a-verified-release) explains installation,
updates and version checks. Historical-version rollback is not currently
supported by the documented marketplace procedure; the guide records this limit.

```sh
claude plugin install rill --marketplace https://github.com/hughzadora/rill.git
```

Do not use a local marketplace directory, `--plugin-dir`, or a source checkout
as a consumer installation.

## Quick Start

After installation, reload Claude Code if prompted and try:

```text
/rill:rill Help me make a small, well-tested change in this repository.
```

The Skill reads the consuming project's instructions. Here, “this repository”
means the project where the Skill is running. Start with a clear, bounded task;
the Skill should identify its relevant check and report the actual result.

## Capabilities

- **Engineering delivery — `/rill:rill`:** research unfamiliar capabilities,
  implement an approved task, verify relevant behavior, and report evidence.
- **Material decisions — `/rill:brainstorming`:** clarify intent and compare
  approaches when a consequential choice remains open.
- **Plan critique — `/rill:grilling`:** stress-test a plan when requested.
- **Subsystem replacement — `/rill:rebuild`:** follow an approved rebuild with
  a recovery point and removal of obsolete paths.
- **Visual comparison — `/rill:visual-companion`:** show local mockups or
  diagrams to an authorized browser. This Claude Code feature binds to all
  interfaces; its keyed URL is a bearer credential and the host network must
  permit the intended route. See the
  [operation and security guide](plugins/rill/skills/visual-companion/references/guide.md).

Focused Skills are optional and load only when relevant. They do not change
Claude Code permissions or project rules.

## Configuration

Rill has no consumer-specific configuration file or required setup step. Install
and enable it through Claude Code's native plugin settings. Claude Code controls
installation scope, permissions and marketplace registration. No Rill
configuration key, default or precedence rule is added.

For maintainers running the private metadata API, the process reads `PORT` from
the environment: an integer-compatible port value, default `3000`. It listens on
`0.0.0.0` and prints a client URL using the selected private network address.
The host firewall and route must permit the intended client. Stop the process and
correct `PORT` or network access before retrying if startup or reachability fails.
This is a maintainer operation, not consumer plugin configuration.

`@rill/standard` exports `mandatoryTools` and `ToolchainSchema`. The schema
checks a declaration with `tools` (an array of non-empty strings),
`compiledDistribution` (boolean), and `pythonSource` (boolean). It requires the
published mandatory tool names, `tsdown` for compiled distributions, and `ruff`
for Python sources; it rejects `mise` and unknown fields. This validates a
declaration only. It does not install executables or prove that a project's
commands and CI enforce the contract. See the
[release guide](plugins/rill/README.md#configure-standard) and the authoritative
[Standard implementation](packages/standard/src/index.ts).

Projects own their configuration, actual commands, gates and recovery tests.
Rill does not prescribe one CI provider or introduce duplicate policy settings.

## Security and limits

A trusted maintainer provisions the GitHub marketplace catalog and published
assets outside consumer agent sessions. Claude Code fetches and caches the public
catalog from Rill's GitHub repository. Consumer agent sessions must never read,
clone, search or depend on Rill's development repository or checkout/cache,
including through MCP or semantic search. Verify effective native controls in
actual consumer sessions; the install cache alone does not prove runtime isolation.
The public repository remains remotely readable.

Claude Code remains responsible for permissions and model connections. Treat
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
workspace dependencies and run the required repository checks:

```sh
just install
just check
```

The interactive smoke test and model-backed evals are separate, authenticated
Claude Code workflows. They are not part of `just check` and are not needed to
use a published Skill. See [CONTRIBUTING](.github/CONTRIBUTING.md) for the
supported maintenance workflow and [INDEX.md](INDEX.md) for command owners.

To preview a checkout during Rill maintenance only:

```sh
claude --plugin-dir "$PWD/plugins/rill"
```

Never use a source checkout or source marketplace as a consumer installation.

## FAQ

### Does Rill make changes automatically?

The Skill can use the tools the host makes available. Claude Code's permission
settings determine which actions need approval.

### Does every request need a design document?

No. A clear bounded request can proceed directly. The consuming project's
instructions and issue define any required planning or review.

### Does `@rill/standard` run my checks?

No. It validates a toolchain declaration. Your project owns and runs its real
commands, negative tests, recovery checks and CI.

### Where should maintainers look?

Use the canonical [repository index](INDEX.md) for module ownership, configuration
authorities, verification and release entry points.

## License and attribution

Rill is distributed under the [MIT License](LICENSE); the plugin has its own
[license](plugins/rill/LICENSE). Adapted upstream guidance and license notices
are listed in the
[attribution register](plugins/rill/skills/rill-heritage/references/register.json).
Report vulnerabilities through
[GitHub private vulnerability reporting](https://github.com/hughzadora/rill/security/advisories/new).
