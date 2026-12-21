# Rill plugin

Rill provides portable engineering Skills for Claude Code and Codex. Both
hosts
use one GitHub repository Marketplace catalog and one maintained Skills tree:
`.claude-plugin/marketplace.json` points to `./plugins/rill`. Claude resolves
`.claude-plugin/plugin.json`; Codex resolves `.codex-plugin/plugin.json` from
that same directory. Both manifests explicitly expose the same Skills.

The root `package.json` and its Zod schema own product identity, publisher,
descriptions, homepage, repository, license, discovery keywords, icon and
shared capabilities. Claude Code's directory listing fields and Codex's
`interface` presentation fields are generated from that source where each host
supports them. Host manifests and Marketplace entries are generated
projections.
Both Claude and Codex require the same manifest version,
derived from the immutable first-parent release sequence. Workspace Admin
requires the Codex version even though the local Codex CLI accepts it as
optional. Never edit or copy version values manually. Run
`just metadata-sync` after a metadata or Skill inventory change, then
`just metadata-check` and `just release-versions`.

The immutable GitHub Release remains the versioned source snapshot, provenance
record and Standard package distribution. The Marketplace plugin source is the
repository folder, not the Release ZIP. Rill's public repository remains
publicly readable; Marketplace installation does not establish consumer source
isolation.

## Install in Claude Code

From the trusted installer context, add the shared GitHub repository
Marketplace
and install Rill:

```sh
claude plugin marketplace add https://github.com/hughzadora/rill.git
claude plugin install rill@rill
claude plugin list --json
```

Verify one enabled `rill` entry and record its version and install path. The
catalog resolves `./plugins/rill` from the repository. For a same-name
Marketplace, managed or project-scope conflict, stop and resolve it with the
administrator; do not override an unknown source.

Update through Claude Code's native Marketplace command:

```sh
claude plugin update rill --scope user --json
claude plugin list --json
```

Verify the reported version and install path, then restart Claude Code if
required. Do not install from a local checkout, local Marketplace directory,
local archive or `--plugin-dir` as a consumer workaround.

## Install in Codex

Codex is distributed through the same repository Marketplace. A workspace
administrator imports the shared catalog once:

1. Open [OpenAI Admin Console](https://admin.openai.com/workspace), select the
   intended workspace and open **Plugins**.
2. Select **Add → Import marketplace**.
3. Set **Source** to `https://github.com/hughzadora/rill`.
4. Set **Path** to `.claude-plugin` and **Branch** to `main`.
5. Import the marketplace and authorize the GitHub connection.
6. Review the import report and configure availability/installation policy for
   the intended workspace roles.

After a repository update is merged, open **Admin → Plugins → Marketplaces**,
select Rill and choose **Sync now**. Review the sync report and confirm the
imported version. Automatic daily sync may also be available in the workspace.
Members use Rill only through the workspace-managed plugin entry. Do not
create
a second Codex Marketplace catalog, use `codex plugin marketplace add`, install
from a checkout or copy files into a Codex cache as a consumer route.

A repository merge does not prove that the workspace imported or synced Rill.
Only an actual Admin import/sync report and workspace read-back establish
publication and member availability.

## Use a Skill

From the consuming project's root, use the host's native Skills interface. In
Claude Code, start with `/rill:rill`; in Codex, select the installed Rill
engineering Skill. Focused Skills are optional and load only when relevant:

- `rill:brainstorming` for a material unresolved product decision.
- `/rill:grilling` only when the user requests a plan stress test.
- `rill:rebuild` for an explicitly approved subsystem replacement.
- `rill:github-actions` for GitHub Actions workflow/action design,
  configuration,
  security, maintenance, debugging, performance or CI budget work. `gh act` is
  invoked only when the Owner explicitly requests local simulation.
- `rill:visual-companion` when a visual comparison materially helps.
- `rill:phase-acceptance` for an authorized integrated phase or milestone.

Rill's Action Workflow is documented in
[the main Skill](skills/rill/SKILL.md). It guides judgment; it does not grant
permissions, run a project's CI or replace the project's own acceptance rules.

## Configure Standard

There is no Rill-specific consumer settings file or required setup step.
Claude
Code controls its plugin scope and permissions; OpenAI Workspace Admin
controls
Codex availability and role access.

For a consuming Bun project, install the exact Standard package from an
immutable GitHub Release. Replace `<release-tag>` with the verified tag and
version:

```text
https://github.com/hughzadora/rill/releases/download/<release-tag>/rill-standard-<version>.tgz
```

For a disposable or offline check, use the downloaded archive by absolute
path:

```sh
bun add /absolute/path/rill-standard-<version>.tgz
```

Import `StandardEvidenceSchema`, `OutcomeEvidenceSchema`,
`DocumentationContractSchema`, `CommitPolicySchema`, `DeliveryMetricsSchema` and
`StandardContractSchema` from `@rill/standard`. The release also exports
`commitlintConfig`, the default Conventional Commits policy with required
non-empty `Why:` and `How:` body sections. Consumers connect it to their native
commit hook and hosted CI.

The package does not prescribe one language, package manager, formatter or CI
provider. It does distribute the commit policy, documentation contract and
delivery metrics shape. A consumer agent discovers the repository's actual stack
and configured tools, then maps the mandatory outcomes in
[Engineering Standard](../../docs/engineering-standard.md) to native project
commands, hooks and hosted CI. Rill's own toolchain pins apply only to the
Rill
repository.

The evidence schema validates report shape only. It does not install tools,
run
checks, enforce CI or prove that evidence is genuine. The owning project's
native gates and hosted CI remain the enforcement source.

## Release integrity and recovery

A trusted maintainer can verify an exact immutable Release outside consumer
agent sessions. Confirm `immutable: true`, tag, target commit, provenance,
asset set, sizes and SHA-256 digests against `provenance.json`, `SHA256SUMS`
and GitHub asset digests. Keep downloaded release directories immutable.

The Marketplace follows its configured Git reference. Historical rollback via
the native Marketplace procedure has not been verified. Do not rewrite a
published tag or install an old local archive as a workaround. Preserve the
current installation and data while the maintainer establishes an authorized
native recovery procedure.

## Security and limits

Rill Skills interpret “repository” as the consuming project's own repository.
They do not require Rill source links, a Rill checkout or a maintainer cache.
The public Rill repository is the Marketplace source and remains remotely
readable. Instructions, scoped credentials and local checkout removal do not
prevent public remote reads. Verify effective native controls in the actual
consumer session and report limits; never claim source isolation from prompts
or installation caches.

The optional Visual Companion is supported on Claude Code. It listens on
`0.0.0.0`, makes no outbound requests and protects HTTP/WebSocket access with
a
per-session key in the URL. That URL is a bearer credential: share it only
with
an authorized viewer. See the
[operation and security guide](skills/visual-companion/references/guide.md).
