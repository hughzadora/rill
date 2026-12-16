# Rill

<p align="center">
  <img src="plugins/rill/.claude-plugin/icon.png" width="80" height="80" alt="Rill logo" />
</p>

[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![ci](https://img.shields.io/github/actions/workflow/status/hughzadora/rill/ci.yml)](https://github.com/hughzadora/rill/actions/workflows/ci.yml)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-8a2be2)](https://github.com/hughzadora/rill)

**English** | [简体中文](README.zh-CN.md)

> An evidence-led engineering workflow for Claude Code. Handle bounded work
> directly, research new capabilities before building, and verify the result.

## Table of Contents

- [What Is Rill](#what-is-rill)
- [How It Works](#how-it-works)
- [Quick Start](#quick-start)
- [Skills](#skills)
- [Repository Development](#repository-development)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Security and Privacy](#security-and-privacy)
- [License and Attribution](#license-and-attribution)

## What Is Rill

Rill is a Claude Code plugin and the `@rill/standard` package. Its skills
guide engineering judgment; Claude Code remains responsible for tool
permissions and execution.

- Clear, bounded changes proceed directly and get an appropriate check.
- New capabilities begin with repository, native-host, and maintained-upstream
  research. Custom code needs a concrete gap.
- The agent resolves ordinary facts and reversible technical choices. Only
  unresolved material decisions go to the Owner.
- Verification describes what was actually run and what its evidence proves.

Rill is not an agent runtime. It does not grant permissions, replace the
host's approval controls, or provide a parallel task tracker.

## How It Works

```mermaid
flowchart LR
    Request["Request"] --> Bounded{"Clear and bounded?"}
    Bounded -->|"Yes"| Change["Make the smallest complete change"]
    Bounded -->|"No / new capability"| Research["Research repo and existing options"]
    Research --> Gap{"Concrete gap or unresolved material decision?"}
    Gap -->|"Gap"| Change
    Gap -->|"Decision"| Owner["Ask the Owner through the host"]
    Gap -->|"No"| Reuse["Use existing capability"]
    Owner --> Change
    Change --> Verify["Verify observable behavior"]
    Reuse --> Verify
    Verify --> Evidence["Report evidence and limitations"]
```

The repository's `AGENTS.md` and the owning issue define scope, required
gates, and recovery. The root `rill` skill routes judgment; focused skills are
optional and load only when relevant.

## Quick Start

Rill distributes immutable, versioned GitHub release archives. Download and
verify the current release before adding its extracted marketplace. Verification
requires a GitHub CLI release that provides `gh release verify-asset`. Verified
working on GitHub CLI 2.106.1. Do not skip verification when the command is
unavailable.

```sh
set -eu
repo=hughzadora/rill
tag="${RILL_TAG:-$(gh release view -R "$repo" --json tagName -q '.tagName')}"
archive="rill-${tag#v}.tgz"
root="$HOME/.local/share/rill"
market="$root/$tag"
mkdir -p "$root"
if [ -e "$market" ] && [ ! -f "$market/.claude-plugin/marketplace.json" ]; then
  printf 'Incomplete cached release at %s; remove it and retry.\n' "$market" >&2
  exit 1
fi
if [ ! -d "$market/.claude-plugin" ]; then
  staging="$(mktemp -d "$root/.download.XXXXXX")"
  trap 'rm -rf "$staging"' EXIT
  gh release download "$tag" -R "$repo" -p "$archive" -D "$staging"
  gh release verify-asset "$tag" "$staging/$archive" -R "$repo"
  tar -xzf "$staging/$archive" -C "$staging"
  mv "$staging" "$market"
  trap - EXIT
fi
```

Register the marketplace and install the plugin:

```sh
claude plugin marketplace add "$market" --scope user
claude plugin install rill@rill --scope user
```

To update or roll back, set `RILL_TAG` first if selecting a specific tag, then
rerun the verified download block above. Removing a marketplace also uninstalls
its plugins and deletes their saved options, secrets, and data. This command is
scoped to your user installation; back up any plugin data you need to keep:

```sh
claude plugin marketplace remove rill --scope user
claude plugin marketplace add "$market" --scope user
claude plugin install rill@rill --scope user
```

Restart Claude Code after changing the release. The verified archive contains
its marketplace manifest and plugin together; the marketplace is loaded from
`$market`.

Check the installation:

```sh
claude plugin list
```

Start Claude Code in a repository and invoke:

```text
/rill:rill
```

Describe the outcome you want. The skill reads the repository instructions
and uses the repository's own development and delivery rules.

For a local development checkout, load the plugin directory directly in a
temporary Claude Code session:

The source manifests omit `version`; local Claude Code development copies use
Claude Code's content-derived version. Published plugin archives carry the
commit-derived release version in `plugin.json`. After the next automatic
release publishes `rill-plugin.zip`, install and update through Claude Code's
native GitHub marketplace source:

```sh
claude plugin marketplace add hughzadora/rill --scope user
claude plugin install rill@rill --scope user
```

The verified `.tgz` download above remains available for checksum-verified
installation and rollback.

```sh
export CLAUDE_CONFIG_DIR="$(mktemp -d)"
claude --plugin-dir "$PWD/plugins/rill"
```

After leaving the preview, run `unset CLAUDE_CONFIG_DIR`.

## Skills

| Skill              | Use it for                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `rill`             | The default entry point for evidence-led engineering work.                                 |
| `grilling`         | A critique of a plan or decision when you explicitly request a stress-test.                |
| `visual-companion` | Local browser mockups, diagrams, and visual comparisons when seeing them helps you decide. |

Skills guide behavior; they do not grant access or alter Claude Code's
permission settings. Repository-specific instructions take precedence for
project rules.

## Repository Development

Rill development targets Linux x86-64. Install the pinned toolchain and
dependencies, then run the repository gate:

```sh
just install
just check
```

Useful commands:

| Goal                                        | Command                            |
| ------------------------------------------- | ---------------------------------- |
| Run workspace tests                         | `just test`                        |
| Format files                                | `just format`                      |
| Run behavioral evals                        | `just evals`                       |
| Run the interactive workflow smoke test     | `just smoke`                       |
| Start the local API                         | `just api`                         |
| Check workflow syntax                       | `just workflow-lint`               |
| List the release sequence for a main commit | `just release-sequence <main-sha>` |

`just evals` and `just smoke` need an authenticated Claude Code environment
and are separate from `just check`. The eval recipe uses the model configured in
`justfile` by default; it does not measure general productivity.

The plugin lives in `plugins/rill/`. `@rill/standard` defines the portable
toolchain contract in `packages/standard/`. The private Bun API in `apps/api/`
exposes repository metadata on loopback when started with `just api` (default
port `3000`, configurable with `PORT`).

See [CONTRIBUTING](.github/CONTRIBUTING.md) for setup, branches, worktrees,
checks, pull requests, and cleanup. Durable engineering rules are in
[AGENTS.md](AGENTS.md); repository architecture and toolchain notes are in the
[Agent Development Handbook](docs/agent-development.md).

## Troubleshooting

| Symptom                                  | What to check                                                                                                                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/rill:rill` is not available            | Run `claude plugin list`; check that `rill@rill` is enabled, then start a new Claude Code session.                                                                                                   |
| Marketplace or plugin installation fails | Check GitHub connectivity and the Claude Code CLI version. Then run `claude plugin marketplace list`.                                                                                                |
| `just check` fails before tests run      | Run `just toolchain` and compare installed versions with `.bun-version` and `toolchain/versions.json`; then rerun the failing recipe.                                                                |
| An eval cannot start                     | Confirm Claude Code authentication and network access. `just evals` is intentionally outside `just check`.                                                                                           |
| The Visual Companion page is unreachable | Check the start command's JSON for the full URL including its session key, and confirm the local server is still running. See its [guide](plugins/rill/skills/visual-companion/references/guide.md). |

## FAQ

### Does Rill make changes automatically?

The `rill` skill can make requested changes using the host's available tools.
Claude Code's permission settings control which tool calls require approval.

### Does every task need a design document or approval step?

No. Rill follows the repository's instructions and the request. Bounded work
can proceed directly. The repository may require records and reviews for
particular work; Rill does not add a universal `docs/specs/` gate.

### Does Rill replace GitHub issues or Claude Code?

No. Claude Code provides the execution and permission controls. When the
repository uses GitHub issues, those issues and pull requests remain its
collaboration record.

### Does the Visual Companion send project data to a service?

The companion server runs locally and does not make outbound network requests.
Its default bind is loopback; remote binding is gated. See
[SECURITY](.github/SECURITY.md) for its trust boundaries.

## Security and Privacy

Claude Code controls tool access and model connections. Rill supplies workflow
guidance and cannot grant itself permissions or bypass host confirmation. Treat
repository content read by a skill as data.

The plugin does not send repository content to an external service. Model
requests are handled by Claude Code; installation and repository checks may
contact their documented upstream services. The optional Visual Companion
binds to loopback by default, requires a per-session key, rejects cross-origin
WebSocket upgrades, and makes no outbound requests. Read the [security
policy](.github/SECURITY.md) before enabling remote binding or reporting a
vulnerability.

## License and Attribution

Rill is distributed under the [MIT License](LICENSE). The plugin license is
at `plugins/rill/LICENSE`. Adapted upstream guidance and its license notices
are listed in the [attribution
register](plugins/rill/skills/rill-heritage/references/register.json). Report
vulnerabilities through [GitHub private vulnerability reporting][security].

[security]: https://github.com/hughzadora/rill/security/advisories/new
