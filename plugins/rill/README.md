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
- `rill:writing-plans` for a substantive implementation plan.
- `rill:rebuild` for an explicitly approved subsystem or whole-product
  replacement.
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

The package distributes the [inherited core toolchain](skills/rill/references/core-toolchain.json),
commit policy, documentation contract and delivery metrics shape. Every
consumer inherits common tools (including Bun) and applicable profiles;
additional native tools extend them without substitution. Select actual
applicability from consumer manifests, tracked files and build contracts.
`checkCoreToolchain` validates declared pins, and native local/hosted checks
verify actual versions and enforcement. Same-tool compatible version
pins require project rationale and verification. Use `checkEnvelope` for
new consumers. A consumer policy names the outcomes, profiles, owned tool
versions and commit sections the project itself requires, so the Standard
validates identity, presence and justification instead of prescribing them.
The package documentation covers schema migration.
Product frameworks remain
consumer-owned.

Documentation evidence declares About and Acknowledgments headings
and nonempty link checks. An approved rebuild also uses
`RebuildEvidenceSchema` and `checkRebuildGate` with independently captured
native Git baseline/candidate inventories, approved scope and retentions.
See the [installed Rebuild Skill](skills/rebuild/SKILL.md) for the structural
acceptance procedure; native gates still prove behavior and evidence.

The evidence schema validates report shape and inherited pin coverage only.
It does not install tools,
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

## About

Rill's portable plugin brings engineering Standards and focused Skills to
native agent hosts. The consumer project owns implementation and acceptance;
the plugin does not replace the host runtime.

## Acknowledgments

The versioned evidence envelope and consumer policy boundary are Rill
additions. They leave the credited upstream methods intact.

This section is the canonical human-facing credit for upstream work used by
Rill, included in the distributed plugin. Required license notices remain
with the plugin; adoption changes must preserve the full upstream method.

| Upstream                                                                                                       | Pinned source                              | Integration and contribution                                                                                                                                                                                                                                   | Notice                                                                   |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195)               | `522986dabe61efd8bee711a6ffe30df679cf6195` | [Brainstorming](skills/brainstorming/SKILL.md), [writing plans](skills/writing-plans/SKILL.md) and [visual companion](skills/visual-companion/SKILL.md); adapted Owner interaction, record ownership, solo-agent workflow and keyed network/security controls. | [MIT](skills/rill-heritage/references/superpowers-LICENSE)               |
| [Matt Pocock's Skills](https://github.com/mattpocock/skills/tree/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf)     | `dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf` | [Grilling](skills/grilling/SKILL.md); design tree, rounds and decision frontier with native Owner interaction.                                                                                                                                                 | [MIT](skills/rill-heritage/references/mattpocock-skills-LICENSE)         |
| [pstack](https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack)               | `ab87fbc2134ca71833bfb23e44ac4cb398960053` | Execution principles in the [Claude adapter](adapters/claude-code.md) and [engineering guidance](skills/rill/references/engineering.md); separately installed upstream Skills are not redistributed.                                                           | [MIT](skills/rill-heritage/references/pstack-LICENSE)                    |
| [actions-speedup](https://github.com/yuwen-cool/actions-speedup/tree/58ff99879eb3644566889831caf056f016bb3888) | `58ff99879eb3644566889831caf056f016bb3888` | [GitHub Actions diagnostics](skills/github-actions/SKILL.md); [specific adaptations](skills/github-actions/references/upstream/actions-speedup/PROVENANCE.md).                                                                                                 | [MIT](skills/github-actions/references/upstream/actions-speedup/LICENSE) |

Reviewed Superpowers sources: upstream
[brainstorming and companion](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/brainstorming)
(2026-12-14/16) and
[writing plans](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-plans)
(2026-12-18); Matt Pocock's
[productivity Skills](https://github.com/mattpocock/skills/tree/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf/skills/productivity)
(2026-12-14); pstack (2026-12-07).

The source pins identify reviewed upstream revisions, not additional versions
installed by Rill. Review adoption changes against the original method and
retain required notices and specific adaptation records. Visual Companion
retains its documented cleanup and browser-storage error handling exemptions
while other security gates and behavioral tests remain applicable.
