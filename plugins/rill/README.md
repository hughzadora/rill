# Rill

Install the GitHub Release marketplace in Claude Code, which supplies Rill's
published plugin archive, then invoke the Skills from a consuming project. This
is Rill's only plugin installation path on every supported harness. Rill provides
engineering guidance and the `@rill/standard` toolchain declaration; it does not
replace project instructions, checks or host permissions.

## Table of Contents

- [Install a verified release](#install-a-verified-release)
- [Update or roll back](#update-or-roll-back)
- [Use a skill](#use-a-skill)
- [Configure Standard](#configure-standard)
- [Security and limits](#security-and-limits)

## Install a verified release

Consumers use the versioned plugin archive installed through the GitHub Release
marketplace. This is the only Rill plugin installation path on every supported
harness. A trusted installer must provision the marketplace catalog and published
assets outside consumer agent sessions: Claude Code fetches and caches the public
catalog from the Rill GitHub repository. Consumer agent sessions must never read,
clone, search or depend on Rill's development repository or checkout/cache,
including through MCP or semantic search. Verify actual native runtime controls;
this install cache does not prove source access is isolated. Never use a local
marketplace directory, local archive installation, or `--plugin-dir` as a consumer
installation.

From the trusted installer context, provision the GitHub marketplace and install
the latest published release for the user:

```sh
set -euo pipefail
claude plugin install rill --marketplace https://github.com/hughzadora/rill.git
claude plugin list --json
```

Verify exactly one enabled `rill` entry and record its version and `installPath`.
The marketplace is the GitHub Release catalog; the installed plugin content is
the versioned archive attached to the immutable Release. For a same-name
marketplace, managed or project-scope conflict, stop and resolve it with the
administrator rather than overriding an unknown source.

A trusted maintainer can verify the exact published version outside consumer
sessions. Select an exact tag and download all release assets into a new,
versioned directory under `$HOME/.local/share/rill/releases/$tag`:

```sh
set -euo pipefail
tag=v0.1.15
release_dir="$HOME/.local/share/rill/releases/$tag"
mkdir -p "${release_dir%/*}"
mkdir "$release_dir"
gh api "repos/hughzadora/rill/releases/tags/$tag" > "$release_dir/release.json"
gh release download "$tag" -R hughzadora/rill --dir "$release_dir"
```

Before using the assets as evidence, confirm `immutable: true`, the tag and
provenance commit/version, and compare the asset set and SHA-256 digests reported
by GitHub with `provenance.json` and `SHA256SUMS`. All three archives must pass.
Keep release directories immutable. This maintainer diagnostic does not create a
second consumer installation path.

## Update or roll back

A trusted operator updates an existing user installation through the GitHub Release
marketplace with Claude Code's native update command, outside consumer agent
sessions:

```sh
set -euo pipefail
claude plugin update rill --scope user --json
claude plugin list --json
```

Verify the reported version and `installPath`; restart Claude Code if required to
apply the update. The current catalog installs the latest immutable Release archive.

The native marketplace procedure documented here does not select an arbitrary
historical release. If a rollback to a previous version is needed, stop and
escalate to the release maintainer; do not install from a local archive, extracted
marketplace, checkout, or `--plugin-dir`. Preserve the current installation and
its data while the maintainer establishes a supported GitHub Release marketplace
recovery path. Do not override managed/project-scope settings or remove unrelated
marketplaces.

## Use a skill

From the consuming project's root, invoke `/rill:rill` for engineering work.
Optional Skills are `/rill:brainstorming` for a material unresolved choice,
`/rill:grilling` when a plan needs a requested stress test, `/rill:rebuild` for
an approved subsystem replacement, `/rill:visual-companion` for an applicable
local visual comparison, and `/rill:phase-acceptance` for requested integrated
phase or milestone acceptance. They load only when relevant.

Consumer Skills interpret “repository” as the consuming project's own
repository. They never require Rill source links or a Rill checkout/cache.

## Configure Standard

There is no Rill-specific consumer settings file or required configuration.
Claude Code owns native plugin scope, permissions and marketplace settings.

From a consuming Bun project, install the exact verified Standard package from
the same immutable release. A portable `bun.lock` can use the versioned asset
URL:

```text
https://github.com/hughzadora/rill/releases/download/v0.1.15/rill-standard-0.1.15.tgz
```

For a disposable or offline check, use the downloaded archive by absolute path:

```sh
bun add /absolute/path/rill-standard-0.1.15.tgz
```

Import `mandatoryTools` and `ToolchainSchema` from `@rill/standard`. The schema
accepts `tools` (string array), `compiledDistribution` (boolean) and
`pythonSource` (boolean). It requires all mandatory names, plus `tsdown` for
compiled distributions and `ruff` when Python sources exist; `mise` and unknown
fields are rejected. `safeParse` checks a declaration only. It does not inspect
installed executables or prove that commands and CI gates are effective. Each
project owns native configuration, real commands and positive, negative,
recovery and CI checks. Standard adds no templates or gate runner.

## Security and limits

Rill Skills read the consuming project's instructions and sources. They do not
need the Rill development repository. Rill's public source repository remains
remotely accessible; instructions, scoped credentials and local checkout
removal do not prevent public remote reads. Verify effective native controls in
the actual consumer session and report limits if the host cannot enforce its
boundary.

The optional Visual Companion is supported on Claude Code. It listens on
`0.0.0.0`, makes no outbound requests, and protects HTTP/WebSocket access with a
per-session key in the URL. That URL is a bearer credential: share it only with
the intended browser and stop the server after use. Host firewall/network routes
must permit the intended client. See the bundled
[Visual Companion guide](skills/visual-companion/references/guide.md).

Rill is MIT licensed. Adapted upstream guidance and its notices are listed in the
[attribution register](skills/rill-heritage/references/register.json).
